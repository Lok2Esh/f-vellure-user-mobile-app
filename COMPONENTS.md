# Customer mobile app
## Main screens
- app/(tabs)/index.tsx: Approved Atelier editorial home: photo-led hero, four celebration cards, selected-city control, compact planning tools, and actual invitation/vendor routes. Returning customers keep their active event and countdown first. Planning CTAs open the real budget tab; no pilot routing.
- app/(tabs)/budget.tsx: Plan with AI; start with a short message or use Customize. The customer keeps the structured event brief in memory while answering the next missing detail. The form accepts Indian date and amount formatting without a legacy city lookup. Do not auto-ask the backend when a Home shortcut pre-fills the composer. Use components/budget/BudgetAllocationMatrix.tsx for the informational radial breakdown. Narrow slices use outside labels; every row also shows both INR and its share of the estimated total.
- app/(tabs)/vendors.tsx: search, filters, categories and listing navigation. Vendors belongs in the bottom tab. The loopback Expo web dev preview on port 8081 deliberately reads approved services from the local API on port 4100; non-preview builds keep the legacy data path. Keep real portfolio photos, pricing, and gallery controls.
- app/(tabs)/plans.tsx and profile.tsx: saved event state, planning actions, and settings. Preserve existing navigation and data.
- app/_layout.tsx: font loading, providers, and root navigation. app/marketplace-pilot.tsx is a separate dev/test route, not the customer home.

## Reusable pieces
- components/home/HomeDiscovery.tsx: bundled Atelier editorial photos, reusable shared planning buttons, occasion presets, real all-celebration picker, and spotlight banner. Occasion links supply an editable draft to the planner. Publish promotions only if a verified public offer source exists; private booking quotes are not public banners.
- components/ui/VellureControls.tsx: buttons, fields, switches and checkboxes; don't build new raw controls per screen.
- components/ui/LuxuryLayout.tsx and FloralCanvas.tsx: shared screen structure, headings and decorative art. Atelier uses the opt-in plain background; other screens retain existing decoration. Decoration must not intercept touch or accessibility.
- components/budget/VenueChoices.tsx: shared venue control for chat and manual entry. Chat sends a structured answer and preserves the existing brief; do not send a button label back through the language parser.
- components/budget/QuickValidationSheet.tsx: reuses shared input fields and allowed planner services for manual editing.
- components/vendor and components/marketplace: vendor cards, listing galleries and pilot-specific data flow. LocalVendorDetail reuses the existing listing and typed request form on /vendor/[id]?source=local; that query alone does not enable local mode. Don't rebind another surface's sessions by accident.
- services/customerPlanner.ts adapts the customer Plan UI to the local pilot API on 4100. The backend returns the grounded catalogue; the budget chart is a separate planning estimate. Do not restore fallback vendor tiers or silently treat estimates as live prices. The standalone Vendors tab and vendor-detail routes still use their original API.
- global.css, design-system/generate-colors.mjs, constants/theme.ts: canonical colors, generator, and semantic application roles. Regenerate before committing token edits.

## Acceptance
Launch fresh at /. Open Plan with AI, type an event, open Customize, then see the radial breakdown. Check the Vendors tab, Saved, More, errors, focus, keyboard, text scaling and phone-width layouts. Browser validation is development QA, not native-device sign-off.

Run node design-system/generate-colors.mjs after a palette edit. Before committing, run node design-system/generate-colors.mjs --check and node design-system/check-colors.mjs. The latter flags standalone hex and RGB(A) strings in customer TypeScript. The compatibility token block preserves old shades during the visual migration; use semantic --color-* roles for new UI. It does not inspect arbitrary embedded CSS/SVG strings, images, or vendor/admin projects.

Regression scripts in ../vellure-backend/local-pilot:
- browser-home-discovery.cjs: check Home photography, occasion presets, the main AI entry, and no horizontal overflow from mobile to desktop widths.
- browser-main-customer.cjs: checks real Home and Plan at phone and desktop widths, local catalogue, manual entry, Hinglish follow-ups, radial labels, edit and reset.
- browser-main-customer-venue.cjs: reproduces the 200-guest, 1.5-lakh wedding; verifies ambiguous and ordinary typed replies, structured venue selection, retained details and budget generation.
- browser-main-customer-vendors-profile.cjs: use a browser-local fixture to test directory retry, applied and canceled price filters, honest comparison, and profile edit validation and persistence.
- browser-main-vendors-live.cjs: reads approved local API records, checks the actual vendor details and intercepts request submission to avoid database writes.
- browser-main-vendor-gallery.cjs: navigate the real Vendors UI with an isolated response fixture. Use the live catalogue test to verify the local database connection separately.
- browser-customer-crash-sweep.cjs: open 17 normal customer routes and check for page errors. This is an entry smoke pass, not interaction coverage on every route.
- run npm run test:planner for the planner and invitation unit tests.






### Bookings and simulated receipts
- app/bookings.tsx reads the shared local customer request records. Confirmed, Requests and Payments are distinct views; no seeded booking totals or hardcoded receipts belong here.
- Render the agreed price where accepted, and show a simulated receipt only when the API has a payment record. No live checkout is available in this preview.
- Old booking-detail and payment-detail links go to the live history instead of showing sample records. Use the isolated browser-flow test to verify the customer history alongside the vendor/admin booking flow.


### Atelier home design
- Home-specific palette is defined in global.css and generated into native tokens. Six original photo-style assets are bundled under assets/images/atelier; no external image URLs. Navigation, real plan data, preferences, and planner API remain unchanged.
