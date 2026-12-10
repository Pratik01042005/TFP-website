const crypto = require('crypto');
const Razorpay = require('razorpay');

function isDemoMode() {
  const keyId = process.env.RAZORPAY_KEY_ID || '';
  return !keyId || keyId === 'rzp_test_demo_mode' || keyId.includes('YourTestKeyHere');
}

function getRazorpayClient() {
  if (isDemoMode()) return null;
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
}

async function createOrder({ amountInRupees, receipt }) {
  const amountPaise = Math.round(Number(amountInRupees) * 100);
  const client = getRazorpayClient();

  if (!client) {
    const demoOrderId = `order_demo_${crypto.randomBytes(6).toString('hex')}`;
    return {
      id: demoOrderId,
      amount: amountPaise,
      currency: 'INR',
      receipt,
      demoMode: true,
      keyId: 'rzp_test_demo_mode',
    };
  }

  const order = await client.orders.create({
    amount: amountPaise,
    currency: 'INR',
    receipt,
  });

  return {
    id: order.id,
    amount: order.amount,
    currency: order.currency,
    receipt: order.receipt,
    demoMode: false,
    keyId: process.env.RAZORPAY_KEY_ID,
  };
}

function generateSignature(orderId, paymentId) {
  const secret = process.env.RAZORPAY_KEY_SECRET || 'demo_secret_key_for_local_verification';
  return crypto
    .createHmac('sha256', secret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
}

function verifySignature({ orderId, paymentId, signature }) {
  if (!orderId || !paymentId || !signature) return false;
  const expected = generateSignature(orderId, paymentId);
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(String(signature), 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

module.exports = {
  isDemoMode,
  createOrder,
  generateSignature,
  verifySignature,
};
