import { NextResponse } from 'next/server';
import { getDesign, getProduct } from '@/data/products';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      orderCode,
      customerName,
      contact,
      transactionId,
      productId,
      productName,
      designIds,
      amountMmk,
    } = body;

    if (!orderCode || !customerName || !contact || !transactionId) {
      return NextResponse.json(
        { error: 'Missing required order fields.' },
        { status: 400 }
      );
    }

    const product = getProduct(productId);
    if (!product) {
      return NextResponse.json({ error: 'Unknown product.' }, { status: 400 });
    }

    // The buyer must pick exactly as many distinct, real designs as the option holds.
    const ids: unknown[] = Array.isArray(designIds) ? designIds : [];
    const designs = ids.map((id) => (typeof id === 'string' ? getDesign(id) : undefined));
    if (
      designs.length !== product.designCount ||
      designs.some((d) => !d) ||
      new Set(ids).size !== ids.length
    ) {
      return NextResponse.json(
        {
          error:
            product.designCount === 1
              ? 'Please choose a design for a single postcard order.'
              : `Please choose ${product.designCount} different designs for your pack.`,
        },
        { status: 400 }
      );
    }
    const designNames = designs.map((d) => `#${d!.number} ${d!.name}`);

    // Log order on the server (viewable in Vercel Logs)
    console.log('New Neko Winter Studio Order:', {
      orderCode,
      customerName,
      contact,
      transactionId,
      productName,
      designNames,
      amountMmk,
      createdAt: new Date().toISOString(),
    });

    const order: OrderAlert = {
      orderCode,
      customerName,
      contact,
      transactionId,
      productName,
      designNames,
      amountMmk,
    };
    // Each channel catches its own errors, so one failing never blocks the other or the order.
    await Promise.all([sendOrderEmail(order), sendOrderTelegram(order)]);

    return NextResponse.json({ success: true, orderCode });
  } catch (error) {
    console.error('Order API Error:', error);
    return NextResponse.json(
      { error: 'Internal server error.' },
      { status: 500 }
    );
  }
}

type OrderAlert = {
  orderCode: string;
  customerName: string;
  contact: string;
  transactionId: string;
  productName: string;
  designNames: string[];
  amountMmk: number;
};

// Plain text only, so customer-typed fields can't inject HTML or markup into an alert.
function orderAlertText(order: OrderAlert) {
  return [
    `New order: ${order.orderCode}`,
    '',
    `Name: ${order.customerName}`,
    `Contact: ${order.contact}`,
    `Pack: ${order.productName} (${order.amountMmk} Ks)`,
    `Design${order.designNames.length > 1 ? 's' : ''}:`,
    ...order.designNames.map((name) => `  - ${name}`),
    `KPay Txn ID: ${order.transactionId}`,
    '',
    'Before sending files, check in the KBZPay app that the note matches the order code,',
    'the transaction ID matches, and the amount is correct.',
  ].join('\n');
}

// Emails the shop owner about a new order via Resend (https://resend.com).
// Skipped when RESEND_API_KEY or ORDER_ALERT_EMAIL is not set.
// A failed email never fails the order: the order is already logged above.
async function sendOrderEmail(order: OrderAlert) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.ORDER_ALERT_EMAIL;
  if (!apiKey || !to) {
    console.warn('Order email skipped: RESEND_API_KEY or ORDER_ALERT_EMAIL not set.');
    return;
  }
  const from = process.env.RESEND_FROM_EMAIL || 'Neko Winter Studio <onboarding@resend.dev>';
  const text = orderAlertText(order);

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: to.split(',').map((s) => s.trim()).filter(Boolean),
        subject: `🐱 New order ${order.orderCode} – ${order.amountMmk} Ks`,
        text,
      }),
    });
    if (!res.ok) {
      console.error('Order email failed:', res.status, await res.text());
    }
  } catch (error) {
    console.error('Order email failed:', error);
  }
}

// Sends the shop owner a Telegram message about a new order via a Telegram bot.
// Skipped when TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not set.
// TELEGRAM_CHAT_ID may hold several chat IDs, comma-separated.
async function sendOrderTelegram(order: OrderAlert) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatIds = (process.env.TELEGRAM_CHAT_ID || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (!token || chatIds.length === 0) {
    console.warn('Order Telegram alert skipped: TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID not set.');
    return;
  }
  const text = `🐱 ${orderAlertText(order)}`;

  await Promise.all(
    chatIds.map(async (chatId) => {
      try {
        // No parse_mode: the message is sent as plain text.
        const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chat_id: chatId, text }),
        });
        if (!res.ok) {
          console.error('Order Telegram alert failed:', res.status, await res.text());
        }
      } catch (error) {
        console.error('Order Telegram alert failed:', error);
      }
    })
  );
}
