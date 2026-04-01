# 🥪 Sandwich Lottery — Faqat Vercel!

Hech qanday tashqi xizmat kerak emas. Faqat:
1. Vercel akkaunt
2. Telegram Bot Token

---

## 1-qadam: GitHub ga yuklang
```bash
git init && git add . && git commit -m "init"
git remote add origin https://github.com/USERNAME/sandwich-lottery.git
git push -u origin main
```

## 2-qadam: Vercel da import qiling
1. vercel.com → New Project → GitHub repo tanlang
2. Deploy bosing (hali env vars kiritmang)

## 3-qadam: Vercel KV ulang
1. Vercel → loyiha → Storage tab
2. "Create Database" → KV tanlang → loyihaga ulang
3. Bu avtomatik barcha KV_* env vars ni qo'shadi

## 4-qadam: Environment Variables qo'shing
Vercel → Settings → Environment Variables:

| Kalit | Qiymat |
|-------|--------|
| TELEGRAM_BOT_TOKEN | BotFather dan olgan token |
| TELEGRAM_WEBHOOK_SECRET | istalgan maxfiy so'z |
| NEXT_PUBLIC_SITE_URL | https://sizning-loyiha.vercel.app |
| NEXT_PUBLIC_BOT_USERNAME | bot_username (@ siz) |
| NEXT_PUBLIC_BUSINESS_NAME | Do'kon nomi |
| NEXT_PUBLIC_SLOGAN | Slogan |
| NEXT_PUBLIC_CHANNEL_URL | https://t.me/kanal |
| ADMIN_PASSWORD | admin panel paroli |

## 5-qadam: Redeploy va Webhook
1. Vercel → Deployments → Redeploy
2. Sayt oching → /admin → login → "Webhook" tugmasi

## Tayyor! 🎉
- Admin panel: https://sizning-loyiha.vercel.app/admin
- QR landing: https://sizning-loyiha.vercel.app/qr/[CODE]
