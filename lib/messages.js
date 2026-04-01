const M = {
  uz: {
    no_code:      '👋 Salom! Sandwich ichidagi QR kodni skanerlang.',
    win:          (p, c) => `🎉 Tabriklaymiz!\nYutdingiz: <b>${p}</b>\n🎟 Kod: <code>${c || p}</code>`,
    lose:         '😔 Bu safar yutmadingiz. Yangi sandwich oling!',
    already_used: '♻️ Bu QR kod allaqachon ishlatilgan!',
    not_found:    '❌ QR kod topilmadi.',
    banned:       '🚫 Siz vaqtincha bloklangansiz.',
    rate_limited: '⏳ Bir oz kuting...',
    daily_limit:  '📵 Bugungi limitga yetdingiz (20 ta).',
    blocked:      '🔒 Bu QR kod bloklangan.',
    error:        '⚠️ Xato yuz berdi. Qayta urining.',
  },
  ru: {
    no_code:      '👋 Привет! Отсканируйте QR-код из сэндвича.',
    win:          (p, c) => `🎉 Поздравляем!\nВы выиграли: <b>${p}</b>\n🎟 Код: <code>${c || p}</code>`,
    lose:         '😔 К сожалению, не повезло. Купите новый сэндвич!',
    already_used: '♻️ Этот QR-код уже использован!',
    not_found:    '❌ QR-код не найден.',
    banned:       '🚫 Вы временно заблокированы.',
    rate_limited: '⏳ Подождите немного...',
    daily_limit:  '📵 Дневной лимит исчерпан (20 шт).',
    blocked:      '🔒 Этот QR-код заблокирован.',
    error:        '⚠️ Произошла ошибка. Попробуйте позже.',
  },
};

export function msg(langCode, key, args = {}) {
  const lang = (langCode || '').startsWith('ru') ? 'ru' : 'uz';
  const val  = M[lang][key] || M.uz[key] || key;
  if (typeof val === 'function') return val(args.prize, args.code);
  return val;
}
