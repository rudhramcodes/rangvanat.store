# Rangvanat: E-commerce Build Plan

Khadi Art by Rangvesh. MERN stack (MongoDB, Express, React, Node), React + Tailwind v4 + GSAP, hosted on a VPS.

## 1. What goes where

| Thing | Dynamic (in the database, editable from admin) | Static (written in React code) |
|---|---|---|
| Products (name, code, price, sizes, images, story, features, stock) | yes | |
| Categories (name, slug, image, order) | yes | |
| Orders, customers | yes | |
| Home, About, Founder story, Vision / Mission, RANGVANAT values, Team, Contact, Policies | | yes |

## 2. Brand system (from the brochure and logo)

- **Maroon** `#8C2901` (logo "RANG", footer band, product labels, primary buttons)
- **Gold** `#CCA756` (logo "VANAT", dividers, the diamond ornament, hover accents)
- **Cream textured paper** background (like the brochure linen texture), dark maroon-brown body text
- **Fonts:** serif display that matches the logo wordmark (Cormorant Garamond) + clean sans for body (Jost). Self-hosted with `@fontsource`.
- **Motifs reused:** diamond knot border band (footer), charkha wheel watermark, cotton-branch image, gold diamond divider
- **Assets already in place:** `client/public/images/full-logo.svg`, `logo-only.svg`, `founder-rachana-kapadia.jpg`
- **Design read:** premium heritage fashion store for buyers of handcrafted Khadi, editorial heritage look, light theme only (brand is print-cream; dark mode skipped unless you want it). Motion is calm: GSAP reveals, one pinned story section on Home, smooth image hovers. Honors reduced motion.

## 3. Architecture (kept small on purpose)

```
Rangvanat/
  client/            React (Vite) + Tailwind v4 + GSAP + react-router
    src/pages/       Home, Shop, Category, Product, Cart, Checkout, Account, Login,
                     About, Contact, Policy pages
    src/pages/admin/ Dashboard, Products, Categories, Orders  (same app, /admin route)
    src/components/  Header, Footer, ProductCard, etc.
    src/lib/         api.js (fetch wrapper), cart.jsx (context + localStorage)
  server/            Node + Express + Mongoose
    models/          Category, Product, User, Order   (4 models, that is all)
    routes/          auth, categories, products, orders, payments, upload
    uploads/         product images (served by nginx)
    seed.js          loads the 36 booklet products + 8 categories
```

- **Auth:** JWT in an httpOnly cookie, bcrypt passwords, `role: "admin" | "customer"`.
- **Images:** uploaded via admin to the VPS disk (`multer`), resized with `sharp` to WebP. No Cloudinary/S3 needed at this size.
- **Payments:** Razorpay (UPI, cards, netbanking) + optional Cash on Delivery. Payment verified on the server by signature.
- **Cart:** React context + localStorage. No Redux.
- **Emails:** order confirmation to customer and to Rangvanat via SMTP (Gmail app password or Zoho).
- **SEO:** per-page title/meta, product slugs like `/product/rvc-03-seven-chakra-co-ord-set`, sitemap.xml from the API.

## 4. Product catalog from the booklet (36 products, 8 categories)

Each booklet page = one product with: code, name, "Inspired by" (3 lines), feature list, story paragraph, closing tagline. All of that becomes product fields.

