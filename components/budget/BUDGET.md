# Budget & AI Planner Components (`components/budget/`)

Complete reference for all 16 files in `components/budget/`, `hooks/`, and `subcomponents/`.

---

## Core Planner Components

### 1. `BudgetAllocationMatrix.tsx`
Informational radial pie/donut chart and row-by-row INR breakdown.
- **Exported Interfaces**:
  - `BudgetCategoryItem`: `{ id: string; name: string; amount: number; color: string; service?: string; percentage?: number; lowEstimate?: number; highEstimate?: number; basis?: string }`
  - `BudgetAllocationMatrixProps`: `{ totalBudget: number; guestCount: number; categories: BudgetCategoryItem[]; reasoning?: string; aiGenerated?: boolean; provider?: 'ollama' | 'local-planner'; model?: string }`
- **Behavior**:
  - Filters positive finite amounts; normalizes percentages via largest-remainder rounding to sum to 100% (`<1%` shown if rounded down to 0).
  - Assigns semantic chart fills (`chart-venue`, `chart-catering`, `chart-decor`, `blush`, `goldLight`, `surfaceMuted`) by category name.
  - Renders side callout labels (hidden when `fontScale >= 1.5`) so narrow slices never overlap inside the SVG wheel (`testID="budget-radial-wheel"`, `accessibilityElementsHidden`).
  - Displays every row with dot, name, `%`, and `en-IN` INR amount, plus estimated total, under/over budget difference, per-guest cost, and `reasoning`.

### 2. `AiInterpretationCard.tsx`
- **Exported Interface**: `AiInterpretationCardProps`: `{ plan: ParsedEventPlan; onEditPress: () => void }`
- **Behavior**: Formats `plan.city`, `plan.eventDate` (`en-IN` UTC `'day month year'` or `'Not set'`), `plan.guestCount`, `plan.totalBudget` (INR), `plan.requiredServices`, and renders `"Change event details"` button (`onEditPress`).

### 3. `VenueChoices.tsx`
- **Props** (inline): `{ value?: VenueStatus; disabled?: boolean; onSelect: (value: VenueStatus, label: string) => void }`
- **Options**:
  - `'needed'` -> `'Find a venue'`
  - `'booked'` -> `'Already booked'`
  - `'not-applicable'` -> `'No venue needed'`
- **Behavior**: Shared structured venue selector used by both chat replies and `QuickValidationSheet` (does not send button label back through the NL parser).

### 4. `QuickValidationSheet.tsx`
Manual `"Customize your event"` modal sheet with `FloralCanvas` background.
- **Exported Interface**: `QuickValidationValues`: `{ eventType: string; city: string; guestCount: number; totalBudget: number; theme: string; date: string; venueStatus?: 'needed' | 'booked' | 'not-applicable'; requiredServices: string[] }`
- **Props** (`QuickValidationSheetProps`, internal): `{ visible: boolean; initialValues: QuickValidationValues; onClose: () => void; onApply: (updated: QuickValidationValues) => void }`
- **Constants**:
  - `PLANNER_OCCASIONS`: `['Wedding', 'Birthday', 'Havan', 'Ramayan Path', 'Anniversary', 'Baby Shower', 'Corporate Event']`
  - `ALL_SERVICES`: `PLANNER_SERVICES.map(s => s.name)` (19 backend-allowed services)
- **Validation**:
  - Positive integer `guestCount` and `totalBudget` (strips commas/spaces).
  - Non-empty `city` and `eventType`.
  - Accepts Indian `DD/MM/YYYY` or `DD-MM-YYYY` or ISO `YYYY-MM-DD`, validates real calendar date, normalizes to ISO `YYYY-MM-DD`.
  - Requires `venueStatus` and at least 1 service.
  - Calls `setSelectedLocation(city.trim())` and `onApply(...)`.

### 5. `AiPlannerPackagesSection.tsx`
- **Props** (`Props`, internal): `{ evidence?: CustomerPlannerResult | null; plan?: unknown; categories?: unknown; matchedVendors?: unknown }`
- **Behavior**: Renders `evidence.catalogue.packages` (with `totalPaise`, `remainingPaise`, and `coverage` breakdown using `paise / 100` formatted as `en-IN` INR) and `evidence.catalogue.listings` (`VendorPreview` with `pilotPhoto` and `"Above your current budget"` flag if `listing.pricePaise > budgetPaise`).

