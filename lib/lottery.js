import { getPrizes, savePrizes } from './kv.js';

export async function pickPrize() {
  const prizes = await getPrizes();
  const active = prizes.filter(p => p.active && (p.stock === null || p.redeemed < p.stock));

  // Og'irlikka asosli tanlash
  const total = active.reduce((s, p) => s + p.weight, 0);
  let rand = Math.random() * total;
  let chosen = active[active.length - 1];
  for (const p of active) {
    rand -= p.weight;
    if (rand <= 0) { chosen = p; break; }
  }

  // Redeemed count oshir
  const updated = prizes.map(p => {
    if (p.id !== chosen.id) return p;
    const redeemed = p.redeemed + 1;
    return { ...p, redeemed, active: p.stock === null ? true : redeemed < p.stock };
  });
  await savePrizes(updated);
  return chosen;
}
