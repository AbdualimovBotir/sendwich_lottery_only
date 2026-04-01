import { checkAdminAuth } from '../../../lib/auth.js';
import { getPrizes, savePrizes } from '../../../lib/kv.js';

export default async function handler(req, res) {
  if (!checkAdminAuth(req)) return res.status(401).json({ error: 'Unauthorized' });

  if (req.method === 'GET') {
    const data = await getPrizes();
    return res.json({ data });
  }

  if (req.method === 'POST') {
    const { prizes } = req.body;
    if (!Array.isArray(prizes)) return res.status(400).json({ error: 'prizes array kerak' });
    await savePrizes(prizes);
    return res.json({ ok: true });
  }

  return res.status(405).end();
}
