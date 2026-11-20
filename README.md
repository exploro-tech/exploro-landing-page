# exploro.in — Christmas launch countdown

Coming-soon page for **exploro** ("Closer to what you need"), counting down to launch at **00:00 IST, 25 December 2026**.

It's a static site with no build step. Upload the folder as it is to any static host (GitHub Pages, Netlify, Vercel or Cloudflare Pages).

## Files

| Path | What it is |
|---|---|
| `index.html` | The page: markup, styles, countdown, Santa, snow and gift logic |
| `support.js` | Small runtime that renders the page (uses React) |
| `vendor/` | React 18.3.1, ReactDOM 18.3.1 and Babel standalone 7.29.0, served locally |
| `assets/` | Logo, 3D room render, Santa sleigh, favicons, social preview (`og-xmas.jpg`) |
| `robots.txt`, `sitemap.xml` | SEO |
| `privacy/`, `terms/`, `delete-account/` | Legal pages served at `/privacy/`, `/terms/` and `/delete-account/`, linked from the footer and used in the Meta app settings |
| `assets/legal.css` | Shared styles for the legal pages |

## Features
- A live countdown (days, hours, minutes, seconds). When the timer reaches zero, the page switches to "We're live. Merry Christmas!" and shows a **Start exploring** button.
- Santa's sleigh follows the cursor. After 3.5 s idle, or on touch screens, he flies on his own.
- Clicking or tapping drops a gift. Gifts bounce and **stay on the snow**; up to 80 are kept.
- Snow drifts with the mouse, string lights twinkle across the top, and the moon, stars and aurora glow.
- Fully responsive: on screens 900 px wide and below, the page stacks into a single column.
- Respects `prefers-reduced-motion`: with it on, there's no Santa, snow or gifts, but the countdown still runs.

## Editing
- **Launch time:** `var LAUNCH = new Date('2026-12-25T00:00:00+05:30')` in the script near the bottom of `index.html`.
- **Social links:** search for `instagram.com/exploro_india` and `linkedin.com/company/exploro-india`.
- **Analytics:** DataFast and Google Analytics 4 (`G-MWJY9E1YZN`, the same property as the web app) both load in `<head>`. Landing views are tagged `content_group = landing`. Links with a `data-ga` attribute send a `cta_click` event (`cta` = the attribute value), and gift drops send `gift_drop` at 1, 5, 20 and 50 gifts.

## Run locally
```
npx serve .        # or: python3 -m http.server
```
Open the page through a local server, not by double-clicking `index.html` (opening it with `file://` won't work).

## Legal pages
Static pages at https://exploro.in/privacy/, https://exploro.in/terms/ and https://exploro.in/delete-account/. Each page is self-contained HTML that loads `assets/legal.css`.

They describe what the app really does (OTP sign-in, selfie and DigiLocker verification, credits and Razorpay, phone-number reveals, seller insights, the 30-day deletion grace period). Update them when those features change, and change the "Last updated" date.

Before relying on them legally, fill in the registered company name, registered office address and the Grievance Officer's name (the DPDP Act requires a named officer), and have a lawyer review the text.

Meta App Dashboard → App settings → Basic:
- Privacy Policy URL: https://exploro.in/privacy/
- Terms of Service URL: https://exploro.in/terms/
- User data deletion → Data deletion instructions URL: https://exploro.in/delete-account/
