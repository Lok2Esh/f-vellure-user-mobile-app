# Functions, Hooks, Parsers, Formatters & Stores (`FUNCTIONS.md`)

Complete cross-module reference of utility functions, hooks, parsers, formatters, calculation algorithms, and stores across `services/`, `components/`, `constants/`, and `design-system/`.

---

## 1. Parsers, Calculators & Adapters (`services/`)

### 1.1 Natural-Language Parser ([`services/aiParser.ts`](./services/aiParser.ts))
- **`parseNaturalLanguagePrompt(prompt: string, defaultCity = 'Patiala'): ParsedEventPlan`**
  - Deterministic English + Hinglish event parser.
  - Detects celebration types (`EVENT_TYPE_KEYWORDS`: e.g. `shadi`, `shaadi`, `anand karaj`, `vivaah`, `nikah`, `roka`, `sagai`, `walima`, `pooja`, `paath`, `godh bharai`, `naamkaran`, `griha pravesh`).
  - Matches 23 `INDIAN_CITIES_LIST` cities.
  - Extracts guest count (`<= 5000`) and INR budget (`crore`/`cr` × `1e7`, `lakh`/`lac`/`l` × `1e5`, `k`/`thousand` × `1e3`).
  - Maps `SERVICE_KEYWORDS` (17 categories) and falls back to `getDefaultServicesForCelebration()`.
  - Parses ISO `YYYY-MM-DD` date, computes confidence score, and populates `assumptions` and `missingInfo`.

### 1.2 Indian Budget Calculator ([`services/localBudgetPlanner.ts`](./services/localBudgetPlanner.ts))
- **`createLocalBudgetPlan(input: BudgetPlannerInput)`** (model `'vellure-india-pricing-v3'`)
  - Resolves `cityFactor` (`CITY_MULTIPLIERS`: e.g. Mumbai `1.28`, Goa `1.22`, Delhi/Gurugram/Udaipur `1.2`, Bengaluru `1.16`, Jaipur `1.1`, Hyderabad/Pune `1.08`, Chandigarh `1.06`, Ahmedabad `1.02`, Ludhiana `0.95`, Patiala `0.92`, default `1`).
  - Applies `celebrationFactor` (`1.16` wedding/reception/destination, `1.05` engagement/sangeet/mehendi, `0.94` other) and vibe multipliers (`1.18` royal/luxury/grand/heritage/palace; `0.88` minimal/intimate/simple).
  - Reserves `8%` contingency (`'Contingency'` / `'pricing_buffer'`, or `100%` when no services selected).
  - Computes per-service `RULES` (`base + guestCount * perGuest * ...`), scales `fitFactor = spendableBudget / benchmarkTotal`, reconciles rounding remainder onto `categories[0]`, and reports `feasibility: 'fits' | 'needs-quotes'`.

### 1.3 Pilot Planner Adapter ([`services/customerPlanner.ts`](./services/customerPlanner.ts))
- **`plannerCategoryId(eventType?: string): string | undefined`**: Maps celebration text to `'ramayan-path' | 'havan' | 'birthday' | 'anniversary' | 'baby-shower' | 'corporate' | 'wedding'`.
- **`PlannerRequestError`**: Error carrying `questions: string[]`, `brief?: PlannerBrief`, `missing: string[]`.
- **`generateBudgetMatch(input: CustomerPlannerInput): Promise<CustomerPlannerResult>`**:
  - Merges `initialBrief` + `previousBrief`, handles manual (`useMessage === false || confirmedDetails === true`) vs chat brief building (`budgetPaise = Math.round(totalBudget * 100)`), and applies structured `venueAnswer` directly without re-parsing text.
  - Calls `customerPilot.session()` and `customerPilot.plan(session.token, { message, brief, confirm: true })`.
  - Throws `PlannerRequestError` when `catalogue.missing.length > 0` or `catalogue.question` is present.
  - Combines grounded `catalogue` with `createLocalBudgetPlan(...)` allocation breakdown (`provider: 'ollama' | 'local-planner'`).

