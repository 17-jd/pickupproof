# PickupProof

[Open PickupProof](https://pickupproof.vercel.app/)

A field guide for buying a used laptop in person. Paste the listing on your phone, get specific questions for the seller, then open the site on the actual laptop with permission. It works without a login, installation, or model API.

## Try it

Open `index.html` in a modern browser. To host, publish this directory as a static site. Choose **Try an example → Check listing**. The $240 ThinkPad is missing a charger and has short stated battery life. Check the questions, then start the pickup tests. Try the screen and keyboard controls. Mark an ownership issue to see the stop warning. The report shows a subtotal until you include a compatible charger in Repairs & extras (enter 0 if no expense is needed). Try $74.50 for extras to see $314.50 total. Enter $300 for a similar laptop to see the $14.50 difference. Both amounts are examples, not market prices. Save the inspection as plain text.

The parser uses English keyword rules and USD amounts. Claims can be misread or omitted. Tests are user-observed, not a certification, appraisal or fraud guarantee. The keyboard uses US physical positions. Some devices intercept special keys or omit the Battery API. No battery health is inferred from current charge. Use the manual checks where needed.

## Privacy

Listing text, decisions and cost inputs stay in this browser tab using sessionStorage where available. They do not sync across devices. Clear the session on a borrowed laptop. The keyboard tool records positions only while the test is active and does not collect typed strings. On the production hostname only, through December 23 UTC, the official Merry Shipmas /u.js counter sends the project ID, pseudonymous browser ID, channel and any tester tag to the organizer. It does not send listing text or results. A visitor ID may persist in browser storage. Clear session only resets your inspection data. The offline version has no counter. Hosting providers may independently log web requests.

## Build record and disclosure

New project started December 13, 2026 during Merry Shipmas. No pre-existing app code or third-party packages. The illustration is original inline SVG. Built with HTML, CSS, JavaScript, Web Audio, the browser Battery Status API where supported and browser storage. Aside AI coding assistance, including parallel coding agents, was used for concept development, implementation, illustration and testing. Node.js and browser automation were used for QA. Official event script: https://app.merryshipmas.com/u.js, served by the organizer. Hosted on Vercel from GitHub. Peer feedback prompted the missing-charger subtotal, clearer runtime and pre-payment guidance, and comparison with a buyer-supplied alternative. No market data or sponsor messaging integration.

Run `node test.cjs` to test the listing parser and cost comparison. No npm install is needed.
