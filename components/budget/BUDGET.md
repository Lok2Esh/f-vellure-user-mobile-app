# Budget & AI Planner Components (`components/budget/`)

Complete reference for all 16 files in `components/budget/`, `hooks/`, and `subcomponents/`.

---

## Core Planner Components

### 1. `BudgetAllocationMatrix.tsx`
Veridian segmented radial budget map and expandable INR breakdown. Reuses the shared Atelier theme tokens; no raw colors or simulated UI data.
- **Exported Interfaces**:
  - `BudgetCategoryItem`: `{ id: string; name: string; amount: number; color: string; service?: string; percentage?: number; lowEstimate?: number; highEstimate?: number; basis?: string }`
  - `BudgetAllocationMatrixProps`: `{ totalBudget: number; guestCount: number; categories: BudgetCategoryItem[]; reasoning?: string; aiGenerated?: boolean; provider?: 'ollama' | 'local-planner'; model?: string }`
- **Behavior**:
  - Filters positive finite allocation amounts and uses largest-remainder rounding to sum to 100% (less than one percent is labeled accordingly). Rows are ranked by allocation amount; the largest category is emphasized.
  - Segmented radial spokes show category names/percentages and the allocated total at center; no pie or donut chart. Up to eight chart entries; when there are more, the smaller services are grouped as Other services on the chart, while the list retains every original category. At large accessibility font scales, the full accessible category rows remain available.
  - Rows use the existing VellureButton, category icons, and an expand/collapse interaction (tap chart spokes or rows). Expanded scope comes from the planner's basis field and optionally lowEstimate/highEstimate, not invented or confirmed vendor inclusions. The estimated total, per-guest figure, budget difference and reasoning remain visible; vendor listings/packages remain separate evidence.
  - Shared colors come from atelierColors in constants/theme.ts; percentages/amounts always derive from real planner output.

### 2. AiInterpretationCard.tsx
- **Exported Interface**: AiInterpretationCardProps: { plan: ParsedEventPlan; onEditPress: () => void }
- **Behavior**: Compact Veridian planning-results summary: event type, city, date (en-IN UTC), guest count, and an Edit details button that opens the existing QuickValidationSheet; the allocation card below shows budget and services.
### 3. `VenueChoices.tsx`
- **Props** (inline): `{ value?: VenueStatus; disabled?: boolean; onSelect: (value: VenueStatus, label: string) => void }`
- **Options**:
  - `'needed'` -> `'Find a venue'`
  - `'booked'` -> `'Already booked'`
  - `'not-applicable'` -> `'No venue needed'`
- **Behavior**: Shared structured venue selector used by both chat replies and `QuickValidationSheet` (does not send button label back through the NL parser).

### 4. `QuickValidationSheet.tsx`
Manual `"Customize your event"` modal sheet with `FloralCanvas` background. City and date now use the shared VellureCityField and VellureDateField; tap the entire field to open the existing Home picker or CalendarModal. No editable city/date textbox or nested calendar button. City/date stack under 420px; other columns shrink within the sheet. All edits remain temporary until Review my event.
- **Exported Interface**: `QuickValidationValues`: `{ eventType: string; city: string; guestCount: number; totalBudget: number; theme: string; date: string; venueStatus?: 'needed' | 'booked' | 'not-applicable'; requiredServices: string[] }`
- **Props** (`QuickValidationSheetProps`, internal): `{ visible: boolean; initialValues: QuickValidationValues; onClose: () => void; onApply: (updated: QuickValidationValues) => void }`
- **Constants**:
  - `PLANNER_OCCASIONS`: `['Wedding', 'Birthday', 'Havan', 'Ramayan Path', 'Anniversary', 'Baby Shower', 'Corporate Event']`
  - PlannerServiceChoices uses the backend service catalogue (initially 19 active services).
