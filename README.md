# Banarasi Zari House

**Authentic Banarasi Sarees from Varanasi**

Banarasi Zari House is a direct-to-consumer e-commerce platform and boutique management suite bringing pure, authentic Banarasi sarees directly from Varanasi's weaving workshops to customers worldwide.

- **Website:** [https://banarasizarihouse.in](https://banarasizarihouse.in)
- **Instagram:** [@banarasizarihouse](https://www.instagram.com/banarasizarihouse/)
- **Facebook:** [Banarasi Zari House](https://www.facebook.com/profile.php?id=61597565079666)
- **Showroom:** Vishwanath Gali, Kotwalipura, Lahori Tola, Varanasi, Uttar Pradesh 221001
- **WhatsApp / Phone:** +91 75250 51124

---

## Brand Promise

Rooted in Pili Kothi, Varanasi, Banarasi Zari House works directly with local weavers to offer authentic, pure Banarasi sarees — carefully inspected before dispatch for weave quality, zari work, and finishing.

---

## Platform Features

### Storefront
- **Editorial Design:** Maroon, gold, and ivory luxury theme with `Cormorant Garamond` and `Inter` typography, responsive layouts, and smooth animations.
- **Bilingual Support:** Full English and Hindi (`हिन्दी`) language switcher.
- **Catalog & Discovery:** Collections (Katan, Kadwa, Shikargah, Organza, Tanchoi, Tissue, and more), filtering, quick-view modals, detailed product pages, artisan stories, and WhatsApp video-shopping CTAs.
- **Shopping Experience:** Persistent shopping bag, wishlist, user profile dashboard, and custom blouse sizing capture.
- **Split-Screen Authentication:** Redesigned glassmorphic Sign In / Create Account experience supporting Email/Password and Google OAuth via Supabase Auth.
- **Checkout & Payments:** Secure Razorpay checkout with server-side HMAC-SHA256 payment signature verification, webhook confirmation, and atomic stock deduction.

### Admin Console & POS
- **Catalog Management:** Manage sarees, collections, artisans, images (Supabase Storage `saree-images`), pricing, and stock quantities.
- **Orders, POS & Invoices:** Track online and walk-in orders, generate printable GST-ready invoices and packing slips, send WhatsApp order updates, and export CSV reports.
- **CRM & Finance:** Manage customer profiles, leads, interactions, and financial summaries.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS 4, Lucide React
- **Backend / API:** Express 5 (`server.js`), Netlify Functions (`netlify/functions/api.js` via `serverless-http`)
- **Database, Auth & Storage:** Supabase (PostgreSQL, Auth, Storage) with automatic localStorage sandbox fallback when env vars are unset
- **Payments:** Razorpay Node SDK + Webhook verification
- **Hosting & Deployment:** Netlify (`netlify.toml`)

---

## Project Structure

```text
api/                  # Serverless/Express payment handlers (create-order, verify-payment, webhook-rzp, _order-confirm)
netlify/functions/    # Netlify Functions wrapper around server.js
public/               # Brand logos, transparent emblem, favicon, SEO files (robots.txt, sitemap.xml, site.webmanifest)
scripts/              # Catalog & image helper scripts
src/
  components/         # Shared UI (Navbar, Footer, CartDrawer, InvoiceDocument, QuickViewModal)
  components/pages/   # Route views (Home, Shop, Collections, About, ArtisanStories, ProductDetail, Checkout, LoginRegister, UserProfile, AdminConsole)
  context/            # LanguageContext (EN / HI)
  data/               # Fallback seed data
  lib/                # Supabase client & mock/localStorage fallback
server.js             # Express API server & production SPA host
```

---

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and fill in your credentials (never commit `.env`):
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   SUPABASE_URL=https://your-project-id.supabase.co
   SUPABASE_SERVICE_KEY=your-supabase-service-role-key
   RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxx
   VITE_RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxx
   RAZORPAY_KEY_SECRET=your-razorpay-key-secret
   RAZORPAY_WEBHOOK_SECRET=your-razorpay-webhook-secret
   PORT=3001
   NODE_ENV=development
   ```

3. **Run locally:**
   ```bash
   npm run dev          # Starts Express API server + Vite dev server concurrently
   npm run dev:vite     # Frontend only (http://localhost:3000)
   npm run dev:server   # Backend API only (http://localhost:3001)
   ```

4. **Typecheck & build for production:**
   ```bash
   npm run lint         # TypeScript check (tsc --noEmit)
   npm run build        # Production bundle into dist/
   npm run preview      # Preview production build
   ```

---

## Deployment Checklist (`banarasizarihouse.in`)

- **Netlify:** Connect the GitHub repository, set all required environment variables, and attach `banarasizarihouse.in` (+ `www.banarasizarihouse.in`).
- **Supabase Auth:** Set Site URL to `https://banarasizarihouse.in` and add it to **Redirect URLs**.
- **Google Cloud Console:** Add `https://banarasizarihouse.in` to **Authorized JavaScript origins** and brand the OAuth consent screen as **Banarasi Zari House**.
- **Razorpay Dashboard:** Update brand name/logo and set Webhook URL to `https://banarasizarihouse.in/api/webhook-rzp`.
- **Contact Email:** Update the email displayed in `src/components/pages/ContactView.tsx` once your final business inbox is live.
- **Social Preview Image:** Generate a `1200×630` `public/og-image.jpg` (referenced in `index.html`) for WhatsApp/Facebook link previews.

---

## License

© 2026 Banarasi Zari House. All rights reserved.
