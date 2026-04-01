import { checkAdminAuth } from '../../lib/auth.js';
import { getStats, getAllBatches } from '../../lib/kv.js';

export default async function handler(req, res) {
  if (!checkAdminAuth(req)) return res.status(401).json({ error: 'Unauthorized' });
  const [stats, batches] = await Promise.all([getStats(), getAllBatches()]);
  return res.json({ ...stats, total_batches: batches.length });
}
