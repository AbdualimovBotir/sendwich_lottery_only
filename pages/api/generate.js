import { checkAdminAuth } from '../../lib/auth.js';
import { setToken, saveBatch, addBatchId } from '../../lib/kv.js';
import crypto from 'crypto';

function genCode() {
  const alpha = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const buf   = crypto.randomBytes(12);
  let out = '';
  for (let i = 0; i < 12; i++) out += alpha[buf[i] % alpha.length];
  return out;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  if (!checkAdminAuth(req))   return res.status(401).json({ error: 'Unauthorized' });

  const { name = 'Yangi Partiya', count = 100 } = req.body;
  const n       = Math.min(Math.max(1, parseInt(count) || 100), 1000);
  const batchId = Date.now();

  const codes = new Set();
  while (codes.size < n) codes.add(genCode());

  const codeList = [...codes];
  for (const code of codeList) {
    await setToken(code, {
      code,
      batch_id:   batchId,
      batch_name: name,
      is_used:    false,
      status:     'active',
      created_at: Date.now(),
    });
  }

  await saveBatch(batchId, {
    id:         batchId,
    name,
    total:      n,
    codes:      codeList,
    created_at: Date.now(),
  });
  await addBatchId(batchId);

  return res.json({ success: true, batch_id: batchId, count: n, name });
}
