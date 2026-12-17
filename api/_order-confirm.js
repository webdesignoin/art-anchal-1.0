import { createClient } from '@supabase/supabase-js';

/**
 * Atomically confirm an unpaid order by its Razorpay order ID (stored in tracking_number)
 * and deduct ordered item quantities from sarees.stock_quantity exactly once.
 */
export async function confirmOrderAndDeductStock({
  supabaseUrl,
  supabaseKey,
  razorpayOrderId,
  razorpayPaymentId,
  source = 'server',
}) {
  if (!supabaseUrl || !supabaseKey) {
    console.warn(`[${source}] Supabase env vars missing — skipping DB update`);
    return { confirmedOrderId: null, stockDeducted: false };
  }

  const supabase = createClient(supabaseUrl, supabaseKey);

  // Atomic transition: only matches if is_paid is still false
  const { data: updatedOrders, error } = await supabase
    .from('orders')
    .update({
      status: 'confirmed',
      is_paid: true,
      payment_ref: razorpayPaymentId,
      transaction_id: razorpayPaymentId,
    })
    .eq('tracking_number', razorpayOrderId)
    .eq('is_paid', false)
    .select('id');

  if (error) {
    console.error(`[${source}] DB update error:`, error);
    return { confirmedOrderId: null, stockDeducted: false };
  }

  if (!updatedOrders || updatedOrders.length === 0) {
    // Either order does not exist or was already confirmed & stock-deducted by another path
    return { confirmedOrderId: null, stockDeducted: false };
  }

  const orderId = updatedOrders[0].id;
  console.log(`[${source}] Order confirmed:`, orderId);

  // Deduct stock for all order_items belonging to this order
  const { data: orderItems, error: itemsErr } = await supabase
    .from('order_items')
    .select('saree_id, quantity')
    .eq('order_id', orderId);

  if (itemsErr || !orderItems || orderItems.length === 0) {
    if (itemsErr) console.error(`[${source}] Failed to load order_items for stock deduction:`, itemsErr);
    return { confirmedOrderId: orderId, stockDeducted: false };
  }

  const qtyBySaree = new Map();
  for (const item of orderItems) {
    if (!item.saree_id) continue;
    const qty = Number(item.quantity || 0);
    if (qty > 0) {
      qtyBySaree.set(item.saree_id, (qtyBySaree.get(item.saree_id) || 0) + qty);
    }
  }

  for (const [sareeId, qty] of qtyBySaree.entries()) {
    const { data: sareeRow, error: sareeErr } = await supabase
      .from('sarees')
      .select('id, stock_quantity')
      .eq('id', sareeId)
      .maybeSingle();

    if (!sareeErr && sareeRow) {
      const nextStock = Math.max(0, Number(sareeRow.stock_quantity ?? 0) - qty);
      const { error: stockUpdateErr } = await supabase
        .from('sarees')
        .update({ stock_quantity: nextStock })
        .eq('id', sareeId);

      if (stockUpdateErr) {
        console.error(`[${source}] Stock update failed for saree ${sareeId}:`, stockUpdateErr);
      }
    }
  }

  return { confirmedOrderId: orderId, stockDeducted: true };
}