### 1.4 Local Pilot Client & Vendor Catalogue ([`services/marketplacePilot.ts`](./services/marketplacePilot.ts), [`services/vendorCatalogue.ts`](./services/vendorCatalogue.ts))
- **`pilotPhoto(path: string): string`**: Accepts `/^\/api\/photos\/[A-Za-z0-9_.-]+$/` -> `LOOPBACK + path`, else `''`.
- **`errorText(error: unknown): string`**: Extracts `error.message` or default retry message.
- **`customerPilot`**: `.session()`, `.categories()`, `.listings(categoryId?)`, `.plan(token, data)`, `.requests(token)`, `.request(token, data)`, `.chat(token, id)`, `.send(token, id, message)`, `.acceptOffer(token, id, revision?)`, `.payment(token, id, outcome)`.
- **`localVendorCatalogueEnabled(): boolean`**: `true` only when `__DEV__ && Platform.OS === 'web' && protocol === 'http:' && port === '8081' && hostname in ['localhost', '127.0.0.1']`.
- **`vendorServiceKey(listing: Listing): string`**: Normalizes `mehndi -> 'mehendi'`, `music -> 'live_music'`, category fallback `'ceremony'` for `havan`/`ramayan-path`.
- **`readApprovedVendorServices()`**: Filters `customerPilot.listings()` to `status === 'approved'`.
- **`toVendorCard(listing: Listing)`** & **`loadLocalVendorCatalogue()`**: Converts `pricePaise` to INR (`pricePaise / 100`), sets `catalogueSource: 'local'`, and groups cards by `category`.

### 1.5 Invitation Engine ([`services/invitationGenerator.ts`](./services/invitationGenerator.ts))
- **`generateInvitation(request: InvitationRequest): InvitationDraft`**: Runs 20-agent local RAG pipeline with strict `TextSafeZone` (`340x510` canvas: `top: 72, bottom: 440, left: 28, right: 312, maxTextWidth: 260`).
- **`setBackendBaseUrl(url)`** / **`getBackendBaseUrl()`**: Configures `:3000/api/v1` base URL.
- **`mapBackendCandidateToDraft(backendData, request)`**: Maps server candidate DTO to `InvitationDraft`.
- **`generateInvitationFromBackend(request, onProgress?)`**: `POST /invitations/generate` (6s timeout) -> local fallback.
- **`partialRegenerateFromBackend(invitationId, action, currentDraft, request, onProgress?)`**: `POST /invitations/partial-regenerate` (5s timeout, 10 actions) -> local fallback.

### 1.6 Legacy API & Plan Metrics ([`services/api.ts`](./services/api.ts))
- **`formatPlanStatus(status: EventPlanStatus)`**: Maps 14 `EventPlanStatus` values to UI labels/colors.
- **`calculatePlanMetrics(plan, services, quotes)`**: Computes budget totals, progress %, and readiness metrics.
- **CRUD & API Functions**:
  - Plans: `fetchCustomerPlans()`, `fetchPlanById(planId)`, `saveEventPlan(plan)`, `createNewPlan(params)`, `duplicateEventPlan(planId)`, `archiveEventPlan(planId)`, `restoreEventPlan(planId)`, `cancelEventPlan(planId)`, `deleteDraftPlan(planId)`
  - Services/Quotes/Checklist: `fetchPlanServices(planId)`, `addPlanService(planId, service)`, `removePlanService(planId, serviceId)`, `shortlistVendorForService(...)`, `setPreferredVendor(...)`, `fetchPlanQuotes(planId)`, `selectPreferredQuote(planId, quoteId)`, `fetchAttentionItems()`, `fetchPlanChecklist(planId)`
  - Profile/Notifications/Locations: `fetchCustomerProfile()`, `saveCustomerProfile(updated)`, `fetchNotificationPreferences()`, `saveNotificationPreferences(prefs)`, `fetchSavedLocations()`, `addSavedLocation(loc)`, `removeSavedLocation(id)`, `fetchActiveEventPlan()`
  - HTTP Backend (`http://<host>:3000/api`, 30s timeout): `fetchUserPreferences()`, `saveUserPreferences(payload)`, `fetchBudgetDashboardData()`, `fetchPublicCategories(type?)`, `fetchEventServicesMap()`, `fetchCitiesData()`, `fetchVendorPacks(budget)`, `fetchVendorsData(city?)`, `fetchPublicVendorById(vendorId)`
  - Inquiries & Lists: `fetchEventInquiries()`, `createEventInquiry(inquiryData)`, `fetchSavedVendorIds()`, `toggleSaveVendorId(vendorId)`, `fetchComparedVendorIds()`, `saveComparedVendorIds(vendorIds)` (max 4), `fetchSavedPackageIds()`, `toggleSavePackageId(packageId)`.

