# The Christmas Gift Machine 2026

Use Node 24 and npm ci. For local use, set ADMIN_PASSWORD in .env.local to a long random secret (openssl rand -hex 24). Run npm run dev and open http://localhost:3000 for the Alex demo or /admin for management. Run npm run build and npm start for production. The demo is independent of the five generated profiles.

## Publish on Vercel

Import this folder as Next.js. Connect a dedicated Neon Postgres database and set DATABASE_URL to its connection string. Set a unique production ADMIN_PASSWORD. Neither variable should use a NEXT_PUBLIC prefix. Use separate databases for previews and production. The database role needs table creation rights for initial setup. Deploy, open /admin over HTTPS and sign in. Use a strong password and rate limit /api/cards in the hosting firewall. The password stays in page memory until sign out or reload. Keep backups.

Local development without DATABASE_URL uses .cards.json. A new database creates its own five placeholder records and links. Customize in the production admin before writing tags. Use Edit card to replace the first name, ticket name, message and optional fields. Use a direct HTTPS photo link with permission. The image host receives visitor requests. Never include ticket codes. Extra status lines appear during the machine sequence. Save, open the link, and check the greeting, ticket and letter. Deleting a record disables its link. Anyone with the URL can access that card.

## Pass review

Compare lib/gallery.tsx with https://area15.com/experiences/pass-bundles/level-2 and the purchased voucher before release. The public listing has 18 standard options and one selection from nine premium choices. Check redemption window, ID, availability, safety restrictions, reservation rules and closures. Update the guidance in Gallery as needed. The illustration ticket grants no admission.

## NFC reference and phone checks

The admin list is the live reference table with name, full URL, NFC programmed and site tested fields. Use only the final HTTPS domain. Keep this list private.

1. Copy one recipient URL. In NFC Tools select Write → Add a record → URL/URI. Paste the full URL and verify a single https:// prefix.
2. Tap OK, Write and hold the phone antenna near the figurine until confirmed. Read it back and compare every character. Leave the tag rewritable. Mark NFC programmed.
3. On an unlocked iPhone hold the top edge near the tag and tap the notification. On Android enable NFC and hold the back near it. Check Safari and Chrome on cellular, without admin credentials.
4. Check correct name and no other messages, readable portrait and landscape layouts, silent start, sound toggle, full animation, skip, premium selection, official link, final message, photo and replay. Enable reduced motion and verify direct reveal after activation. Test once inside the finished figurine before marking Site tested. Repeat for all five.

The artwork is served locally in WebP. Audio is synthesized in the browser. The machine uses timed SVG geometry in lib/Machine.tsx. The admin API and storage are in pages/api and lib/store.ts.

## Sleigh Shift

The optional arcade game appears after the signed letter. The game code loads on demand. Drag on the playfield, use the left and right arrow keys or press A and D to steer. The sleigh fires automatically. Dodge pink shots and catch wrapped gifts for six seconds of triple fire. Every five consecutive takedowns increase the multiplier up to 5×. A hit resets the multiplier. Every third wave includes a boss. Clearing a boss wave restores one heart up to the maximum of three. Use Escape or P to pause or resume.

Each personalized card submits its best score automatically to the shared leaderboard. Only first names and best scores appear, with equal scores sharing rank. The demo is practice only. Menus refresh every ten seconds. The server stores scores in .cards-scores.json locally or sleigh26 on Neon. Scores are client-reported for friendly play. Anyone with a card link can compete under that name. The game uses a Canvas perspective renderer in lib/flight.ts, with its menu and controls in lib/Arcade.tsx.

## Christmas crew experiment

Use the Christmas crew switch in /admin to enable or remove the five character layers across all cards. Reload open cards after a change. Compare /?crew=on with /?crew=off on the demo without changing the saved setting. The switch controls presentation only. The portrait artwork is a static asset and remains accessible by URL when disabled.

## Published site

The public site is https://christmas-gift-machine-2026.raceairspace.chatgpt.site/ and the admin dashboard is at /admin. The GitHub repository is a source mirror. Pushing here does not deploy to Sites automatically.

The hosted build uses the same card, admin and game components with a Cloudflare Worker in hosting/worker.js and D1 bound as DB. Configure ADMIN_PASSWORD as a runtime secret. Use a Sites checkout with a .openai/hosting.json containing your own project ID and d1 set to DB. After npm ci run node hosting/build.cjs and package .openai/hosting.json, dist/server/index.js and drizzle/ for Sites. The Next.js instructions above are for standalone hosting. Local, standalone and Sites records are independent. Use only links generated in the live dashboard for NFC tags.
