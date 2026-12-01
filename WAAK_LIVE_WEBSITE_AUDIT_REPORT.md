# WAAK — Complete Live Website & Visual Functionality Audit Report

**Audit Date:** 2026-12-01  
**Live Storefront:** `https://www.waakshop.com`  
**Live Backend / Admin:** `https://waakshop-web.onrender.com` / `https://waakshop-web.onrender.com/admin`  
**Latest Development Checkpoint:** `feature/waak-complete-cms` (`c557ef0b67d1154f07940ce61dd142fcf196ec10`)  
**Audit Method:** Real browser interaction (Desktop `1920x1080`, `1440x900`; Tablet `768x1024`; Mobile `390x844`, `375x812`) + read-only HTTP checks + local checkpoint comparison (`http://localhost:5173/`). No production writes, no deployments, and no code modifications were performed.

---

## 1. Deployment & Connectivity Status (Task 1)

| Target / Endpoint | HTTP Status | Latency | Live Production Observation |
| :--- | :--- | :--- | :--- |
| `https://waakshop-web.onrender.com/health` | **200 OK** | 931 ms | `{"status":"ok","environment":"production","database":"connected","isTestPaymentMode":false}` |
| `https://waakshop-web.onrender.com/store/products` | **200 OK** | 190 ms | Returns 5 live DB products (`waak-01`..`waak-04` + `waak-new-test`) |
| `https://waakshop-web.onrender.com/store/categories` | **404** | 71 ms | Gate 5.3 dynamic categories not deployed to Render |
| `https://waakshop-web.onrender.com/store/sizes` | **404** | 71 ms | Gate 5.3 dynamic sizes not deployed to Render |
| `https://waakshop-web.onrender.com/store/cms/homepage` | **404** | 72 ms | Gate 5.5 Website CMS not deployed to Render |
| `https://waakshop-web.onrender.com/admin` | **200 OK** | 77 ms | Serves legacy admin portal (`release/waak-production` / `24d244d`) |
| `https://www.waakshop.com/` | **200 OK** | 320 ms | Serves live React SPA (`WAAK — Contemporary Occasionwear Rooted in Heritage`) |
| `https://www.waakshop.com/product?id=waak-01` | **404** | 12 ms | Vercel `NOT_FOUND` (`bom1::...`); commit `4a28c18` (`vercel.json`) is not serving production |
| `https://www.waakshop.com/admin` | **404** | 14 ms | Vercel `NOT_FOUND` (`bom1::...`); `/admin` redirect in `vercel.json` is not live |

### Key Deployment Conclusions
1. **Backend (`release/waak-production`, `24d244d`):** Healthy (`200 OK`), PostgreSQL connected, and mock payments disabled (`isTestPaymentMode: false`). Initial external 503 reports were cold-start or external tool limitations, not a persistent outage.
2. **Frontend (`www.waakshop.com`):** Commit `4a28c18f5ed1b03e07edaedbd30099cbe4bb8a75` (`vercel.json` SPA rewrites + `/admin` redirect) has **not** taken effect in Vercel production — all non-root URLs return Vercel `404 NOT_FOUND` on direct load or refresh.
3. **Latest Development Checkpoint (`feature/waak-complete-cms`, `c557ef0`):** Gates 5.2, 5.3, 5.4, and 5.5 are complete and verified locally, and are **NOT DEPLOYED** to production yet.

---

## 2. Feature Audit Matrix