---

## 2. Reactive & Persistent Stores (`services/`)

### 2.1 Custom Package Store ([`services/customPackageStore.ts`](./services/customPackageStore.ts))
Storage keys: `vellure_custom_packages_v2`, `vellure_active_package_id_v2`.
- **Calculators**:
  - `getCategoryBudget(pkg, categoryKey?)` (splits from `DEFAULT_CATEGORY_BUDGET_SPLIT` or custom allocations)
  - `calculateVendorPrice(vendor, guestCount = 300, eventDays = 1)` (`PER_PLATE`/`PER_GUEST` × guests; `PER_DAY` × days; else `basePrice || 50000`)
  - `recalculatePackage(pkg)` (internal): sums `subtotal`, sets `estimatedTax = Math.round(subtotal * 0.18)` (18% GST), sets `totalPrice = subtotal + estimatedTax`, toggles `DRAFT <-> READY` (`>= 2` vendors) unless `INQUIRED`/`CONFIRMED`.
- **Actions & Subscriptions**:
  - `getAllCustomPackages()`, `getActivePackageId()`, `getCustomPackage()`, `getPackageById(packageId)`
  - `setActivePackage(packageId)`, `createNewCustomPackage(specs?)`, `duplicateCustomPackage(packageId)`, `savePackageAsDraft(packageId)`, `deleteCustomPackage(packageId)`, `updateCustomPackageSettings(settings)`, `updateCategoryBudget(categoryKey, budget, packageId?)`
  - `isVendorInCustomPackage(vendorId, packageId?)`, `addVendorToCustomPackage(vendor, packageId?)`, `removeVendorFromCustomPackage(vendorId, packageId?)`, `toggleVendorInCustomPackage(vendor, packageId?)`, `clearCustomPackage(packageId?)`
  - `sendAvailabilityBroadcastToAllVendors(packageId, inquiry)`
  - `subscribeCustomPackage(listener)`, `subscribeAllCustomPackages(listener)`

### 2.2 Location Store ([`services/locationStore.ts`](./services/locationStore.ts))
Storage key: `vellure_selected_location_v2` (default `{ city: 'Patiala', state: 'Punjab', tier: 'Tier 2' }`).
- **`getSelectedLocation()`**, **`getSelectedCity()`**
- **`setSelectedLocation(target, fallbackState?)`**: Computes `'Tier 1'` (`delhi`, `mumbai`, `chandigarh`) vs `'Tier 2'`, updates store + `localStorage`, notifies subscribers, calls `saveUserPreferences({ city })`.
- **`subscribeSelectedLocation(callback)`**: Immediately invokes `callback` and returns unsubscribe fn.
- **`isVendorInCity(vendor, targetCity?)`**: Exact city, locality substring, `serviceCities`, or regional Punjab hub matching (`patiala`, `chandigarh`, `ludhiana`, `amritsar` with `serviceRadiusKm >= 150` or regional hub).

### 2.3 Celebration Studio Store ([`services/celebrationStudioStore.ts`](./services/celebrationStudioStore.ts))
Storage key: `vellure_celebration_studio_v1`.
- **`loadCelebrationStudioState()`** & **`saveCelebrationStudioState(state)`**: Sanitizes `guests` (10–5000), `budget` (50k–1Cr), `date` (`YYYY-MM-DD`), and `milestone` (0–3).

---

## 3. Constant Helpers (`constants/`)

