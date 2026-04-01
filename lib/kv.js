import { kv } from '@vercel/kv';

// ── Sovgalar ──────────────────────────────────────────────
export async function getPrizes() {
  const prizes = await kv.get('prizes');
  if (prizes) return prizes;
  // Default sovgalar (birinchi marta)
  const defaults = [
    { id: 1, name: "Yutmadingiz",      type: "lose",    weight: 60, stock: null, redeemed: 0, active: true, code: "" },
    { id: 2, name: "10% chegirma",     type: "small",   weight: 25, stock: null, redeemed: 0, active: true, code: "DISC10" },
    { id: 3, name: "Bepul ichimlik",   type: "medium",  weight: 10, stock: 500,  redeemed: 0, active: true, code: "DRINK500" },
    { id: 4, name: "Bepul sandwich",   type: "big",     weight:  4, stock: 100,  redeemed: 0, active: true, code: "SAND100" },
    { id: 5, name: "50 000 som sovga", type: "jackpot", weight:  1, stock:  10,  redeemed: 0, active: true, code: "JACK50K" },
  ];
  await kv.set('prizes', defaults);
  return defaults;
}

export async function savePrizes(prizes) {
  await kv.set('prizes', prizes);
}

// ── QR Tokenlar ───────────────────────────────────────────
export async function getToken(code) {
  return kv.get(`token:${code.toUpperCase()}`);
}

export async function setToken(code, data) {
  await kv.set(`token:${code.toUpperCase()}`, data);
}

export async function getBatch(batchId) {
  return kv.get(`batch:${batchId}`);
}

export async function saveBatch(batchId, data) {
  await kv.set(`batch:${batchId}`, data);
}

export async function getAllBatches() {
  const ids = await kv.get('batch_ids') || [];
  const batches = await Promise.all(ids.map(id => kv.get(`batch:${id}`)));
  return batches.filter(Boolean).sort((a, b) => b.created_at - a.created_at);
}

export async function addBatchId(id) {
  const ids = await kv.get('batch_ids') || [];
  ids.unshift(id);
  await kv.set('batch_ids', ids.slice(0, 100));
}

// ── Foydalanuvchilar ──────────────────────────────────────
export async function getUser(telegramId) {
  return kv.get(`user:${telegramId}`);
}

export async function saveUser(telegramId, data) {
  await kv.set(`user:${telegramId}`, data);
}

// ── Rate limiting ─────────────────────────────────────────
export async function checkRateLimit(telegramId) {
  const key = `rl:${telegramId}`;
  const hit = await kv.get(key);
  if (hit) return true;
  await kv.set(key, 1, { ex: 8 });
  return false;
}

export async function checkDailyLimit(telegramId) {
  const date = new Date().toISOString().split('T')[0];
  const key  = `daily:${telegramId}:${date}`;
  const cnt  = await kv.incr(key);
  if (cnt === 1) await kv.expire(key, 86400);
  return cnt > 20;
}

// ── Statistika ────────────────────────────────────────────
export async function incrementStats(prizeType) {
  const date = new Date().toISOString().split('T')[0];
  await kv.incr(`stats:plays:${date}`);
  await kv.incr(`stats:prize:${prizeType}:${date}`);
  await kv.incr('stats:plays:total');
}

export async function getStats() {
  const total      = await kv.get('stats:plays:total') || 0;
  const prizes     = await getPrizes();
  const types      = ['lose','small','medium','big','jackpot'];
  const dist       = [];
  for (const t of types) {
    // last 30 days sum
    let count = 0;
    for (let i = 0; i < 30; i++) {
      const d = new Date(Date.now() - i * 86400000).toISOString().split('T')[0];
      count += (await kv.get(`stats:prize:${t}:${d}`)) || 0;
    }
    if (count > 0) dist.push({ type: t, count });
  }
  // unique users approximation — total unique keys would be expensive, use total plays
  return { total_plays: total, prize_distribution: dist, prizes };
}

// ── Audit log ─────────────────────────────────────────────
export async function addLog(entry) {
  const logs = await kv.get('audit_logs') || [];
  logs.unshift({ ...entry, ts: Date.now() });
  await kv.set('audit_logs', logs.slice(0, 100));
}

export async function getLogs() {
  return kv.get('audit_logs') || [];
}
