# Services Reference (`services/`)

Complete documentation of API clients, stores, AI parsers, budget planners, and invitation generators in `services/`.

## Dual Data Path Architecture

This app has two distinct backend paths:
1. **Legacy/Workspace API (`services/api.ts`)**: Targets `http://<expo-host>:3000/api` for user preferences, public vendor directory, vendor packs, and categories, plus browser `window.localStorage` stores for Event Plans, Plan Services, Vendor Quotes, Inquiries, Saved IDs, Profile, Notifications, and Saved Locations.
2. **Local Pilot Loopback API (`services/marketplacePilot.ts`)**: Targets `http://localhost:4100/api` (or `http://127.0.0.1:4100/api`), importing canonical types from `../vellure-backend/local-pilot/models.ts`. Used by:
   - `app/marketplace-pilot.tsx` (`CustomerMarketplace`)
   - `services/customerPlanner.ts` (`app/(tabs)/budget.tsx` Plan with AI)
   - `services/vendorCatalogue.ts` (`app/(tabs)/vendors.tsx` when `localVendorCatalogueEnabled()` is true: `__DEV__ && Platform.OS === 'web' && http: && port === '8081' && localhost/127.0.0.1`)
   - `app/bookings.tsx` (reads shared local customer requests/payments)

---

## 1. `services/marketplacePilot.ts`

Loopback HTTP client for the local pilot server on port `4100`.

- **Types Imported** (from `../../vellure-backend/local-pilot/models`):
  `Category`, `ChatMessage`, `Listing`, `PlannerInput`, `PlannerResult`, `RequestDraft`, `ServiceRequest`, `Session`
- **Constants**:
  - `localHost`: `'localhost'` if `window.location.hostname === 'localhost'`, else `'127.0.0.1'`
  - `LOOPBACK`: `'http://' + localHost + ':4100'`
  - `PILOT_API`: `LOOPBACK + '/api'`
- **Functions**:
  - `pilotPhoto(path: string): string`: Validates `/^\/api\/photos\/[A-Za-z0-9_.-]+$/` and returns `LOOPBACK + path`, or `''`.
  - `errorText(error: unknown): string`: Extracts `error.message` or returns `'Something went wrong. Try again.'`.
  - `call<T>(path, token, body?)` (internal): Fetches `PILOT_API + path` with `redirect: 'error'`, Bearer token if provided, 120s timeout for `/planner` or 15s for other routes, and unwraps `{ data: T }`.
- **Exported Client `customerPilot`**:
  - `session()` -> `POST /api/session` `{ role: 'customer' }` -> `Session`
  - `categories()` -> `GET /api/categories` -> `Category[]`
  - `listings(categoryId?)` -> `GET /api/listings` (optional `?categoryId=...`) -> `Listing[]`
  - `plan(token, data: PlannerInput)` -> `POST /api/planner` -> `PlannerResult`
  - `requests(token)` -> `GET /api/requests` -> `ServiceRequest[]`
  - `request(token, data: RequestDraft)` -> `POST /api/requests` -> `ServiceRequest`
  - `chat(token, id)` -> `GET /api/requests/:id/chat` -> `ChatMessage[]`
  - `send(token, id, message)` -> `POST /api/requests/:id/chat` `{ text: message }` -> `ChatMessage`
  - `acceptOffer(token, id, revision?)` -> `POST /api/requests/:id/offer/accept` `{ revision? }` -> `ServiceRequest`
  - `payment(token, id, outcome: 'success' | 'failure')` -> `POST /api/requests/:id/payment` `{ outcome }` -> `ServiceRequest`

---

## 2. `services/customerPlanner.ts`

Adapts the customer `Plan with AI` flow (`app/(tabs)/budget.tsx`) to `customerPilot.plan()` on port `4100` combined with the local pricing estimate chart from `localBudgetPlanner.ts`.