| Feature | Live Production Status | Latest Development Status | Actual Test Evidence | Issue Severity | Recommended Correction |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Backend Health & DB Connectivity** | **PASS** | **PASS** | `/health` returned `200 OK` (`database: "connected"`, `isTestPaymentMode: false`). | Info | None (ensure Render warm-up / health monitor). |
| **Direct URLs & Page Refresh (`/product?...`, `/admin`)** | **BROKEN** | **PASS** (local SPA + `vercel.json`) | Refreshing `www.waakshop.com/product?id=waak-01` or visiting `/admin` returns Vercel `404 NOT_FOUND`. | **Critical** | Ensure Vercel Root Directory / production deploy includes `vercel.json` from `4a28c18` / `feature/waak-complete-cms`. |
| **Test Product & Demo Catalogue Leakage** | **BROKEN** | **PARTIALLY WORKING** | Live storefront shows **10 items** (5 DB products incl. `NEW TEST` `waak-new-test` with `SALE` badge + 5 static fallback items). Local `localhost:5173` shows only 1 test DB product (`TEST IVORY SHERWANI`) with broken Cloudinary placeholder image. | **Critical** | Unpublish `waak-new-test` via Gate 5.1C, remove static demo catalogue leakage on live frontend, and seed real Cloudinary product photography. |
| **Catalogue Pricing & Compare-At Consistency** | **BROKEN** | **PARTIALLY WORKING** | Live `waak-01` shows `₹4,950` vs `₹56,000` (~91% off); Wishlist drawer shows `₹49,500`; `NEW ARRIVALS` uses `Rs.` while main grid uses `₹`. | **Critical** | Execute owner-approved Gate 5.1C pricing SQL (`₹49,500`, `₹54,500`, `₹38,500`, `₹24,500`), fix compare-at logic, and unify `₹` currency formatting. |
| **Staging / Draft Copy Leakage on Storefront** | **BROKEN** | **PARTIALLY WORKING** | Live policy pages show *"Unapproved Draft Policy (Pending Corporate Confirmation)"*; PDP shows *"View Shipping Policy (Draft)"*, *"Razorpay staging sandbox"*, *"Live PostgreSQL inventory"*; `/account` shows *"Auto-fill Seeded Client Account (client@waak.in)"*; Checkout pre-fills `client@waak.in` and says *"Test Sandbox"*. | **Critical** | Remove all staging/draft badges, seeded auto-fill buttons, and sandbox text from customer-facing storefront components before production release. |
| **Cinematic Velvet Curtain Animation** | **PASS** | **PASS** | Renders `/assets/curtain-velvet-texture.jpg` with `"Skip Intro →"` and opens smoothly on initial load on both live and local. | Info | None. |
| **Hero Banner & Typography** | **PARTIALLY WORKING** | **PARTIALLY WORKING** | Live static hero (`IVORY, WITH AUTHORITY.`) + Google Fonts (`Cinzel`, `Cormorant Garamond`, `Plus Jakarta Sans`) load `200 OK`. Returning home via logo/back link leaves Hero `<h1>` invisible until scrolled (`heroH1Visible: false`). Local CMS hero has UTF-8 mojibake (`â†’`, `Â©`). | **High** | Fix intersection-observer / scroll-reveal reset when navigating back to `/` and fix UTF-8 encoding in seeded CMS strings. |
| **Desktop Header & Navigation** | **PASS** (Live) / **BROKEN** (Local) | **BROKEN** (at `1440px` with 9 categories) | Live header (5 links) fits cleanly at `1920px` and `1440px`. Local `feature/waak-complete-cms` with 9 categories overflows horizontally at `1440x900`, clipping the `WAAK` logo and pushing icons offscreen. | **High** | Make desktop header nav scrollable/wrapped or cap/group top-level nav items so `1440x900` never clips logo or icons. |
| **Mobile & Tablet Responsiveness (`768`, `390`, `375`)** | **PASS** | **PASS** | `0` horizontal overflow on homepage and PDP across `768x1024`, `390x844`, `375x812`; hamburger menu and sticky Add to Bag bar work cleanly. Minor PIN placeholder truncation at `390px`. | **Low** | Shorten PIN input placeholder text on narrow screens. |
| **Floating Back-to-Top Button Placement** | **BROKEN** | **BROKEN** | Bottom-left `^` button overlaps product prices during scroll and overlaps `© 2026` copyright text in footer on both live and local. | **Medium** | Reposition Back-to-top button to bottom-right (above sticky bar when present) or add bottom/left clearance. |
| **Product Detail Page (Gallery, Zoom, Sizes, Sticky Bar)** | **PASS** | **PASS** | Gallery switching, zoom lightbox, Size Guide modal, size `36` out-of-stock disabled state, and sticky Add to Bag bar all function properly. | Info | None. |
| **You May Also Like / Recently Viewed / Shop from Category** | **NOT DEPLOYED** | **PASS** | Live PDP shows legacy `"You May Also Admire"` and lacks `"Recently Viewed"` and `"Shop from Category"`. Local checkpoint implements all 3 (rendered when >1 product exists). | **Medium** | Deploy Gate 5.2 frontend build to production. |
| **Dynamic Categories & Sizes (Gate 5.3)** | **NOT DEPLOYED** | **PASS** | `/store/categories` and `/store/sizes` return `404` on Render; local checkpoint passes 25/25 tests. | **Medium** | Deploy backend + run migration `007` on production after final verification. |
| **Bulk Product & Image Upload (Gate 5.4)** | **NOT DEPLOYED** | **PASS** | Not present in live `/admin` HTML; local checkpoint passes 37/37 tests. | **Medium** | Deploy backend + run migration `008` on production. |
| **Website CMS & Version History (Gate 5.5)** | **NOT DEPLOYED** | **PASS** | `/store/cms/homepage` returns `404` on Render; not present in live `/admin`; local checkpoint passes 46/46 tests + 6/6 syntax tests + full browser verification. | **Medium** | Deploy backend + run migration `009` on production. |
| **Shopping Bag & Wishlist (Client-Side)** | **PARTIALLY WORKING** | **PASS** | Bag add, quantity `+`/`-`, subtotal calculation, and empty state work cleanly. Fresh live session pre-populates Wishlist with 1 item (`₹49,500` mismatch). | **Medium** | Clear any default/seeded initial wishlist item from initial client state. |
| **BodhX AI Concierge** | **PARTIALLY WORKING** | **PARTIALLY WORKING** | 6 capability cards render in a 4-column grid (2 orphan cards on row 2); clicking CTA opens a staging preview modal with no live chat input. | **Medium** | Adjust grid to 3 columns (`lg:grid-cols-3`) and either enable live BodhX or replace staging copy with a clean concierge inquiry flow. |
| **Razorpay Online Checkout** | **INTENTIONALLY POSTPONED** | **INTENTIONALLY POSTPONED** | Postponed pending client Razorpay account setup; `isTestPaymentMode: false` confirmed on production `/health`. | Info | Complete Razorpay configuration when client credentials are ready. |
| **Production Admin Session Mutations** | **NOT TESTED** | **PASS** (Local) | Read-only check confirmed live `/admin` login UI (`200 OK`) and `401` unauthenticated API protection; no production login/mutations performed per audit rules. | Info | Verify live `/admin` after deploying Gate 5.5. |

