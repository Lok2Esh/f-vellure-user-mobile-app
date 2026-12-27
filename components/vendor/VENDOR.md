# Vendor Components (`components/vendor/`)

Complete reference for all 15 files in `components/vendor/`.

---

## 1. `VendorCard.tsx` (named + default export)

Primary vendor directory listing card with swipeable/button-controlled photo gallery (`MAX_SLIDER_IMAGES = 5`), save/compare buttons, custom package badge, and navigation.

- **Exported Interfaces**:
  - `PortfolioItem`: `{ imageUrl?: string; image?: string; title?: string }`
  - `VendorCardProps`: `{ id: string; businessName: string; sourceName?: string; onOpen?: () => void; allowCustomPackage?: boolean; requestLabel?: string; category: string; city: string; description?: string; locality?: string; serviceRadiusKm?: number; cityTier?: string | number; basePrice?: number; priceType?: string; rating?: number; reviewsCount?: number; status?: string; verified?: boolean; capacityMin?: number; capacityMax?: number; portfolio?: PortfolioItem[]; user?: any; isSaved?: boolean; isComparing?: boolean; variant?: 'standard' | 'compact' | 'horizontal' | 'compare' | 'saved'; onToggleSave?: (id: string) => void; onToggleCompare?: (id: string) => void; onEnquire?: (id: string) => void }`
- **Defaults**: `allowCustomPackage = true`, `requestLabel = 'Quote'`, `priceType = 'STARTING_PRICE'`, `portfolio = []`, `isSaved = false`, `isComparing = false`, `variant = 'standard'`.
- **Behavior**:
  - Subscribes to `subscribeCustomPackage` to display `'In Package'` vs `'+ Package'` (`AddToPackageModal`).
  - Photo carousel supports horizontal swipe (`onScroll`), Previous/Next `VellureButton` arrows (`SLIDER_HEIGHT = 180`), and `X / N` position counter.
  - Shows `VerifiedBadge` only when `verified === true || status === 'VERIFIED' || status === 'PENDING' || status === 'UNDER_REVIEW'`.
  - `"Details"` invokes `onOpen()` if provided, otherwise `router.push('/vendor/' + id)`.

---

## 2. `LocalVendorDetail.tsx`

Local pilot vendor detail wrapper rendered by `/vendor/[id]` when `source=local` AND `localVendorCatalogueEnabled()` is true (query param alone does NOT enable local mode).

- **Props** (inline): `{ id: string; openRequest: boolean }`
- **Behavior**:
  - Reads approved listings via `readApprovedVendorServices()`, initializes `startWedding(selected.functionIds)` if `functionIds` exist.
  - Renders `ListingDetail` (`PilotCatalog.tsx`), `"Request this service"` toggle, and `RequestForm` (`PilotRequests.tsx`) using an in-memory customer session (`customerPilot.session()`).
  - Notes `"Local testing only. No real payment is collected."`

---

## 3. `VendorCompareTray.tsx`

Floating comparison tray bar.

- **Props** (`Props`, internal): `{ count: number; category?: string; onCompare: () => void; onClear: () => void; style?: StyleProp<ViewStyle> }`
- **Behavior**: Returns `null` when `count === 0`. Disables `"Compare"` (`"Add one more"`) until `count >= 2`.

---

## 4. `VendorComparisonModal.tsx`

Side-by-side multi-vendor comparison sheet across 6 tabs (`'ALL' | 'PRICING' | 'TRUST' | 'SPECS' | 'FEATURES' | 'VERDICT'`).

- **Exported Type**: `ComparableVendor`: `{ id, businessName, category, city, state?, image?, basePrice?, priceType?, rating?, reviewsCount?, verified, experienceYears?, eventsCompleted?, teamSize?, overtimeFee?, travelFee?, taxesPolicy?, paymentSchedule?, setupTime?, backupPlan?, deliveryTimeline?, customizationFlexibility?, specialization?, exclusions?, verdictNote?, capacity?, amenities?, features?, highlights?, cancellationPolicy?, advancePayment?, responseTime?, description? }`
- **Props** (`Props`, internal): `{ visible: boolean; vendors: ComparableVendor[]; onClose: () => void; onRemove: (vendorId: string) => void; onViewVendor: (vendorId: string) => void; allowCustomPackage?: boolean; onAddToPackage?: (vendor: ComparableVendor) => void }`
- **Behavior**:
  - Guest scale simulation buttons: `150 | 300 | 500 | 800` (default `300`), multiplying `PER_PLATE`/`PER_PERSON`/`PER_GUEST` rates; displays `"No price listed"` or `"Not provided"` honestly when data is absent (never fabricates defaults).
  - Integrates `AddToPackageModal` when `allowCustomPackage` is true.

---

## 5. `ExploreFilterModal.tsx`

Filter & sort sheet for the Vendors directory.

- **Exported Types**:
  - `VendorSortOption`: `'recommended' | 'rating' | 'price_asc' | 'price_desc'`
  - `ExploreFilters`: `{ verifiedOnly: boolean; minimumRating: number; minimumPrice?: number; maximumPrice?: number; sortBy: VendorSortOption }`