- **Re-exported Type**: `PlannerBrief` (from `../../vellure-backend/local-pilot/models`)
- **Exported Types**:
  - `CustomerPlannerInput`: `BudgetPlannerInput & { previousBrief?: PlannerBrief; initialBrief?: PlannerBrief; useMessage?: boolean; venueStatus?: PlannerBrief['venue']; venueAnswer?: NonNullable<PlannerBrief['venue']> }`
  - `CustomerPlannerResult`: `Omit<ReturnType<typeof createLocalBudgetPlan>, 'provider'> & { brief: PlannerBrief; catalogue: PlannerResult; provider: 'ollama' | 'local-planner' }`
- **Exported Class**:
  - `PlannerRequestError extends Error`: `(message: string, public questions: string[] = [], public brief?: PlannerBrief, public missing: string[] = [])`
- **Exported Functions**:
  - `plannerCategoryId(eventType?: string): string | undefined`: Maps free-text event type to pilot category IDs: `'ramayan-path'`, `'havan'`, `'birthday'`, `'anniversary'`, `'baby-shower'`, `'corporate'`, `'wedding'`.
  - `generateBudgetMatch(input: CustomerPlannerInput): Promise<CustomerPlannerResult>`:
    - Merges `initialBrief` and `previousBrief`.
    - When `manual` (`useMessage === false || confirmedDetails === true`), builds `brief` with `budgetPaise: Math.round(input.totalBudget * 100)`, `venue: input.venueStatus ?? (input.services?.includes('venue') ? 'needed' : brief.venue ?? 'not-applicable')`, etc.
    - Applies `input.venueAnswer` directly to `brief.venue` without re-parsing text.
    - Calls `customerPilot.session()` then `customerPilot.plan(session.token, { message, brief, confirm: true })`.
    - If `catalogue.missing.length || catalogue.question`, throws `PlannerRequestError`.
    - Maps pilot service keys (`music -> live_music`, `mehndi -> mehendi`) and calls `createLocalBudgetPlan(...)` for the informational chart.
    - Sets `provider` to `'ollama'` if `catalogue.source === 'local-ai'`, else `'local-planner'`.

---

## 3. `services/localBudgetPlanner.ts`

Pure client-side Indian event budget allocation estimator (`vellure-india-pricing-v3`).

- **Exported Type**:
  - `BudgetPlannerInput`: `{ totalBudget: number; guestCount: number; city: string; vibe: string; eventType?: string; date?: string; description?: string; services?: string[]; confirmedDetails?: boolean }`
- **Internal Constants**:
  - `RULES`: Per-service `{ base, perGuest, lowFactor, highFactor, color, basis }` for all 19 `PLANNER_SERVICES` keys.
  - `CITY_MULTIPLIERS`: `mumbai: 1.28`, `goa: 1.22`, `delhi`/`delhi ncr`/`gurugram`/`udaipur`: `1.2`, `bengaluru`/`bangalore`: `1.16`, `jaipur`: `1.1`, `hyderabad`/`pune`: `1.08`, `chandigarh`: `1.06`, `ahmedabad`: `1.02`, `ludhiana`: `0.95`, `patiala`: `0.92` (default `1`).
- **Exported Function**:
  - `createLocalBudgetPlan(input: BudgetPlannerInput)`:
    - Computes `cityFactor`, `celebrationFactor` (`1.16` for wedding/reception/destination, `1.05` for engagement/sangeet/mehendi, `0.94` otherwise; `* 1.18` for royal/luxury/grand/heritage/palace; `* 0.88` for minimal/intimate/simple).
    - Reserves `8%` (`Math.round(totalBudget * 0.08)`) as `'Contingency'` (`pricing_buffer`) when services are selected (`100%` if empty).
    - Scales benchmark items by `fitFactor = spendableBudget / benchmarkTotal`, adjusts rounding remainder onto `categories[0]`.
    - Returns `{ totalBudget, categories, lineItems, matchedVendors: {}, aiGenerated: false, provider: 'local-planner', model: 'vellure-india-pricing-v3', aiStatus: 'budget-estimate', feasibility: 'fits' | 'needs-quotes', interpretation: { services }, clarificationQuestions: [], gaps, assumptions, sources, reasoning }`.

