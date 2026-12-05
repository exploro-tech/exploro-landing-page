# exploro.in — Christmas launch countdown

Coming-soon page for **exploro** ("Closer to what you need"), counting down to launch at **00:00 IST, 25 December 2026**.

It's a static site with no build step. Upload the folder as it is to any static host (GitHub Pages, Netlify, Vercel or Cloudflare Pages).

## Files

| Path | What it is |
|---|---|
| `index.html` | The whole page: markup, styles and one small vanilla JS script (countdown, waitlist, snow, Santa, gifts, baubles). No framework, no build step |
| `assets/` | Logo, Santa sleigh, favicons, social preview (`og-xmas.jpg`). The snow globe is inline SVG in `index.html` |
| `robots.txt`, `sitemap.xml` | SEO |
| `support/` | Contact and support page at `/support/`. Its form (`assets/contact-form.js`) posts to `POST /v1/contact-messages` on the same API origin as the waitlist; the backend emails each message to `CONTACT_FORM_EMAIL` |
| `privacy/`, `terms/`, `delete-account/` | Legal pages served at `/privacy/`, `/terms/` and `/delete-account/`, linked from the footer and used in the Meta app settings |
| `assets/legal.css` | Shared styles for the legal pages |

The page used to render through a bundled React + in-browser Babel runtime (`support.js`, `vendor/`). That compiled the page on every visit and was the main cause of lag, so it was removed.

## Features
- **Waitlist.** Visitors join with a mobile number, an email, or both. The form posts to the backend (`POST /v1/waitlist/subscriptions`) and the "N people are already waiting" line reads `GET /v1/waitlist/stats`, refreshed every 45 s. After joining, the card opens a gift, Santa says "See you on the 25th" and drops a few presents. A browser that has joined sees the "You're on the list" state on return (localStorage).
- **Live countdown** to 00:00 IST, 25 December 2026. At zero the countdown is replaced by "We're live. Merry Christmas!" and a **Start exploring** button.
- **Snow globe hero:** an inline-SVG snow globe with a small Bengaluru street: a gift travels along a glowing route from one home to another, an exploro pin bounces over the home receiving it, windows flicker, chimney smoke rises and snow falls inside. It tilts toward the cursor and shakes (with a snow flurry) when clicked.
- **Christmas motion:** Santa's sleigh follows the cursor (or flies on his own after 3.5 s idle, on touch screens, and while someone is typing in the form); click or tap to drop a gift that bounces and stays on the snow; snow drifts with the mouse; baubles hang from the string lights and swing when the cursor brushes them; snow piles on the countdown tiles; a shooting star crosses the sky now and then.
- **Performance:** one canvas for snow and sparkle (pixel ratio capped at 1.5, fewer flakes on low-core devices), transform/opacity-only CSS animations, no blur filters or blend modes, and everything pauses when the tab is hidden.
- Respects `prefers-reduced-motion`: no Santa, snow, gifts or swinging baubles; the countdown and waitlist still work.

## Editing
- **Launch time:** `var LAUNCH = new Date('2026-12-25T00:00:00+05:30')` at the top of the script in `index.html`.
- **API address:** `<meta name="exploro-api" content="">` in `<head>`. Leave it empty locally (the page then calls `http://localhost:4000`). **Set it to the production API origin before deploying** (for example `https://api.exploro.in`); without it the page falls back to `https://staging.exploro.in`, where the backend currently runs. The backend must list `https://exploro.in` and `https://www.exploro.in` in `CORS_ALLOWED_ORIGINS`.
- **Subscriber count:** the number shown is stored subscribers plus `WAITLIST_COUNT_OFFSET` from the backend config (default 0).
- **Social links:** search for `instagram.com/exploro_india` and `linkedin.com/company/exploro-india`.
- **Analytics:** DataFast and Google Analytics 4 (`G-MWJY9E1YZN`) load in `<head>`. Links with `data-ga` send `cta_click`; a successful signup sends `waitlist_join` (`method` = phone, email or both); gift drops send `gift_drop` at 1, 5, 20 and 50 gifts.

## Run locally
```
# terminal 1: the API (from exploro-backend)
pnpm start:dev                       # http://localhost:4000

# terminal 2: this page
npx serve -l 3300 .                  # or: python3 -m http.server 3300
```
Open http://localhost:3300. `http://localhost:3300` must be in the backend's `CORS_ALLOWED_ORIGINS`. Open the page through a local server, not by double-clicking `index.html`.

## Legal pages
Static pages at https://exploro.in/privacy/, https://exploro.in/terms/ and https://exploro.in/delete-account/. Each page is self-contained HTML that loads `assets/legal.css`.

They describe what the app really does (OTP sign-in, selfie and DigiLocker verification, credits and Razorpay, phone-number reveals, seller insights, the 30-day deletion grace period). Update them when those features change, and change the "Last updated" date.

Before relying on them legally, fill in the registered company name, registered office address and the Grievance Officer's name (the DPDP Act requires a named officer), and have a lawyer review the text.

Meta App Dashboard → App settings → Basic:
- Privacy Policy URL: https://exploro.in/privacy/
- Terms of Service URL: https://exploro.in/terms/
- User data deletion → Data deletion instructions URL: https://exploro.in/delete-account/