- **Props** (`Props`, internal): `{ visible: boolean; filters: ExploreFilters; onChange: (filters: ExploreFilters) => void; onApply: () => void; onReset: () => void; onClose: () => void }`
- **Constants**: `RATING_OPTIONS = [0, 3.5, 4, 4.5]`, 4 `SORT_OPTIONS`.
- **Validation**: Computes `badRange = minimumPrice != null && maximumPrice != null && minimumPrice > maximumPrice`; shows alert text and disables `"Apply filters"` when invalid.

---

## 6. `ExploreEmptyState.tsx`

- **Props** (`Props`, internal): `{ query?: string; categoryLabel?: string; city?: string; filterCount: number; suggestions: Array<{ key: string; label: string }>; onClear: () => void; onChangeLocation: () => void; onChooseCategory: (key: string) => void; onCustomRequest: () => void }`
- **Behavior**: Shows `"Clear filters"`, `"Change city"`, up to 3 related service chips, and `"Plan a custom request with AI"`.

---

## 7. `AddVendorToPlanModal.tsx`

Shortlists a vendor into a customer's non-archived/non-cancelled `EventPlan`.

- **Props** (`Props`, internal): `{ visible: boolean; vendorId: string; vendorName: string; category: string; estimatedPrice?: number; onClose: () => void; onAdded?: (planId: string) => void }`
- **Behavior**: Loads plans via `fetchCustomerPlans()`, finds or creates a matching `PlanService` via `addPlanService`, and calls `shortlistVendorForService(plan.id, service.id, vendorId)`.

---

## 8. `VendorServiceCatalog.tsx`

Searchable catalog of a vendor's published services.

- **Exported Type**: `VendorServiceRecord`: `{ id?: string; name: string; price?: number; priceType?: string; description?: string }`
- **Props** (`VendorServiceCatalogProps`, internal): `{ services: VendorServiceRecord[]; onEnquire: (service: VendorServiceRecord) => void; searchThreshold?: number }` (default `6`)
- **Behavior**: Shows `VellureSearchInput` when `services.length >= searchThreshold`; renders `PriceDisplay` and `"Enquire on this Service"` per item.

---

## 9. `VendorOfferingsSection.tsx`

- **Exported Types**:
  - `VendorServiceOffering`: `{ id?, name?, title?, description?, startingPrice?, priceType?, customizable? }`
  - `VendorPackageOffering`: `VendorServiceOffering & { eventTypes?, guestMin?, guestMax?, includedServices?, duration?, source?: 'VENDOR' | 'VELLURE' | 'SUGGESTED' }`
- **Props** (`Props`, internal): `{ mode: 'services' | 'packages'; services?: VendorServiceOffering[]; packages?: VendorPackageOffering[]; onEnquire: () => void }`

---

## 10. `VendorWorkHistory.tsx` & `11. WorkHistoryDetailModal.tsx`

Portfolio case studies and full-screen case study modal.

- **Exported Types** (`VendorWorkHistory.tsx`):
  - `CollaboratingVendor`: `{ vendorId?, name, category?, role?, imageUrl?, rating?, city?, isRegistered? }`
  - `VendorWorkItem`: `{ id?, imageUrl?, image?, images?, photos?, title?, venue?, eventType?, eventDate?, date?, budget?, city?, guestCount?, scope?, story?, collaborators?, collabs? }`
- **Exported Helpers** (`VendorWorkHistory.tsx`):
  - `getItemImages(item: VendorWorkItem): CollageImage[]` (deduplicates `images`, `photos`, `imageUrl`, `image`)
  - `getNormalizedCollaborators(item: VendorWorkItem): CollaboratingVendor[]`
  - `cleanWorkTitle(title?: string, eventType?: string): string`
- **Components**:
  - `VendorWorkHistory`: `{ items: VendorWorkItem[]; vendorName: string; vendorCategory?: string; vendorCity: string; allowAdd?: boolean }` — uses `ImageCollage`, `ImageGalleryViewer`, `WorkHistoryDetailModal`, and collaborator chips (pushing `/vendor/${vendorId}` if registered).
  - `WorkHistoryDetailModal`: `{ visible: boolean; item: VendorWorkItem | null; vendorName: string; vendorCategory?: string; vendorCity: string; onClose: () => void }` — full case study sheet with native `Share.share`, zoomable gallery, collaborator list, and `"Inquire for Event"` (`EventInquiryModal`).

---

## 12. `VendorPackSection.tsx`, `13. VendorPackCard.tsx`, `14. VendorPackDetailModal.tsx`, `15. VendorServiceCard.tsx`

Curated vendor pack widgets for legacy budget/dashboard views.

- `VendorPackSection({ budget: number; guestCount: number })`: Calls `fetchVendorPacks(budget)` and opens `VendorPackDetailModal`.
- `VendorPackCard({ pack, onPress })`: Displays pack tag, `priceLabel`, `name`, `description`, up to 4 category checks.
- `VendorPackDetailModal({ visible, onClose, pack, guestCount })`: Sums per-plate (`* guestCount`) or fixed prices, lists `VendorServiceCard` (`variant="list"`), and opens `EventInquiryModal`.
- `VendorServiceCard({ category, amount?, priceStr?, vendorName, onActionPress?, variant = 'grid', guestCount = 1 })`: `'grid'` (48% dashboard card with `"Change Vendor"`) or `'list'` row.