### 6. `PlannerEvidenceCard.tsx`
- **Props** (inline): `{ result: any }`
- **Behavior**: Displays `result.feasibility` (`'needs-quotes'` vs starting estimates fit), `result.gaps`, `result.lineItems` (excluding `'buffer'`), `result.assumptions`, and expandable `result.sources` with safe `http(s)://` link opening.

### 7. `AiVendorRecommendations.tsx`
- **Exported Interfaces**:
  - `RecommendedVendor`: `{ id, name, category, rating?, ratingCount?, city, startingPrice, priceType?, imageUrl?, isVerified?, estimatedTotal?, priceLabel?, caveats?, fitReasons? }`
  - `AiVendorRecommendationsProps`: `{ matchedVendors: Record<string, RecommendedVendor[]>; hostCity: string; onInquireVendor?: (vendor: RecommendedVendor) => void }`
- **Behavior**: Displays top vendor per category with `"View Portfolio"` (`/vendor/${id}`) and `"Request Consultation"` (`onInquireVendor`).

### 8. `AiCuratedBundles.tsx`
- **Exported Interface**: `AiCuratedBundlesProps`: `{ eventType: string; guestCount: number; city: string; totalBudget: number; onInquireBundle: (bundle: any) => void }`
- **Behavior**: Generates starter `PackageCard` bundles for `Engagement` (85% of budget) or `Wedding`/other (90% of budget) and forwards `"Request Quotes"` to `onInquireBundle`.

---

## AI Package Detail Modal, Hook & Subcomponents

### 9. `AiPackageDetailModal.tsx`
Re-exports `AiCuratedPackage`, `PackageServiceItem`, `PackageAddon`.
- **Exported Interface**: `AiPackageDetailModalProps`: `{ visible: boolean; onClose: () => void; pack: AiCuratedPackage | null; onSaved?: () => void }`
- **Composition**: Uses `useAiPackageDetails` + `AiPackageHero`, `AiPackagePricingCard`, `AiPackageRationaleCard`, `AiPackageServiceItemRow`, `AiPackageAddonList`, `AiPackageActionsBar`, and `EventInquiryModal`. Navigating to a vendor closes the modal and pushes `/vendor/${vendorId}`.

### 10. `hooks/useAiPackageDetails.ts`
- **Exported Interfaces**: `PackageServiceItem`, `PackageAddon`, `AiCuratedPackage`, `UseAiPackageDetailsOptions`
- **Hook `useAiPackageDetails({ pack, onSaved })`**:
  - Manages `showInquiryModal`, `isSaved`, `selectedAddonIds` (reset when `pack?.id` changes).
  - Computes `addOnsTotal`, `dynamicTotal`, `dynamicPerGuest`, `formattedTotal`, `formattedPerGuest`.
  - `handleSaveToPlans()`: Persists package + selected add-ons via `createNewCustomPackage(...)` and alerts confirmation.

### 11. `subcomponents/AiPackageHero.tsx`
- `AiPackageHeroProps`: `{ title, tagline, image, badge, badgeColor?, city, onClose }`

### 12. `subcomponents/AiPackagePricingCard.tsx`
- `AiPackagePricingCardProps`: `{ guestCount, servicesCount, eventType, formattedTotal, formattedPerGuest, savingsLabel?, city }`

### 13. `subcomponents/AiPackageRationaleCard.tsx`
- `AiPackageRationaleCardProps`: `{ rationale, highlights }`

### 14. `subcomponents/AiPackageServiceItemRow.tsx`
- `AiPackageServiceItemRowProps`: `{ item: PackageServiceItem; onVendorPress: (vendorId?: string) => void }`

### 15. `subcomponents/AiPackageAddonList.tsx`
- `AiPackageAddonListProps`: `{ addOns: PackageAddon[]; selectedAddonIds: string[]; onToggleAddon: (id: string) => void; basePrice: number; addOnsTotal: number; formattedTotal: string; formattedPerGuest: string }`

### 16. `subcomponents/AiPackageActionsBar.tsx`
- `AiPackageActionsBarProps`: `{ isSaved: boolean; formattedTotal: string; onSaveToPlans: () => void; onOpenInquiry: () => void }`
