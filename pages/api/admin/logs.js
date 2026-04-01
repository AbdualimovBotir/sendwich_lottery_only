import { checkAdminAuth } from '../../../lib/auth.js';
import { getLogs } from '../../../lib/kv.js';

export default async function handler(req, res) {
  if (!checkAdminAuth(req)) return res.status(401).json({ error: 'Unauthorized' });
  const data = await getLogs();
  return res.json({ data });
}
