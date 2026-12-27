# Local Marketplace Pilot Components (`components/marketplace/`)

Complete reference for all 10 TypeScript files (plus `vendor-directory-smoke.cjs`) in `components/marketplace/`.
Used by `app/marketplace-pilot.tsx` (the `/marketplace-pilot` local dev workspace) and partially reused by `components/vendor/LocalVendorDetail.tsx` (`ListingDetail`, `RequestForm`, `startWedding`).

> **Architecture**: Connects exclusively to `customerPilot` (`services/marketplacePilot.ts`) on `http://localhost:4100/api`. All payments are simulated (`paymentMode: 'simulated'`); customer session tokens and wedding itineraries stay in memory; local preferences/saved IDs/event tools use `window.localStorage`.

---

## 1. `CustomerMarketplace.tsx`
Root shell and router-free tab/page state machine for `/marketplace-pilot`.
- **Main Tabs** (`MainTab`): `'explore' | 'planner' | 'vendors' | 'profile'` (Home, AI, Vendors, Profile; bottom bar on `<850px`, masthead nav on `>=850px`)
- **Sub-pages** (`Page`): `MainTab | 'listing' | 'inbox' | 'request' | 'saved' | 'event-tools'`
- **LocalStorage Keys**:
  - `vellure-local-marketplace-preferences` (`MarketplacePreferences`: `{ name, city, motion }`)
  - `vellure-local-marketplace-saved-listings` (`string[]`)
- **Behavior**:
  - Initializes catalog (`categories`, `listings`) and customer session token on mount; refreshes catalog on `useFocusEffect` when on `explore`/`vendors`/`saved`.
  - Polls `customerPilot.requests(token)` every `2000ms` while viewing `inbox` or `request`.
  - Maintains shared `WeddingItinerary` (`startWedding()`) and `PlannerBrief` across Explore, AI Planner, and Request creation.

## 2. `MarketplaceHome.tsx`
Exports two components plus preference defaults:
- `RequestView`: `'all' | 'messages' | 'bookings' | 'payments' | 'updates'`
- `MarketplacePreferences`: `{ name: string; city: string; motion: boolean }`
- `initialPreferences`: `{ name: '', city: '', motion: true }`
- `MarketplaceHome({ categories, listings, group, homeCity, onCategory, onBack, onPlan, onCreate, onRequests, onOpen })`:
  - Editorial hero (`Plan with AI`, `Choose details myself`), 3 lead occasions (`wedding`, `birthday`, `religious`) with bundled local images (`assets/images/celebrations/*.jpg`) and live approved service counts, secondary occasions list, 4 activity shortcuts (`Requests`, `Messages`, `Bookings`, `Payments`), searchable/city-filterable `Featured services` (up to 3 `ListingCard`s), and plain-text `Coming Soon` section at the bottom.
- `MarketplaceProfile({ value, onSave, onRequests, onSaved, onEvent })`:
  - Local preferences (`name`, `city`, `motion` switch) + activity links (`Requests`, `Open event tools`, `Saved services`).

## 3. `VendorDirectory.tsx`
Exports two components:
- `VendorDirectory({ categories, listings, onOpen, onRefresh, busy })`:
  - Displays approved listings (`status === 'approved'`) sorted by `vendorName` then `title` (`en-IN` locale).
  - Search box (`Search vendors, services or cities`) + inline single-choice facet popovers (`Category`, `City`, `Service`) using `VellureChoiceList` with dynamic counts from the other active filters.
  - Responsive 1 / 2 / 3-column grid (`<590px` / `>=590px` / `>=900px`).
- `RelatedVendorListings({ listing, listings, onOpen })`:
  - Scores up to 3 related approved services by matching `categoryId` (+2), `serviceType` (+4), and `city`.

## 4. `PilotCatalog.tsx`
- `CategoryTree({ categories, group, onGroup, onChoose })`: Recursive category tree navigator.
- `ListingCard({ listing, onOpen, category? })`: Listing card with `ListingCarousel`, city/category, title, vendorName, description, fixed INR price (`money(listing.pricePaise)`), and `"View service"`.
- `PackageCard({ match, onOpen })`: Displays matched `PackageMatch` total/remaining INR, per-function coverage lines, and clickable `Listing` rows.
- `ListingDetail({ listing })`: Full listing view using `ImageCollage` (`height={240}`), `PriceDisplay` (`priceType="FIXED"`), and `ImageGalleryViewer`.

## 5. `ListingCarousel.tsx`
- `ListingCarousel({ photos: string[]; title: string })`:
  - Responsive `174–280px` (`0.60 * width`) paging `ScrollView` with `Previous`/`Next` arrow buttons (`44x44`), `1 / N` live counter, and resize-preserving page index.