| Category | Codes | Count |
|---|---|---|
| Designer Fabrics | RVF-01, 02, 03, 04 | 4 |
| Co-ord Sets | RVC-01 (Corset set), 02, 03, 04, 05 (Denim), 06, 07 | 7 |
| Jackets | RVJ-01 to RVJ-08 (incl. jacket with shirt, long jacket, denim long jacket, designer jacket) | 8 |
| Dresses | RVD-01 to RVD-06 (long, midi, skirt and top) | 6 |
| Bottoms | RVB-1, RVB-2 (raw denim) | 2 |
| Sarees | RVS-01 (Patola), RVS-02 (Ramayana) | 2 |
| Dupattas | RVDT-01 to RVDT-05 (incl. 2 Ramayana scarf dupattas) | 5 |
| Menswear | RVM-1 (raw denim men's jacket), RVF-2 (Modi jacket) | 2 |

Notes to confirm: "RVF-2 Modi jacket" clashes with fabric code "RVF-02" (suggest RVM-2). RVB-1/RVB-2/RVM-1 use 1 digit while others use 2 (suggest RVB-01 etc.).

## 5. Build order

1. **Setup:** git init, server package (express, mongoose, bcrypt, jsonwebtoken, multer, sharp, razorpay, nodemailer), client deps (react-router, gsap, @fontsource, @phosphor-icons/react), env files, local MongoDB.
2. **Backend + seed:** 4 models, REST API, admin guard, seed script with all 36 products. Product photos cropped at high resolution from the booklet PDF (or your originals if you send them).
3. **Design system + layout:** Tailwind theme tokens, fonts, Header (logo, categories menu, cart), Footer (address, phones, Instagram, diamond band).
4. **Home:** hero with product photography, "Why Rangvanat" (Rang + Vanat story), category showcase, featured products, the R-A-N-G-V-A-N-A-T values as a GSAP pinned section, founder teaser, craft techniques (Authentic Khadi, Hand Embroidery, Hand Painting, Digital Painting, Natural Dyeing, Machine Embroidery), Instagram link.
5. **Shop:** category listing, filters (category, price, size), sort, product page (gallery, sizes, Inspired by, features, story, add to cart), related products.
6. **Cart, checkout, payments:** guest or logged-in checkout, address form, Razorpay + COD, order success page, emails.
7. **Customer account:** login/register, my orders, order status.
8. **Admin panel:** product CRUD with image upload, category CRUD, orders list with status updates (Placed, Packed, Shipped, Delivered, Cancelled), stock.
9. **Static pages:** About (founder story, vision, mission, team), Contact (map, phones, email, WhatsApp button), Shipping, Returns, Privacy, Terms.
10. **Deploy:** Ubuntu VPS, Node via nvm, pm2 for the API, MongoDB on the VPS, nginx (serves `client/dist`, proxies `/api`, serves `/uploads`), Let's Encrypt SSL for rangvanat.com, daily `mongodump` backup cron.

## 6. Details needed from you

1. **Prices** for the 36 products (booklet has none). Also: sizes offered (XS to XXL? custom?), and is fabric sold per metre?
2. **Original product photos** (the booklet photos are compressed). If not available, I'll crop from `Rangvanaat  Booklet Final.pdf` (the 194 MB one, best quality).
3. **Payments:** Razorpay account? COD allowed? (Keys go in `.env` on the server, you enter them, not me.)
4. **Shipping:** flat charge / free above some amount / international shipping?
5. **Policies:** returns/exchange window, GSTIN to show on invoices.
6. **VPS:** provider and OS (Ubuntu 22/24?), is rangvanat.com pointed to it?
7. **Order emails:** which inbox should get new-order alerts (rangvanat@gmail.com?), and WhatsApp number for the chat button.
8. **Login:** allow guest checkout, or require an account?

## 7. Run locally

```
cd server && cp .env.example .env   # first time only, then set secrets
npm run seed      # loads 8 categories + 36 booklet products (safe to re-run)
npm run dev       # API on http://localhost:5050 (5000 is taken by macOS AirPlay)
npm run check     # end-to-end API check, with the server running
cd client && npm run dev   # Vite proxies /api and /uploads to :5050
```

Database: `rangvanat_store`. The older `rangvanat` database (Sept 2026 store, 33 products, 5 orders) is left untouched.

## 8. Booklet copy issues to confirm with the client

- RVC-04 prints the same story and tagline as RVC-02.
- RVD-02 and RVD-04 print the same story and tagline as RVD-01.
- RVC-01 has no story or tagline.
- RVDT-05 is labelled "Ramayana Scarf Dupatta" but is Pichwai-themed.
- Codes normalized: RVB-1/2 to RVB-01/02, RVM-1 to RVM-01, "RVF-2" Modi jacket to RVM-02.