- **Validation**:
  - Positive integer `guestCount` and `totalBudget` (strips commas/spaces).
  - Guest and budget placeholders explicitly say `e.g. 150` and `e.g. ₹4,00,000` using the shared input placeholder styling. These are hints only; empty fields stay empty and previously supplied positive values remain actual values.
  - Non-empty `city` and `eventType`.
  - Calendar selection yields ISO `YYYY-MM-DD`; validates legacy imported Indian day-first values and ISO, including real calendar dates. The city selector emits a supported backend catalogue city.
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

**Approved Fold form:** VenueChoices form variant displays three compact visible single-select rows; chat variant remains unchanged. PlannerServiceChoices shows all 19 services in six visible compact groups; no dropdown, hidden choices or collapsed list. Starter suggestions only apply to fresh manual plans and change with celebration type, are editable, and never infer venue need. Venue preference controls the Venue service consistently. Existing user/AI selections are not replaced on reopening. Optional Style or theme is a shared dropdown; local estimates use its vibe, but catalogue matching does not yet filter by theme.

## Catalogue integration and manual brief
QuickValidationSheet uses shared celebration, city, date and Storyboard style controls plus visible PlannerServiceChoices groups loaded from /catalog/services. Recommendations come from backend recommendedFor category IDs; explicit AI/customer selections remain editable and are not replaced on reopening. Submit validates positive integer guests/budget, actual calendar date, venue preference, active service choices and local planner maximum of 10 services; service keys from catalogue are forwarded. Style currently influences local budget estimates; vendor-style matching is not live. Do not reintroduce arbitrary text/dropdown duplicates.

The manual brief retains canonical category ID from the shared picker, and style ID for the visual choice. A changed celebration invalidates the previous theme and loads the new celebration-specific style catalogue. Planner input uses canonical category ID, not a label-derived guess where the ID is already known.

Untouched Plan state: PlannerStarterIdeas renders three featured fit-content icon pills and More using the existing backend celebration picker. A template uses the current supported city, with guest count and budget placeholders; when city is not supported, ask for it as a placeholder. No number is prefilled. Unresolved tokens have clickable highlighted helper chips that select the token in the editable composer, and the send action stays disabled until placeholders are replaced. Tapping an idea fills the editable composer only, never calls the planner or saves anything. It disappears on search, error, active clarification or generated plan. Plan screen reuses FloralCanvas coverage="page" behind all content.
The starter guide uses one connected three-step card (three equal centered columns: numbered Describe, Review, Plan) rather than disconnected icons.

Quick category templates now cover every Customize brief field: event category, current city, event date, guest count, budget, venue decision, optional theme and required services. Guest count and budget tokens select editable text; structured date/city/theme/venue/service tokens open the same reusable controls. User confirms each field, no auto-search and no fabricated values. Full template is submitted only after tokens are resolved. Header New plan is a compact icon pill, preserving existing reset logic.

Style remains optional in starter composer; service suggestions are backend category recommendations, editable in the same service selector. A valid completed starter template is parsed into a structured brief and enters the existing confirmed planner path without repeatedly asking supplied facts. Freeform edits outside template syntax use the normal AI conversation. Customize receives any valid template fields already entered.
Quick row keeps Wedding, Birthday, Corporate and fixed inline More; Havan remains available in the complete backend picker. Recommendations query category and city; if local evidence is absent, backend category defaults are the source, never fabricated popularity. Explicit customer overrides persist and do not get replaced by a late recommendation response.
Planning results display included services and an Edit services action using the original Customize sheet, before saving or contacting vendors. Customer remains responsible for explicit selections.

Celebration scope interactive preview: all starter celebration pills open a compact choice before input. Single celebration returns to its unchanged editable brief. Multi-event selection renders active catalogue celebrations grouped by API group (respecting selected event traditions), then one shared city and total budget, function-specific date, guests, optional visual theme, explicit venue and editable supported services. Review is local draft only: no package pricing, vendor match, booking, saved event, or network submission. Final multi-event model and booking integration await approved interaction design.