---

## 3. Prioritized List of Genuine Issues

### Critical (Must Fix Before Production Release)
1. **Vercel SPA Routing & `/admin` Redirect Not Live (`404 NOT_FOUND`):** Refreshing `/product?id=waak-01` or visiting `/admin` on `www.waakshop.com` fails with Vercel 404. Deploy/promote the `vercel.json` configuration.
2. **Test Product & Static Demo Catalogue Leakage:** `waak-new-test` (`NEW TEST`, ₹5,000) is live on `www.waakshop.com` alongside static fallback items not in the production DB. Unpublish `waak-new-test` and ensure the storefront renders only authoritative published DB products.
3. **Pricing & Currency Discrepancies:** Live `waak-01`–`waak-04` are 10x lower than approved prices (`₹4,950` vs `₹49,500`), compare-at discounts show ~91% off, Wishlist shows `₹49,500`, and `NEW ARRIVALS` uses `Rs.` instead of `₹`.
4. **Staging / Draft Copy & Seeded Account Auto-Fill Exposed to Customers:** Remove `"Unapproved Draft Policy"`, `"View Shipping Policy (Draft)"`, `"Razorpay staging sandbox"`, `"Auto-fill Seeded Client Account (client@waak.in)"`, and pre-filled `client@waak.in` checkout fields from production builds.