---

## 4. `services/vendorCatalogue.ts`

Conditional adapter connecting `app/(tabs)/vendors.tsx` and `app/vendor/[id].tsx` to the local pilot API in web dev preview.

- **Functions**:
  - `localVendorCatalogueEnabled(): boolean`: Returns `true` only when `__DEV__ && Platform.OS === 'web' && window.location.protocol === 'http:' && window.location.port === '8081' && ['localhost', '127.0.0.1'].includes(window.location.hostname)`.
  - `vendorServiceKey(listing: Listing): string`: Maps `mehndi -> 'mehendi'`, `music -> 'live_music'`, or returns `listing.serviceType`, or `'ceremony'` for `havan`/`ramayan-path`, else `'other'`.
  - `readApprovedVendorServices()`: Fetches `customerPilot.listings()` and filters `listing.status === 'approved'`.
  - `toVendorCard(listing: Listing)`: Converts `Listing` (`pricePaise`) to UI card shape (`basePrice: listing.pricePaise / 100`, `priceType: 'FIXED'`, `portfolio: listing.photos.map(pilotPhoto)...`, `catalogueSource: 'local'`, `eventCategoryId`, `eventFunctionIds`).
  - `loadLocalVendorCatalogue()`: Groups approved cards by `card.category` and returns `{ data, cities }`.

---

## 5. `services/aiParser.ts`

Deterministic natural-language / Hinglish brief parser (`parseNaturalLanguagePrompt`).

- **Exported Interface**:
  - `ParsedEventPlan`: `{ eventType: string; city: string; guestCount: number; totalBudget: number; theme: string; requiredServices: string[]; assumptions: string[]; missingInfo: string[]; confidence: number; eventDate?: string; selectedServiceKeys?: string[]; confirmedDetails?: boolean; rawPrompt: string }`
- **Internal Dictionaries**:
  - `INDIAN_CITIES_LIST` (23 Indian cities: Patiala, Chandigarh, Ludhiana, Amritsar, Jalandhar, Delhi NCR, Delhi, Gurugram, Noida, Jaipur, Udaipur, Mumbai, Pune, Bengaluru, Hyderabad, Kolkata, Ahmedabad, Lucknow, Dehradun, Shimla, Goa, Indore, Bhopal)
  - `EVENT_TYPE_KEYWORDS` (10 celebration categories including Hinglish keywords: `shadi`, `shaadi`, `anand karaj`, `vivaah`, `nikah`, `roka`, `sagai`, `walima`, `pooja`, `paath`, `godh bharai`, `naamkaran`, `griha pravesh`)
  - `SERVICE_KEYWORDS` (17 service category keyword sets)
- **Exported Function**:
  - `parseNaturalLanguagePrompt(prompt: string, defaultCity = 'Patiala'): ParsedEventPlan`
    - Parses event type, city, guest count (`<= 5000`), INR budget (`crore`/`cr` = `10,000,000`, `lakh`/`lac`/`l` = `100,000`, `k`/`thousand` = `1,000`), vibe/theme, required services (falling back to `getDefaultServicesForCelebration`), ISO date (`YYYY-MM-DD`), and missing-info hints.

---

## 6. `services/api.ts`

Main legacy HTTP client + `window.localStorage` workspace persistence.

