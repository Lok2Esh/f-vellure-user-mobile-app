# Customer marketplace module
This is the local development customer flow, not the previous standalone demo lists. Open `/marketplace-pilot` directly, or choose **Open local marketplace** from the development home screen.

## Reuse map
- `components/marketplace/CustomerMarketplace.tsx`: view selection, session and catalogue refresh, request polling, coherent mutation updates. Legacy customer screens remain intact.
- `PilotControls.tsx`: shared marketplace actions, notes, branded panels and reduced-motion feedback, composed out of `VellureButton`, `VellureFieldTrigger`, `LuxuryCard`, and `CalendarModal`. Form screens use the existing `VellureInputField` and `FormDropdown`; the request date uses the reusable calendar with a keyboard-accessible ISO entry.
- `PilotCatalog.tsx`: category tree, listing card, fixed listing prices, package totals, and photos. Uses `ImageCollage`, `ImageGalleryViewer` and `PriceDisplay`. No fabricated property records or fallback images; missing files have an explicit empty state.
- `PilotPlanner.tsx`: free-form follow-ups and guided review produce the same typed brief. Package generation is gated behind confirmation; fixed prices and budget totals are loaded from the API. City/category filtering on results does not replace Explore.
- `PilotRequests.tsx`: request form and inbox, status, participant chat, optional explicit fictional number sharing, offer confirmation, and the simulated success/failure controls and receipt. Offers send the current revision when supplied. Acceptance is not booking confirmation.
- `services/marketplacePilot.ts`: one loopback client for local catalogue, planner and booking features. It imports public API models from `../vellure-backend/local-pilot/models.ts` (relative to this app) and never requests an external endpoint. Session credentials stay in memory. The server performs all authoritative validation, pricing and mutations.
- `app/marketplace-pilot.tsx`: thin route wrapper.

## Run and verify
1. Start the backend at `127.0.0.1:4100`.
2. From this app directory, set PowerShell variables $env:EXPO_OFFLINE to 1 and $env:EXPO_NO_TELEMETRY to 1, then run `node node_modules/expo/bin/cli start --web --localhost --port 8081`. Open `http://localhost:8081/marketplace-pilot`.
3. Confirm a pending/rejected listing is absent. After admin approval, choose its category and refresh. Open its fixed price and gallery. Request the service, then use the vendor app to accept or decline. Check that an accepted request receives participant chat, an agreed offer, and simulated failure/success states. Verify that reloading Requests reads persisted states from the API. Use only fictional contact details, and never input payment credentials.
4. Run `node node_modules/typescript/bin/tsc --noEmit --incremental false`.
5. Web is the primary verified local target. A native device is not entitled to access a non-loopback API; to test a USB-connected Android device locally, use Android Debug Bridge port reversal for the local dev API, and independently verify React Native networking requirements for that dev build. Do not expose the pilot to the LAN to work around a device setup issue.

Update this module-level document when entry points, screens, contracts or shared components change. Reuse existing controls before adding new ones. Record merged changes under the related backend module docs; do not create a Markdown file per component.

## Wedding itinerary

- WeddingJourney is the common editor for Explore and the AI planner. A dated, reorderable wedding begins with Mehndi, Ladies' Sangeet and Wedding, with Engagement and Reception optional. Reordering is independent of dates; neither implies vendor availability.
- Explore filters approved listings by API-provided functionIds. Request creation submits the chosen function and one shared weddingId across the current itinerary. The inbox groups bookings by their backend weddingId and labels the function. Untagged old requests continue to work.
- The editor is a local draft in this app session. The backend persists individual requests and wedding associations, not the unsubmitted itinerary. Payment is still simulated.

## Expanded customer workspace
The customer pilot has four tabs: Home, AI, Vendors, and Profile. Home offers filtered catalogue discovery and shortcuts into real request records; Coming Soon appears after active content. Vendors uses the approved catalogue, image-led service cards and related listings. The same listing detail drives price, gallery, saved state and service requests. Settings and saved services use the local browser, and are not a cloud account.

Profile includes a private local Event tools workspace: checklist completion, guest RSVP tracking, a sorted schedule and an editable invitation preview. It never contacts guests. It uses browser storage, with an in-session fallback; it does not sync across devices. For tests, use fictional guest names only. Request status, booking, vendor chat and simulated receipts still come from the shared local API.

The AI Planner gathers and reviews preferences before matching, and uses the approved catalogue and vendor-set prices. Wording corrections, scoped changes and facts already collected do not authorize a booking. The dedicated review form permits manual edit before a new search. All payments remain simulated.

From the Vellure root use node to run the smoke scripts in vellure-backend/local-pilot: browser-customer-expanded.cjs for the four-tab experience, and browser-event-tools.cjs for local event tools including a browser reload. To load additional local catalogue records, run node vellure-backend/local-pilot/event-category-fixture.ts while the test API is running.

Verification: strict customer and backend TypeScript, 19 backend regressions, 15 live planner cases, and local-AI discovery with priced packages for all three extra categories. Chrome verified the four tabs, AI review/cancel/save/results, vendor filters/images at 360 and 1024 px, event tools persistence, and the full vendor approval/request/chat/simulated checkout regression. Native devices and deployment were not tested.