### High
5. **1440px Desktop Header Overflow in `feature/waak-complete-cms`:** Adding 9 top-level categories causes the header at `1440x900` to clip the `WAAK` logo and push Account/Wishlist/Bag icons offscreen.
6. **Hero Visibility Bug on SPA Return to `/`:** Navigating back to `/` via the header logo or `"← Return to Boutique"` leaves the Hero `<h1>` and CTAs hidden until the user scrolls.
7. **UTF-8 Mojibake in Seeded CMS Strings:** `THE BRIDAL DOSSIER â†’` and `Â© 2026` appear in `localhost:5173` CMS defaults/seeds.

### Medium / Low
8. **Floating Back-to-Top Button Overlap:** Overlaps product prices on scroll and copyright text in the footer (`live` & `local`).
9. **Pre-Populated Wishlist on Fresh Session (`live`):** Fresh browser session starts with 1 item in Wishlist (`₹49,500`).
10. **Nested `<main>` Landmarks:** Policy/About pages render 2 nested `<main>` elements.
11. **BodhX 4-Column Grid Orphan Row:** 6 cards in 4 columns leave 2 empty slots on row 2.
12. **Mobile PIN Placeholder Clipping (`390px`):** Minor input placeholder truncation on PDP PIN checker.

---

## 4. Technical Health & Screenshot Evidence

- **Console & CORS Errors:** `0` JavaScript console errors and `0` CORS errors on `https://www.waakshop.com/` and `http://localhost:5173/`.
- **Live Network Notes:** `https://www.waakshop.com/` loaded in `445 ms` (`30` initial requests, `0` failed); direct `/product?id=waak-01`, `/product?id=invalid-999`, and `/admin` returned `HTTP 404` from Vercel; `https://waakshop-web.onrender.com/admin` loaded in `634 ms` (`HTTP 200`, unauthenticated `/admin/stats` & `/admin/products` returned `401`).
- **Local Network Notes (`localhost:5173`):** Placeholder Cloudinary URL `https://res.cloudinary.com/waak/image/upload/v1/test.jpg` failed (`net::ERR_BLOCKED_BY_ORB`) on the single local test product.

### Verified Browser Evidence Directories
- **Live Production Audit Screenshots (`a11c4585-6bb8-42e6-84e7-7e049ef9282d`):**
  - Curtain & Hero (`1920x1080`): `C:\Users\Takemichi\.gemini\antigravity\brain\a11c4585-6bb8-42e6-84e7-7e049ef9282d\browser_sandbox\screenshots\step_2_shot_1.png`, `step_4_shot_1.png`
  - Product Grid incl. `NEW TEST` & Footer Overlap: `step_12_shot_4.png`, `step_12_shot_5.png`
  - PDP `waak-01` & Reload 404: `step_22_shot_1.png`, `step_27_shot_2.png`
  - Draft Policy Banner & Checkout Modal: `step_42_shot_1_policy_page.png`, `step_48_shot_2_checkout_ui.png`
  - Mobile `390x844` (Home, Menu, PDP): `step_52_shot_1_mobile_390x844_home.png`, `step_52_shot_2_mobile_390x844_menu.png`, `step_52_shot_3_mobile_390x844_pdp.png`
  - Render Admin Login: `step_54_shot_1_onrender_admin.png`
- **Local Checkpoint Audit Screenshots (`098d2b21-8d03-469c-bcb3-896fbea0e46c`):**
  - Curtain, Hero (`1440px` Header Clip), Footer Overlap, BodhX, `/about-us`, PDP, Mobile `390x844`: `C:\Users\Takemichi\.gemini\antigravity\brain\098d2b21-8d03-469c-bcb3-896fbea0e46c\browser_sandbox\screenshots\` (`step_2_shot_1_desktop_initial.png`, `step_7.png`, `step_83_shot_2_footer_1440.png`, `step_83_shot_4_pdp_1440_top.png`, `step_43_shot_2_home_390_top.png`)
