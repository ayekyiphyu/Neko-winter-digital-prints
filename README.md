# Neko Winter Studio

One-page Next.js (App Router) + Tailwind CSS storefront with KPay manual order verification (Order Code + Transaction ID anti-scam flow).

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Configuration

1. Update your KPay account name and phone number in `data/products.ts`.
2. New orders are logged by the `/api/order` route (see the terminal locally, or Vercel → Logs in production).
3. To get an email for every new order, create a [Resend](https://resend.com) API key and set these environment variables in Vercel (or `.env.local`):
   ```env
   RESEND_API_KEY=re_xxxxxxxx
   ORDER_ALERT_EMAIL=you@example.com          # comma-separate for several addresses
   # Optional: a sender on a domain you verified in Resend.
   # Without it, mail comes from onboarding@resend.dev, which can only
   # deliver to the email address of your own Resend account.
   RESEND_FROM_EMAIL=Neko Winter Studio <orders@yourdomain.com>
   ```
4. To get a Telegram message for every new order:
   1. In Telegram, message [@BotFather](https://t.me/BotFather), send `/newbot`, and copy the bot token it gives you.
   2. Open your new bot and send it any message (a bot can only message people who have messaged it first).
   3. Visit `https://api.telegram.org/bot<YOUR_TOKEN>/getUpdates` and copy the number at `"chat":{"id": ...}`.
   4. Set these environment variables in Vercel (or `.env.local`):
      ```env
      TELEGRAM_BOT_TOKEN=123456789:ABCdef...
      TELEGRAM_CHAT_ID=123456789               # comma-separate for several chats
      ```
   To alert a group instead, add the bot to the group, send a message there, and use the group's (negative) chat ID.

Email and Telegram work independently: set up either one or both.

## Deploy to Vercel

Push this folder to a GitHub repository and import it into Vercel. Both the frontend and the `/api/order` backend route will deploy together automatically.
