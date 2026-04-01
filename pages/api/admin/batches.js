import { checkAdminAuth } from '../../../lib/auth.js';
import { getAllBatches } from '../../../lib/kv.js';

export default async function handler(req, res) {
  if (!checkAdminAuth(req)) return res.status(401).json({ error: 'Unauthorized' });
  const data = await getAllBatches();
  return res.json({ data });
}
