import crypto from 'crypto';
import { confirmOrderAndDeductStock } from './_order-confirm.js';

// Initialize Supabase once at module load time
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_KEY; // Service key bypasses RLS

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ success: false, error: 'Missing required payment details' });
    }

    const secret = process.env.RAZORPAY_KEY_SECRET?.trim();
    if (!secret) {
      return res.status(500).json({ error: 'Razorpay secret not configured' });
    }

    // Verify Razorpay signature (HMAC-SHA256)
    const text = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(text)
      .digest('hex');

    const expectedBuf = Buffer.from(expectedSignature, 'utf8');
    const receivedBuf = Buffer.from(String(razorpay_signature), 'utf8');
    const isValidSignature =
      expectedBuf.length === receivedBuf.length &&
      crypto.timingSafeEqual(expectedBuf, receivedBuf);

    if (!isValidSignature) {
      // Signature mismatch — possible tampering. Do NOT mark as paid.
      console.error('[verify-payment] Signature mismatch! Possible payment tampering attempt.');
      return res.status(400).json({ success: false, error: 'Invalid payment signature' });
    }

    // Signatures match — payment is authentic
    let stockDeducted = false;
    try {
      const result = await confirmOrderAndDeductStock({
        supabaseUrl,
        supabaseKey,
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
        source: 'verify-payment',
      });
      stockDeducted = result.stockDeducted;
    } catch (dbErr) {
      // Log but don't block the success response — client-side/webhook also handles this
      console.error('[verify-payment] DB error (non-fatal):', dbErr);
    }

    return res.status(200).json({
      success: true,
      message: 'Payment verified successfully',
      stock_deducted: stockDeducted,
    });

  } catch (error) {
    console.error('[verify-payment] Unexpected error:', error);
    return res.status(500).json({ error: 'Failed to verify payment' });
  }
}
