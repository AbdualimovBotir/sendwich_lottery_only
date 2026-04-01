import { Bot, InlineKeyboard } from 'grammy';
import { getToken, setToken, getUser, saveUser,
         checkRateLimit, checkDailyLimit, addLog, incrementStats } from '../../lib/kv.js';
import { pickPrize } from '../../lib/lottery.js';
import { msg }       from '../../lib/messages.js';

let _bot = null;

function getBot() {
  if (_bot) return _bot;
  _bot = new Bot(process.env.TELEGRAM_BOT_TOKEN ?? '');

  _bot.command('start', async (ctx) => {
    const code = (ctx.match || '').trim().toUpperCase();
    const lang = ctx.from?.language_code;
    const tid  = String(ctx.from?.id);

    const kb = new InlineKeyboard()
      .url('📢 Kanal', process.env.NEXT_PUBLIC_CHANNEL_URL || 'https://t.me/' + process.env.NEXT_PUBLIC_BOT_USERNAME);

    if (!code) return ctx.reply(msg(lang, 'no_code'), { reply_markup: kb });

    if (await checkRateLimit(tid))  return ctx.reply(msg(lang, 'rate_limited'));
    if (await checkDailyLimit(tid)) return ctx.reply(msg(lang, 'daily_limit'));

    // Token tekshir
    const token = await getToken(code);
    if (!token)              return ctx.reply(msg(lang, 'not_found'), { reply_markup: kb });
    if (token.status === 'blocked') return ctx.reply(msg(lang, 'blocked'), { reply_markup: kb });
    if (token.is_used)       return ctx.reply(msg(lang, 'already_used'), { reply_markup: kb });

    // Foydalanuvchi ban tekshir
    const user = await getUser(tid);
    if (user?.is_banned)     return ctx.reply(msg(lang, 'banned'));

    // Sovga tanlash
    const prize = await pickPrize();

    // Token'ni ishlatilgan deb belgilaymiz
    await setToken(code, { ...token, is_used: true, used_by: tid, used_at: Date.now() });

    // Foydalanuvchini saqlash
    const fullName = [ctx.from.first_name, ctx.from.last_name].filter(Boolean).join(' ');
    await saveUser(tid, {
      telegram_id: tid,
      full_name:   fullName,
      username:    ctx.from.username || null,
      lang:        lang,
      last_seen:   Date.now(),
      is_banned:   false,
    });

    // Statistika
    await incrementStats(prize.type);

    // Log
    await addLog({
      action:     prize.type === 'lose' ? 'PRIZE_LOSE' : 'PRIZE_WIN',
      telegram_id: tid,
      qr_code:    code,
      prize:      prize.name,
    });

    const text = prize.type === 'lose'
      ? msg(lang, 'lose')
      : msg(lang, 'win', { prize: prize.name, code: prize.code });

    await ctx.reply(text, { parse_mode: 'HTML', reply_markup: kb });
  });

  _bot.on('message', (ctx) =>
    ctx.reply(msg(ctx.from?.language_code, 'no_code'))
  );

  return _bot;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const secret = req.headers['x-telegram-bot-api-secret-token'];
  if (process.env.TELEGRAM_WEBHOOK_SECRET &&
      secret !== process.env.TELEGRAM_WEBHOOK_SECRET) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    await getBot().handleUpdate(req.body);
    res.status(200).json({ ok: true });
  } catch (err) {
    console.error('[webhook]', err);
    res.status(200).json({ ok: true });
  }
}