- **Network Config**: `BASE_URL = http://${host}:3000/api` (derived from `Constants.expoConfig?.hostUri` or `'localhost'`), `TIMEOUT_MS = 30000`.
- **Re-exports**: `generateBudgetMatch`, `PlannerRequestError`, `plannerCategoryId`, `PlannerBrief`, `CustomerPlannerResult` from `./customerPlanner`.
- **Exported Types**:
  - `CustomerProfile`, `CustomerPreferences`, `NotificationPreferences`, `SavedLocationItem`
  - `EventPlanStatus` (14 states: `'DRAFT' | 'DETAILS_INCOMPLETE' | 'PLANNING' | 'VENDORS_SHORTLISTED' | 'ENQUIRIES_PENDING' | 'ENQUIRIES_SENT' | 'QUOTES_RECEIVED' | 'REVIEWING_QUOTES' | 'READY_TO_BOOK' | 'BOOKING_REQUESTED' | 'CONFIRMED_WITHOUT_PAYMENT' | 'COMPLETED' | 'CANCELLED' | 'ARCHIVED'`)
  - `EventPlan`, `PlanServiceRequirement`, `PlanServiceStatus`, `PlanService`, `QuoteStatus`, `QuoteLineItem`, `VendorQuote`, `AttentionItem`, `PlanningTask`, `EventInquiry`, `ActiveEventPlan`, `PublicCategory`
- **LocalStorage Keys**:
  - `vellure_event_plans_store`, `vellure_plan_services_store`, `vellure_vendor_quotes_store`, `vellure_event_inquiries`, `vellure_saved_vendors`, `vellure_saved_packages`, `vellure_compared_vendors`, `vellure_customer_profile`, `vellure_notification_preferences`, `vellure_saved_locations`.
- **Exported Functions**:
  - **Status & Metrics**: `formatPlanStatus(status)`, `calculatePlanMetrics(plan, services, quotes)`
  - **Plans CRUD**: `fetchCustomerPlans()`, `fetchPlanById(planId)`, `saveEventPlan(plan)`, `createNewPlan(params)`, `duplicateEventPlan(planId)`, `archiveEventPlan(planId)`, `restoreEventPlan(planId)`, `cancelEventPlan(planId)`, `deleteDraftPlan(planId)`
  - **Plan Services & Shortlists**: `fetchPlanServices(planId)`, `addPlanService(planId, service)`, `removePlanService(planId, serviceId)`, `shortlistVendorForService(planId, serviceId, vendorId)`, `setPreferredVendor(planId, serviceId, vendorId)`
  - **Quotes**: `fetchPlanQuotes(planId)`, `selectPreferredQuote(planId, quoteId)`
  - **Attention & Checklist**: `fetchAttentionItems()`, `fetchPlanChecklist(planId)`
  - **Profile, Notifications, Locations**: `fetchCustomerProfile()` (also probes `GET /users/me/preferences`), `saveCustomerProfile(updated)`, `fetchNotificationPreferences()`, `saveNotificationPreferences(prefs)`, `fetchSavedLocations()`, `addSavedLocation(loc)`, `removeSavedLocation(id)`, `fetchActiveEventPlan()`
  - **Backend HTTP APIs**:
    - `fetchUserPreferences()` (`GET /users/me/preferences`)
    - `saveUserPreferences(payload)` (`POST /users/me/preferences`)
    - `fetchBudgetDashboardData()` (`GET /budget/dashboard`)
    - `fetchPublicCategories(type?)` (`GET /categories/public`)
    - `fetchEventServicesMap()` (`GET /categories/event-services-map`)
    - `fetchCitiesData()` (`GET /budget/cities`)
    - `fetchVendorPacks(budget)` (`GET /budget/vendor-packs?budget=...`)
    - `fetchVendorsData(city?)` (`GET /vendors/public?limit=100`, groups into 24 normalized category keys)
    - `fetchPublicVendorById(vendorId)` (`GET /vendors/public/:id`, falls back to searching `fetchVendorsData()` on 404)
  - **Inquiries & Bookmarks**: `fetchEventInquiries()`, `createEventInquiry(inquiryData)`, `fetchSavedVendorIds()`, `toggleSaveVendorId(vendorId)`, `fetchComparedVendorIds()`, `saveComparedVendorIds(vendorIds)` (max 4), `fetchSavedPackageIds()`, `toggleSavePackageId(packageId)`