- **`plannerServiceKeys(labels: string[]): string[]`** ([`constants/plannerServices.ts`](./constants/plannerServices.ts)): Maps composite/display labels (`Venue & Catering -> ['venue', 'catering']`, `Attire & Makeup -> ['attire', 'makeup']`, `Miscellaneous & Rituals -> ['priest']`, `Entertainment & Music -> ['live_music']`) into deduplicated `PLANNER_SERVICES` keys.
- **`getDefaultServicesForCelebration(celebrationType: string): string[]`** ([`constants/plannerServices.ts`](./constants/plannerServices.ts)): Returns default service display names across 10 celebration categories + default 4-service fallback.
- **`getServiceMetadata(categoryName: string): ServiceMetadata`** ([`constants/services.tsx`](./constants/services.tsx)): Strips non-alphanumeric chars and substring-matches against 26 `SERVICE_REGISTRY` entries (`Miscellaneous` fallback).
- **`getTheme(colorScheme)`** ([`constants/theme.ts`](./constants/theme.ts)): Builds React Navigation-compatible light/dark color tokens consumed in `app/_layout.tsx`.

---

## 4. Component Hooks, Formatters & Validators (`components/`)

- **`useAiPackageDetails({ pack, onSaved })`** ([`components/budget/hooks/useAiPackageDetails.ts`](./components/budget/hooks/useAiPackageDetails.ts)): Manages add-on selection, `addOnsTotal`, `dynamicTotal`, `dynamicPerGuest`, INR formatting (`formattedTotal`, `formattedPerGuest`), inquiry modal state, and `handleSaveToPlans()` -> `createNewCustomPackage(...)`.
- **`validEventDate(value: string): boolean`** ([`components/marketplace/WeddingJourney.tsx`](./components/marketplace/WeddingJourney.tsx)): Strict ISO `YYYY-MM-DD` UTC calendar validator.
- **`startWedding(ids = ['mehndi', 'ladies-sangeet', 'wedding']): WeddingItinerary`** ([`components/marketplace/WeddingJourney.tsx`](./components/marketplace/WeddingJourney.tsx)): Creates UUID-backed multi-day itinerary.
- **`money(paise: number): string`** ([`components/marketplace/PilotControls.tsx`](./components/marketplace/PilotControls.tsx)): Converts `paise / 100` into `en-IN` INR currency string.
- **`formatPriceUnit(priceType?: string): string`** ([`components/ui/PriceDisplay.tsx`](./components/ui/PriceDisplay.tsx)): Maps `VendorPriceType` (and `'FIXED'`) into human-readable unit suffix.
- **`formatInquiryStatus(status: string)`** ([`components/ui/InquiryCard.tsx`](./components/ui/InquiryCard.tsx)): Maps inquiry status to badge colors and label.
- **`useThemeColor(props, colorName)`** ([`components/Themed.tsx`](./components/Themed.tsx)): Light/dark color resolver using `constants/Colors.ts`.
- **`useColorScheme()`** ([`components/useColorScheme.ts`](./components/useColorScheme.ts) & [`useColorScheme.web.ts`](./components/useColorScheme.web.ts)): Defaults non-`'dark'` schemes to `'light'` (always `'light'` on web SSR).
- **`useClientOnlyValue(server, client)`** ([`components/useClientOnlyValue.ts`](./components/useClientOnlyValue.ts) & [`useClientOnlyValue.web.ts`](./components/useClientOnlyValue.web.ts)): Web SSR-safe hydration hook returning `server` before mount and `client` after `useEffect`.

---

## 5. Design System Build Scripts (`design-system/`)

- **`generate(css: string): string`** ([`design-system/generate-colors.mjs`](./design-system/generate-colors.mjs)): Resolves `--palette-*` & `/* @vellure-theme light|dark */` CSS custom properties recursively into [`design-system/colors.generated.ts`](./design-system/colors.generated.ts) (`--check` validates parity).
- **Color Literal Checker** ([`design-system/check-colors.mjs`](./design-system/check-colors.mjs)): TypeScript AST walker scanning `app/`, `components/`, `constants/`, `services/` for raw hex or `rgb(a)` string literals.