## 6. `PilotPlanner.tsx`
- `Planner({ categories, token, busy, run, onOpen, onBrief, wedding, onWedding, onNavigate, onScrollToEnd, guidedEntry = 0 })`:
  - **Modes**: `'choose'` (conversational vs guided entry), `'chat'` (multi-turn `customerPilot.plan({ brief, message })`), `'guided'` (dropdowns, `DateField`, numeric guests/INR budget, `VenueChoices`, service chips, comma-separated extras, and `WeddingJourney` when `categoryId === 'wedding'`).
  - **Views**: `'compose'` -> `'review'` (`confirm: false`) -> `'results'` (`confirm: true`, gated behind explicit user review; editing cancels back to review cleanly).

## 7. `PilotRequests.tsx`
- `RequestForm({ listing, token, busy, run, onRequested, brief, wedding?, initialFunction? })`:
  - Selects `WeddingFunctionId` when `listing.functionIds?.length` is present, validates `YYYY-MM-DD` date (`CalendarModal` + manual ISO input), guest count, and optional note; submits `customerPilot.request(token, { listingId, eventDate, guests, note, weddingId?, functionId? })`.
- `RequestsInbox({ requests, onOpen })`:
  - Groups requests by `weddingId` (`WEDDING ITINERARY N`), displays event date, `functionNames[functionId]`, and localized status tag (`pending`, `accepted`, `declined`, `booked`).
- `RequestWorkspace({ request, token, busy, run, onUpdate })`:
  - Polls participant chat every `2200ms` when `status === 'accepted' || status === 'booked'`.
  - Allows optional fictional test phone number sharing (`/^\+?[0-9][0-9 -]{6,16}[0-9]$/`).
  - Renders vendor offer acceptance (`customerPilot.acceptOffer(token, id, revision)`), simulated payment failure/success buttons (`customerPilot.payment(token, id, 'failure' | 'success')`), and `"Test receipt"` when `status === 'booked' && payment?.status === 'paid'`.

## 8. `WeddingJourney.tsx`
- `functionNames`: `{ mehndi: 'Mehndi', 'ladies-sangeet': "Ladies' Sangeet", wedding: 'Wedding', reception: 'Reception', engagement: 'Engagement' }`
- `WeddingStep`: `{ id: WeddingFunctionId; date: string; serviceText?: string }`
- `WeddingItinerary`: `{ id: string; steps: WeddingStep[] }`
- `validEventDate(value: string): boolean`: Strict `YYYY-MM-DD` UTC calendar check.
- `startWedding(ids = ['mehndi', 'ladies-sangeet', 'wedding'])`: Creates UUID-backed `WeddingItinerary`.
- `WeddingJourney({ value, onChange, onBrowse?, editServices? })`: Reorderable (`ArrowUp`/`ArrowDown`), removable (except `'wedding'`), date-editable (`CalendarModal` + ISO input) itinerary editor; optional functions `'reception'` and `'engagement'` can be added.

## 9. `EventWorkspace.tsx`
- `EventWorkspace({ city: string })`:
  - Local browser-persisted (`vellure-local-event-tools-v1`, memory fallback) workspace with 4 tabs: `Checklist` (toggle/add/remove tasks), `Guests` (attending toggle/add/remove, fictional names note), `Timeline` (24h `HH:MM` sorted items), and `Invitation` (title + message draft preview).

## 10. `PilotControls.tsx`
Shared pilot UI helpers:
- `money(paise: number): string`: Formats `paise / 100` in `en-IN` INR (0 or 2 decimals).
- `PilotButton({ label, onPress, disabled, variant = 'primary' })`
- `Note({ title, children, tone = 'neutral' | 'success' | 'error' })`
- `DateField({ label, value?, onChange })` (uses `VellureFieldTrigger` + `CalendarModal`)
- `PilotPhoto({ path?, label, size = 174 })` (uses `pilotPhoto(path)` with explicit `"Photo unavailable"` fallback)
- `PanelTitle({ title, subtitle? })`
- `CategoryRow({ label, selectable, action })`
- `PilotCard({ children })`
- `MotionPanel({ children })` (respects `AccessibilityInfo.isReduceMotionEnabled()`)
- `st`: Shared `StyleSheet` tokens.

## 11. `vendor-directory-smoke.cjs`
Playwright smoke script testing `/marketplace-pilot` (`Vendors` tab) at `390px` and `1440px` viewports: inline facets, 5-photo carousel swipe/wheel/keyboard navigation, search, clear filters, refresh, detail gallery, and back-navigation filter preservation.

**Shared selection controls:** PilotPlanner, MarketplaceHome, PilotControls, PilotRequests and WeddingJourney use VellureCityField/VellureDateField for structured city/date entry, sharing the Home city picker and calendar. No nested editable date input or duplicate calendar icon button.