---

## 7. `services/customPackageStore.ts`

Reactive in-memory + `localStorage` store for multi-vendor bespoke packages (`vellure_custom_packages_v2`, `vellure_active_package_id_v2`).

- **Types**: `CustomPackageVendorItem`, `PackageStatus` (`'DRAFT' | 'READY' | 'INQUIRED' | 'CONFIRMED'`), `CustomPackage`
- **Constants**:
  - `DEFAULT_CATEGORY_BUDGET_SPLIT`: `{ VENUE: 0.25, CATERING: 0.35, PHOTOGRAPHY: 0.12, DECOR: 0.15, MAKEUP: 0.05, ENTERTAINMENT: 0.04, PRIEST: 0.02, PLANNING: 0.03 }`
- **Pricing & Calculation**:
  - `getCategoryBudget(pkg, categoryKey?)`: Uses custom split or `DEFAULT_CATEGORY_BUDGET_SPLIT` (fallback `0.15` / `0.2`).
  - `calculateVendorPrice(vendor, guestCount = 300, eventDays = 1)`: Multiplies by `guestCount` for `PER_PLATE`/`PER_GUEST`, by `eventDays` for `PER_DAY`, else `basePrice || 50000`.
  - `recalculatePackage(pkg)`: Computes `subtotal`, `estimatedTax` (`18%` GST), `totalPrice`, and upgrades status `DRAFT <-> READY` (`>= 2` vendors) unless `INQUIRED`/`CONFIRMED`.
- **Store API**:
  - Getters: `getAllCustomPackages()`, `getActivePackageId()`, `getCustomPackage()`, `getPackageById(packageId)`
  - Package CRUD: `setActivePackage(packageId)`, `createNewCustomPackage(specs?)`, `duplicateCustomPackage(packageId)`, `savePackageAsDraft(packageId)`, `deleteCustomPackage(packageId)`, `updateCustomPackageSettings(settings)`, `updateCategoryBudget(categoryKey, budget, packageId?)`
  - Vendor Items: `isVendorInCustomPackage(vendorId, packageId?)`, `addVendorToCustomPackage(vendor, packageId?)`, `removeVendorFromCustomPackage(vendorId, packageId?)`, `toggleVendorInCustomPackage(vendor, packageId?)`, `clearCustomPackage(packageId?)`
  - Broadcast: `sendAvailabilityBroadcastToAllVendors(packageId, inquiry)` (creates inquiries via `createEventInquiry` and sets `status = 'INQUIRED'`)
  - Subscriptions: `subscribeCustomPackage(listener)`, `subscribeAllCustomPackages(listener)`

---

## 8. `services/locationStore.ts`

Reactive selected-city store (`vellure_selected_location_v2`), synced to `saveUserPreferences({ city })`.

- **Types**: `SelectedLocation` (`{ city, state?, locality?, tier?, isAutoDetected? }`)
- **Constants**: `POPULAR_CITIES: CityEntry[]` (21 Indian cities with states; default location is `{ city: 'Patiala', state: 'Punjab', tier: 'Tier 2' }`).
- **Functions**:
  - `getSelectedLocation()`: Returns snapshot copy.
  - `getSelectedCity()`: Returns `currentLocation.city`.
  - `setSelectedLocation(target, fallbackState?)`: Normalizes city/state, computes `'Tier 1'` (`delhi`, `mumbai`, `chandigarh`) vs `'Tier 2'`, notifies subscribers, saves to `localStorage`, and syncs to backend.
  - `subscribeSelectedLocation(callback)`: Subscribes and invokes immediately; returns unsubscribe function.
  - `isVendorInCity(vendor, targetCity?)`: Matches exact city, locality substring, `vendor.serviceCities`, or regional Punjab territory (`patiala`, `chandigarh`, `ludhiana`, `amritsar` when `serviceRadiusKm >= 150` or regional hub).