Multi-event entry opens a category view only, with zero selected events. Group or tradition change retains only compatible explicitly chosen drafts; no stale selection cards. All groups may combine different categories. Religious root exposes its own controlled All/Hindu/Sikh/Muslim/Christian filter from API metadata. Clear planning prompt resets composer and parent template state without deleting prior generated or saved plans.

More entry asks Single celebration vs Multi-event plan first. Single opens the shared searchable single-select catalogue and fills the selected brief immediately; Multi-event opens the grouped multi-select draft without requiring any initial category or asking again. Featured pills are contextual shortcuts, without preselecting any multi-event draft.

## 27 December 2026 handoff — approved planning UX and next AI milestone

### Implemented and reviewed
- Existing Atelier mobile form: subtle input borders, real example placeholders (no prefilled numeric guesses), shared date/calendar, supported city Fold picker with search-only filtering, visible venue options and services.
- API-managed catalogues: 37 active celebration categories (standalone wedding functions, milestones, corporate and faith-specific private/home celebrations), active icons, nested Religious & Spiritual groups, optional tradition discovery filters, and admin-only catalogue CRUD. Gurpurab remains inactive historical data; Sikh Kirtan (At Home) is selectable. Theme Storyboard uses four API-provided images, per-image title/detail, category-specific filtering, a same-theme image viewer, and explicit Select/Cancel.
- Plan empty state: reusable icon pills for Wedding, Birthday, Corporate and inline More; editable starter brief with no invented guest/budget values; date, city, venue, style and service controls reused. Floral decoration remains noninteractive across top and bottom; centered How it works card. Clear removes the current prompt/template, not saved plans.
- More asks planning scope FIRST. Single opens the existing single-select catalogue and fills one brief; Multi-event opens a grouped multi-select draft with no preselected event. Changing group/tradition removes incompatible selections. All groups permits intentional mixed-category selection. Tradition icons use approved optical centering, Om, Khanda, crescent/star and true Latin cross.
- Multi-event preview allows one shared city/budget, explicit event selection, and per-event date, guest count, optional theme, venue decision and editable services. Review is a local draft only; it does not generate priced packages, persist a booking, or charge a customer.
- Recommendation API prioritizes explicit selections; otherwise verified city/category aggregates then catalogue defaults. Do not claim personal history until authenticated opt-in preferences are genuinely implemented.

### Next task — scope-aware AI planning and package generation (NOT implemented)
1. Establish an explicit `planScope` contract (`single` or `multi`) in customer draft, backend validation, planner context, and eventual persisted plan model. Do not infer or overwrite a customer's scope. A single plan accepts exactly one active category ID; multi accepts at least two explicitly selected active event entries, each with a stable event ID and its own category, date, guests, venue decision, optional style and service choices.
2. Generate packages only for the selected scope. Single mode produces one event's recommendations/allocations, never silently adds other wedding functions. Multi mode produces a parent plan with a child brief and service plan per selected event, an editable allocation against one combined total budget, and no duplicated common costs. Clarify only genuinely missing values; never make customers repeat data supplied by the starter or Customize flow.
3. Use the local RAG/planner with backend catalogues and explicit customer decisions taking precedence. Verified prior opt-in history (when available) and city/category patterns may suggest missing services, never override user edits. Show AI suggestions separately, with add/remove controls and an explicit review before saving or requesting vendors. Themes are optional and category-relevant.
4. Separate estimated allocations from actual published vendor quotes and confirmed booking availability. Budget totals must reconcile exactly, and insufficient data must be stated plainly. No simulated payments on a real customer-facing booking flow.
5. Reuse existing shared fields and existing pilot wedding-itinerary capabilities where suitable; avoid parallel business catalogue or duplicate forms. Test single Wedding/Mehndi, multi Haldi + Wedding + Reception, mixed housewarming + Havan under All groups, group/tradition reset, explicit services, budget conservation, and cancellation. Native-device verification remains pending. Review broader Home planning tools, especially real Bookings & Payments, after scope-aware planning.

Feature branches retain their dated naming across mobile, backend and admin. No main merge or production migration has been performed. The owner controls browser/manual preview; do not operate it without their express permission.
