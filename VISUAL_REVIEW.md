# Vellure visual review

## What changed
- The mobile browser preview now uses one small masthead and a consistent bottom tab bar. On desktop the same tabs move to a measured top bar. Detail views use compact, named back arrows.
- Fixed the actual Home image bleed: the photograph is clipped by its own media frame, not allowed to paint behind later sections. Home and Profile use aligned content, fewer borders and distinct primary versus secondary actions. Coming Soon is plain text, not a dead button.
- The customer directory uses a responsive card grid, inline filters and individual card galleries with a visible position, swipe, previous/next and keyboard controls. Price, vendor, city and service summary are available before Details.
- The planner separates choose, compose, review, edit and results, and the vendor and admin workspaces use their own task-specific layouts. All continue to use the same local catalogue and test backend.

## References
- [Baymard filter summaries](https://baymard.com/research-articles/how-to-design-applied-filters)
- [Baymard list thumbnail research](https://baymard.com/research-articles/secondary-hover-information)
- [The Knot vendor marketplace](https://www.theknot.com/content/the-knot-vendor-marketplace)

## Repeat the review
Open localhost customer at /marketplace-pilot. From project root, run the scripts in vellure-backend/local-pilot: browser-visual-review.cjs, browser-customer-expanded.cjs, browser-planner.cjs, browser-event-tools.cjs and browser-flow.cjs. For in-card images and filters run f-vellure-user-mobile-app/components/marketplace/vendor-directory-smoke.cjs. The app stays local and checkout remains simulated. Phone-width checks use Chrome viewports, not a native Android/iOS installation.

## Verified in Chrome
- Customer layout and navigation: 320, 390, 768, 850 and 1366px; checked for overflow, overlapping tabs, overlapping Profile fields and keyboard focus.
- Customer directory: 390 and 1440px; all five image positions, touch swipe, keyboard activation of arrow buttons, form filters, price before details, gallery close and return to filtered results.
- AI and itinerary: 320, 390 and 1280px; conversational intake, guided fields, calendar controls, wedding functions, review/edit/cancel/save, priced results.
- Vendor Studio: 390 and 1280px; account, submissions, media, requests, acceptance/decline, chats and prices.
- Admin workspace: 390 and 1440px; tabs, filters, photo links, approve/reject, request grouping, modal close and Escape.
- Full local flow: vendor submission and approval, customer request, vendor acceptance, messages both ways, revised offer, failed test payment, then successful simulated checkout and saved receipt.

## Discovery and selection pass
- Home now puts planning and browsing before account shortcuts. The main occasions show what customers can browse and counts from the approved catalogue; secondary occasions use shorter rows. Coming Soon still appears at the end.
- Browsing wedding services and editing the itinerary are different jobs. The occasion page filters live services by function; use the guided planner to edit dates and ordering.
- Vendor facets stay inline. Opening one shows a single-choice list with counts based on the other filters. The selected item has a checkmark. The guided planner and other dropdowns reuse the same choice-list component.
- References: [The Knot vendor discovery](https://www.theknot.com/content/the-knot-vendor-marketplace), [Airbnb search filters](https://www.airbnb.com/help/article/479), and [Apple selected-state guidance](https://developer.apple.com/design/human-interface-guidelines/segmented-controls).
- Browser screenshots for this pass: `.vellure-local/selection-review`.

## Product audit and launch priorities
1. Saved plan continuity: planner currently saves an event record but Saved does not render that same record; budget allocation must preserve actual lines rather than divide by four. Implement save/reload/resume and one stable event brief ID.
2. Conversion: recommendation cards need View vendor/Check availability actions using the existing event brief, no repeated city/date/guests/budget/services input. Distinguish estimate from quote.
3. Trust: guests, checklist, messages and event-setup currently include prototype/static controls and data. Do not claim live functionality. Connect to actual event records or mark unavailable before launch.
4. Inquiry: reuse event date/context, avoid prototype contact prefill; validate positive numeric and contact fields. Distinguish logged-in verified identity from guest.
5. Admin catalogue manages four core option resources (cities, celebrations, services and theme) using published/active reads. Remaining specialised preference/invitation/vendor filters must be migrated when their distinct backend capabilities are wired; do not falsely describe every app screen as API-integrated. No vendor permissions expansion now.
