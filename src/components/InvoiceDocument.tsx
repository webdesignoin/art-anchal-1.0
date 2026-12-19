import React, { useState } from "react";
import { ArrowLeft, Printer, Package } from "lucide-react";

export interface InvoiceData {
  invoice_number: string;
  created_at?: string;
  customer_name: string;
  customer_phone?: string;
  customer_email?: string;
  shipping_address?: {
    address?: string;
    city?: string;
    zip?: string;
    bust_size?: string | null;
    waist_size?: string | null;
    shoulder_width?: string | null;
  } | null;
  payment_mode: string;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  notes?: string;
  is_offline?: boolean;
  status?: string;
  is_paid?: boolean;
  items: Array<{
    saree?: {
      name?: string;
      weaving_technique?: string;
      zari_type?: string;
      material?: string;
      price?: number;
    };
    product_name?: string;
    unit_price?: number;
    original_price?: number;
    quantity: number;
  }>;
}

interface InvoiceDocumentProps {
  invoice: InvoiceData;
  onBack: () => void;
}

export default function InvoiceDocument({ invoice, onBack }: InvoiceDocumentProps) {
  const [viewMode, setViewMode] = useState<"invoice" | "packing_slip">("invoice");
  const getSareeName = (item: any) => item.saree?.name || item.product_name || "Banarasi Heritage Saree";
  const getUnitPrice = (item: any) => item.unit_price !== undefined ? item.unit_price : (item.saree?.price || 0);
  const addr = invoice.shipping_address;
  const hasSizing = Boolean(addr?.bust_size || addr?.waist_size || addr?.shoulder_width);
  const totalUnits = invoice.items?.reduce((s: number, it: any) => s + Number(it.quantity || 0), 0) || 0;

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      {/* Print toolbar */}
      <div className="flex flex-wrap justify-between items-center gap-3 mb-5 print:hidden">
        <button onClick={onBack}
          className="flex items-center gap-2 text-xs text-brand-warm-gray hover:text-brand-maroon uppercase tracking-wider font-bold transition">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setViewMode(viewMode === "invoice" ? "packing_slip" : "invoice")}
            className={`text-xs uppercase tracking-widest px-4 py-3 font-bold flex items-center gap-2 transition border ${
              viewMode === "packing_slip"
                ? "bg-[#1C050E] text-brand-gold border-[#1C050E]"
                : "bg-[#FAF7F2] text-brand-maroon border-brand-gold/30 hover:border-brand-maroon"
            }`}
          >
            <Package className="w-4 h-4" />
            {viewMode === "packing_slip" ? "Full Invoice" : "Packing Slip / Label"}
          </button>
          <button onClick={() => window.print()}
            className="bg-brand-maroon text-brand-ivory text-xs uppercase tracking-widest px-6 py-3 font-bold flex items-center gap-2 hover:bg-brand-maroon/90 transition shadow">
            <Printer className="w-4 h-4" />
            {viewMode === "packing_slip" ? "Print Packing Slip" : "Print Invoice"}
          </button>
        </div>
      </div>

      {viewMode === "packing_slip" ? (
        <div id="printable-invoice-area" className="bg-white border-2 border-brand-maroon p-8 sm:p-10 space-y-6 shadow-2xl print:shadow-none print:p-4">
          <div className="flex justify-between items-start border-b-2 border-brand-maroon pb-4">
            <div>
              <span className="bg-brand-maroon text-brand-ivory text-[9px] uppercase tracking-[0.2em] font-bold px-2.5 py-1 inline-block">
                SHIPPING LABEL &amp; PACKING SLIP
              </span>
              <div className="flex items-center gap-2.5 mt-2">
                <img src="/bzh_emblem_transparent.png" alt="Banarasi Zari House" className="w-8 h-8 object-contain shrink-0" />
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-brand-maroon tracking-wide">
                  Banarasi <span className="italic text-brand-gold">Zari</span> House
                </h2>
              </div>
              <p className="text-[10px] text-brand-warm-gray">
                From: Vishwanath Gali, Kotwalipura, Lahori Tola, Varanasi, UP 221001 · +91 75250 51124
              </p>
            </div>
            <div className="text-right font-mono">
              <p className="text-xs font-bold text-brand-maroon">{invoice.invoice_number}</p>
              <p className="text-[10px] text-brand-warm-gray">
                {invoice.created_at ? new Date(invoice.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : ""}
              </p>
              <p className="text-[10px] font-bold text-brand-gold-dark mt-1">Total Units: {totalUnits}</p>
            </div>
          </div>

          <div className="border-2 border-dashed border-brand-maroon/40 p-5 bg-[#FDFBF7] space-y-1.5">
            <p className="text-[10px] uppercase font-bold tracking-widest text-brand-gold-dark">Deliver To (Ship To):</p>
            <p className="font-serif text-xl font-bold text-brand-maroon">{invoice.customer_name}</p>
            {invoice.customer_phone && <p className="text-xs font-mono font-bold text-brand-maroon">Phone / WhatsApp: {invoice.customer_phone}</p>}
            {(addr?.address || addr?.city || addr?.zip) ? (
              <p className="text-sm text-brand-maroon font-medium leading-relaxed pt-1">
                {[addr.address, addr.city, addr.zip].filter(Boolean).join(", ")}
              </p>
            ) : (
              <p className="text-xs text-brand-warm-gray italic">Showroom Handover / No Address Recorded</p>
            )}
          </div>

          {hasSizing && (
            <div className="bg-[#FAF7F2] border border-brand-gold/25 p-3.5 text-xs">
              <p className="text-[10px] uppercase font-bold tracking-wider text-brand-maroon mb-1">Custom Blouse Stitching Measurements (Inches):</p>
              <p className="font-mono text-brand-maroon">
                {[
                  addr?.bust_size ? `Bust: ${addr.bust_size}"` : null,
                  addr?.waist_size ? `Waist: ${addr.waist_size}"` : null,
                  addr?.shoulder_width ? `Shoulder: ${addr.shoulder_width}"` : null,
                ].filter(Boolean).join("  |  ")}
              </p>
            </div>
          )}

          <div>
            <p className="text-[10px] uppercase font-bold tracking-wider text-brand-maroon mb-2">Package Contents ({totalUnits} pcs):</p>
            <table className="w-full text-left border-collapse text-xs border border-brand-gold/20">
              <thead>
                <tr className="bg-[#FAF7F2] border-b border-brand-gold/20 text-[10px] uppercase font-bold text-brand-maroon">
                  <th className="py-2 px-3">Product</th>
                  <th className="py-2 px-3 text-center w-20">Qty</th>
                  <th className="py-2 px-3 text-center w-20">Packed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-gold/15">
                {invoice.items?.map((item: any, idx: number) => (
                  <tr key={idx}>
                    <td className="py-2.5 px-3">
                      <p className="font-serif font-semibold text-brand-maroon">{getSareeName(item)}</p>
                      <p className="text-[9px] text-brand-warm-gray">
                        {[item.saree?.weaving_technique, item.saree?.zari_type, item.saree?.material].filter(Boolean).join(" · ")}
                      </p>
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono font-bold">{item.quantity}</td>
                    <td className="py-2.5 px-3 text-center font-mono">[ &nbsp; ]</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {invoice.notes && (
            <p className="text-[11px] text-brand-warm-gray italic border-t border-brand-gold/15 pt-3">
              Notes: {invoice.notes}
            </p>
          )}
        </div>
      ) : (
      /* Invoice document */
      <div id="printable-invoice-area" className="bg-white border-2 border-brand-gold/30 p-8 sm:p-12 space-y-8 shadow-2xl print:shadow-none print:border-none print:p-0">
        {/* Header */}
        <div className="flex justify-between items-start border-b-[3px] border-double border-brand-maroon/30 pb-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-3">
              <img src="/bzh_emblem_transparent.png" alt="Banarasi Zari House" className="w-11 h-11 object-contain shrink-0" />
              <h1 className="font-serif text-2xl sm:text-3xl text-brand-maroon tracking-wide font-bold">
                Banarasi <span className="italic text-brand-gold">Zari</span> House
              </h1>
            </div>
            <p className="text-[10.5px] text-brand-warm-gray leading-relaxed font-sans">
              Varanasi Heritage Boutique & Weaving Collective<br />
              Vishwanath Gali, Kotwalipura, Lahori Tola, Varanasi, UP 221001<br />
              +91 75250 51124
            </p>
          </div>
          <div className="text-right space-y-1.5 flex-shrink-0 ml-4">
            <span className="bg-brand-maroon text-brand-ivory text-[8.5px] uppercase tracking-[0.2em] font-sans font-bold px-3 py-1.5 inline-block">
              INVOICE
            </span>
            <p className="text-xs font-mono font-bold text-brand-maroon block pt-2.5">{invoice.invoice_number}</p>
            <p className="text-[10px] font-mono text-brand-warm-gray">
              Date: {invoice.created_at ? new Date(invoice.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" }) : new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })}
            </p>
          </div>
        </div>

        {/* Bill To & Shipping Address */}
        <div className="grid grid-cols-2 gap-8 text-[11px]">
          <div className="space-y-1">
            <h5 className="font-bold uppercase tracking-wider text-brand-gold text-[9px]">Bill To / Ship To:</h5>
            <p className="font-serif font-semibold text-base text-brand-maroon">{invoice.customer_name}</p>
            {invoice.customer_phone && <p className="text-brand-warm-gray">📱 {invoice.customer_phone}</p>}
            {invoice.customer_email && <p className="text-brand-warm-gray">{invoice.customer_email}</p>}
            {(invoice.shipping_address?.address || invoice.shipping_address?.city || invoice.shipping_address?.zip) ? (
              <p className="text-brand-maroon font-medium pt-1 leading-relaxed">
                {[invoice.shipping_address.address, invoice.shipping_address.city, invoice.shipping_address.zip]
                  .filter(Boolean)
                  .join(", ")}
              </p>
            ) : invoice.is_offline ? (
              <p className="text-brand-warm-gray">Varanasi Showroom Walk-in</p>
            ) : (
              <p className="text-brand-warm-gray">Online Acquisition</p>
            )}
            {hasSizing && (
              <p className="text-[10px] font-mono text-brand-gold-dark pt-1">
                Blouse Sizing: {[
                  addr?.bust_size ? `Bust ${addr.bust_size}"` : null,
                  addr?.waist_size ? `Waist ${addr.waist_size}"` : null,
                  addr?.shoulder_width ? `Shoulder ${addr.shoulder_width}"` : null,
                ].filter(Boolean).join(" · ")}
              </p>
            )}
          </div>
          <div className="space-y-1 text-right">
            <h5 className="font-bold uppercase tracking-wider text-brand-gold text-[9px]">Payment Info:</h5>
            <p className="font-bold uppercase text-brand-maroon">{invoice.payment_mode}</p>
            {invoice.status === "cancelled" ? (
              <span className="inline-block bg-red-100 text-red-800 text-[9px] font-bold uppercase px-2 py-0.5 rounded-full">CANCELLED</span>
            ) : invoice.status === "refunded" ? (
              <span className="inline-block bg-amber-100 text-amber-800 text-[9px] font-bold uppercase px-2 py-0.5 rounded-full">REFUNDED</span>
            ) : invoice.is_paid === false ? (
              <span className="inline-block bg-amber-100 text-amber-800 text-[9px] font-bold uppercase px-2 py-0.5 rounded-full">UNPAID</span>
            ) : (
              <span className="inline-block bg-emerald-100 text-emerald-800 text-[9px] font-bold uppercase px-2 py-0.5 rounded-full">PAID ✓</span>
            )}
          </div>
        </div>

        {/* Items table */}
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b-2 border-brand-maroon/20 text-[10px] uppercase font-bold text-brand-maroon">
              <th className="py-2.5">Item Description</th>
              <th className="py-2.5 text-center">Qty</th>
              <th className="py-2.5 text-right">Unit Price</th>
              <th className="py-2.5 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-gold/15">
            {invoice.items?.map((item: any, idx: number) => {
              const uPrice = getUnitPrice(item);
              return (
                <tr key={idx}>
                  <td className="py-3.5">
                    <p className="font-serif font-semibold text-[13px] text-brand-maroon">{getSareeName(item)}</p>
                    <p className="text-[9px] text-brand-gold uppercase mt-0.5">
                      {item.saree?.weaving_technique || ""} {item.saree?.zari_type ? `• ${item.saree.zari_type}` : ""}
                    </p>
                    {item.saree?.material && <p className="text-[9px] text-brand-warm-gray">{item.saree.material}</p>}
                  </td>
                  <td className="py-3.5 text-center font-mono">{item.quantity}</td>
                  <td className="py-3.5 text-right font-mono">₹{Number(uPrice).toLocaleString("en-IN")}</td>
                  <td className="py-3.5 text-right font-mono font-bold">₹{Number(uPrice * item.quantity).toLocaleString("en-IN")}</td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Totals */}
        <div className="flex justify-end border-t-2 border-brand-maroon/10 pt-5">
          <div className="w-72 space-y-2 text-xs">
            <div className="flex justify-between text-brand-warm-gray">
              <span>Subtotal</span>
              <span className="font-mono">₹{Number(invoice.subtotal).toLocaleString("en-IN")}</span>
            </div>
            {invoice.discount > 0 && (
              <div className="flex justify-between text-emerald-600">
                <span>Discount</span>
                <span className="font-mono">−₹{Number(invoice.discount).toLocaleString("en-IN")}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-sm border-t border-brand-maroon/20 pt-2.5 text-brand-maroon">
              <span>Grand Total</span>
              <span className="font-mono">₹{Number(invoice.total).toLocaleString("en-IN")}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-brand-gold/20 pt-6 text-center space-y-2">
          {invoice.notes && (
            <p className="text-[10px] text-brand-warm-gray italic">Notes: {invoice.notes}</p>
          )}
          <p className="text-[10px] text-brand-warm-gray">
            Thank you for choosing Banarasi Zari House — Preserving Varanasi's living heritage, one thread at a time.
          </p>
          <p className="text-[9px] text-brand-warm-gray font-mono">
            E&amp;OE
          </p>
        </div>
      </div>
      )}
    </div>
  );
}