---

## 9. `services/celebrationStudioStore.ts`

Persistence store for `app/celebration-studio.tsx` (`vellure_celebration_studio_v1`).

- **Types**: `CelebrationStudioVariant` (`'concierge' | 'stories' | 'compare' | 'builder' | 'journey'`), `CelebrationStudioState`
- **Constants**: `defaultCelebrationStudioState` (`variant: 'concierge'`, `packageId: 'signature'`, `compareId: 'essential'`, `city: 'Patiala'`, `guests: 150`, `budget: 400000`, `date: '2027-02-14'`, `selectedServices: [true, true, true, true]`, `milestone: 1`)
- **Functions**:
  - `loadCelebrationStudioState()`: Reads and sanitizes state from `localStorage`/memory.
  - `saveCelebrationStudioState(state)`: Sanitizes bounds (`guests` 10–5000, `budget` 50k–1Cr, `date` YYYY-MM-DD, `milestone` 0–3) and persists.

---

## 10. `services/invitationGenerator.ts`

20-agent local RAG invitation engine + backend connector for `http://<host>:3000/api/v1/invitations/*`.

- **Exported Types**:
  `InvitationEventType` (10 types: Wedding, Engagement, Mehendi, Sangeet, Haldi, Reception, Birthday, Anniversary, Housewarming, Corporate Gala), `InvitationTone` (6 tones), `InvitationLayout` (5 layouts: `'royal-arch' | 'botanical-frame' | 'modern-orbit' | 'festive-garland' | 'regal-monogram'`), `InvitationMotif` (8 motifs), `TextSafeZone` (for `340x510` canvas: `top: 72, bottom: 440, left: 28, right: 312, maxTextWidth: 260`), `DecorationPlacement`, `AgentTrace`, `InvitationPalette` (4 palettes: Imperial Plum & Champagne Gold, Royal Rose & Burgundy, Ivory Cream & Sandalwood, Midnight Amethyst & Antique Gold), `InvitationDraft`, `InvitationRequest`.
- **Exported Functions**:
  - `generateInvitation(request: InvitationRequest): InvitationDraft`: Runs the 20-agent local pipeline with 0-overlap verification.
  - `setBackendBaseUrl(url: string | null)` & `getBackendBaseUrl()`: Resolves custom URL, `EXPO_PUBLIC_API_URL`, browser hostname `:3000/api/v1`, or Expo `hostUri`.
  - `mapBackendCandidateToDraft(backendData, request)`: Maps live backend response to `InvitationDraft`.
  - `generateInvitationFromBackend(request, onProgress?)`: `POST /invitations/generate` (6s timeout) with graceful fallback to `generateInvitation()`.
  - `partialRegenerateFromBackend(invitationId, action, currentDraft, request, onProgress?)`: `POST /invitations/partial-regenerate` (5s timeout) supporting 10 partial actions (`change_wording_only`, `change_border_only`, `change_decorations_only`, `make_more_traditional`, `make_more_modern`, `make_more_premium`, `reduce_decorations`, `add_lotus_elements`, `change_typography`, `change_colors`) with local fallback.

## Backend catalogue
catalogue.ts is the shared typed customer API reader. fetchCatalogue(resource) validates the data-array response for cities/celebrations/services/styles; useCatalogue(resource, visible) starts a fresh cancellable read on each opening and exposes loading/empty/error/retry. catalogueImage permits only backend photo paths. Admin API and persistence live in backend catalog module; no customer writes to catalogue. API unavailable means retry, not frontend constants.

For styles, fetchCatalogue/useCatalogue accept a selected celebration categoryId, encoded as the API query. Returned styles include categoryIds and must be filtered server-side. Unfiltered calls are reserved for catalogue review.
