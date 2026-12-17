import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';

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
    if (supabaseUrl && supabaseKey) {
      try {
        const supabase = createClient(supabaseUrl, supabaseKey);
        
        // Update order status against public.orders schema columns
        // Pre-payment insert stores razorpay_order_id in tracking_number
        const { data, error } = await supabase
          .from('orders')
          .update({
            status: 'confirmed',
            is_paid: true,
            payment_ref: razorpay_payment_id,
            transaction_id: razorpay_payment_id,
          })
          .eq('tracking_number', razorpay_order_id)
          .select('id');

        if (error) {
          console.error('[verify-payment] DB update error:', error);
        } else if (!data || data.length === 0) {
          console.warn('[verify-payment] No order found with tracking_number =', razorpay_order_id);
        } else {
          console.log('[verify-payment] Order confirmed:', data[0]?.id);
        }
      } catch (dbErr) {
        // Log but don't block the success response — client-side also handles this
        console.error('[verify-payment] DB error (non-fatal):', dbErr);
      }
    } else {
      console.warn('[verify-payment] Supabase env vars missing — skipping DB update');
    }

    return res.status(200).json({ success: true, message: 'Payment verified successfully' });

  } catch (error) {
    console.error('[verify-payment] Unexpected error:', error);
    return res.status(500).json({ error: 'Failed to verify payment' });
  }
}
