import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { recordOnlinePayment } from '@/server/services/feeService';

// Exempt from login and Origin checks: verified via Razorpay raw-body HMAC signature
export async function POST(req) {
  const rawBody = await req.text();
  const signature = req.headers.get('x-razorpay-signature') || '';
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || '';

  const expectedSignature = crypto
    .createHmac('sha256', webhookSecret)
    .update(rawBody)
    .digest('hex');

  const expectedBuf = Buffer.from(expectedSignature, 'utf8');
  const sigBuf = Buffer.from(signature, 'utf8');

  if (expectedBuf.length !== sigBuf.length || !crypto.timingSafeEqual(expectedBuf, sigBuf)) {
    return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 400 });
  }

  let event;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  if (event.event === 'payment.captured') {
    await connectDB();
    const entity = event.payload?.payment?.entity;
    if (entity?.order_id && entity?.id) {
      await recordOnlinePayment({
        razorpayOrderId: entity.order_id,
        razorpayPaymentId: entity.id,
      });
    }
  }

  return NextResponse.json({ status: 'ok' });
}
