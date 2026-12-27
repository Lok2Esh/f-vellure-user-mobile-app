# Event Plans Workspace Components (`components/plans/`)

Complete reference for all 8 files in `components/plans/`.

---

## 1. `PlansHeader.tsx`
- **Props** (`PlansHeaderProps`, internal): `{ searchQuery: string; onSearchChange: (q: string) => void; onNewPlanPress: () => void; onFilterPress?: () => void }`
- **Behavior**: Header with `"My Event Plans"` title, `"New Plan"` CTA, `VellureSearchInput` (`"Search plans by name, city, or event type..."`), and optional filter button.

## 2. `ActivePlanHero.tsx`
- **Props** (`ActivePlanHeroProps`, internal): `{ plan: EventPlan; onResumePress: () => void; onViewDetailsPress: () => void }`
- **Behavior**: Dark burgundy hero card (`#2A121E`) for the primary active plan. Formats budget range in Lakhs (`₹(min/100000).toFixed(1)L – ₹(max/100000).toFixed(1)L`), progress bar, `servicesCount`/`enquiriesCount`/`quotesCount` metrics, `nextRecommendedStep`, `"Edit AI Budget"` (`/(tabs)/budget`), `"Find Vendors"` (`/(tabs)/vendors?city=...`), `"View Workspace"` (`onViewDetailsPress`), and `"Resume Plan"` (`onResumePress`).

## 3. `PlanCard.tsx`
- **Props** (`PlanCardProps`, internal): `{ plan: EventPlan; onOpenPlan: () => void; onDuplicatePlan: () => void; onArchivePlan: () => void; onDeletePlan: () => void }`
- **Behavior**: Displays `formatPlanStatus(plan.status)` badge, event type, Lakh budget range, progress bar, overflow menu (`Duplicate Plan Structure`, `Archive Plan` when not `ARCHIVED`, `Delete Plan` -> `ConfirmationModal`), `"Find Partners"` (`/(tabs)/vendors?city=...`), and `"Open Workspace"`.

## 4. `AttentionCard.tsx`
- **Props** (`AttentionCardProps`, internal): `{ items: AttentionItem[]; onActionPress: (item: AttentionItem) => void }`
- **Behavior**: Returns `null` when `items.length === 0`. Styles `'Time Sensitive'` (red/urgent) vs `'Action Required'` (gold/amber) cards with deadline and action CTA.

## 5. `NewPlanModal.tsx`
- **Props** (`NewPlanModalProps`, internal): `{ visible: boolean; onClose: () => void; onPlanCreated: (plan: EventPlan) => void }`
- **Modes**:
  - `'choice'`: `"Plan with AI Concierge"` (navigates to `/(tabs)/budget`) vs `"Start Manually"`.
  - `'manual'`: Form with celebration name, `CelebrationTypePickerModal` (default `'Wedding'`), city (default `'Patiala'`), optional date, guest count (default `'250'`), total budget in INR (default `'1500000'`), theme (`'Grand & Royal'`), and notes. Calls `createNewPlan(...)` with `getDefaultServicesForCelebration(eventType)`.

## 6. `PlanWorkspaceModal.tsx`
9-tab interactive planning workspace modal for an `EventPlan`.
- **Props** (`PlanWorkspaceModalProps`, internal): `{ visible: boolean; plan: EventPlan; onClose: () => void; onPlanUpdated: (updated: EventPlan) => void; onDuplicatePlan: (planId: string) => void; onArchivePlan: (planId: string) => void; onDeletePlan: (planId: string) => void }`
- **Workspace Tabs** (`WorkspaceTab`): `'overview' | 'checklist' | 'services' | 'budget' | 'enquiries' | 'quotes' | 'timeline' | 'notes' | 'settings'`
- **Data Loading**: Fetches `fetchPlanServices(plan.id)`, `fetchPlanQuotes(plan.id)`, and `fetchPlanChecklist(plan.id)`.
- **Sub-sheets**: Opens `AddServiceSheet` (`addPlanService`) and `QuoteComparisonModal` (`selectPreferredQuote`). Required services (`requirement === 'REQUIRED'`) cannot be removed in the Services tab.

## 7. `AddServiceSheet.tsx`
- **Props** (`AddServiceSheetProps`, internal): `{ visible: boolean; onClose: () => void; onAddService: (service: { categoryName: string; categoryKey: string; requirement: PlanServiceRequirement; allocatedBudget: number; notes?: string }) => void }`
- **Constants**: `AVAILABLE_CATEGORIES` (13 preset categories including `'Custom Service / Misc'` with default budgets ₹30k–₹800k).
- **Fields**: Searchable category chips, custom name input when `key === 'custom'`, priority selector (`'REQUIRED' | 'RECOMMENDED' | 'OPTIONAL'`), allocated budget (INR), and special notes.

## 8. `QuoteComparisonModal.tsx`
- **Props** (`QuoteComparisonModalProps`, internal): `{ visible: boolean; quotes: VendorQuote[]; onClose: () => void; onSelectPreferred: (quote: VendorQuote) => void }`
- **Behavior**: Returns `null` when `quotes.length === 0`. Renders horizontal scrollable quote columns showing `ACCEPTED_BY_CUSTOMER` badge, vendor rating, city, `en-IN` INR total, `includedItems`, `excludedItems`, `partnerOffer`, `validUntil`, and `"Select as Preferred"` with `Alert.alert` confirmation.

**Shared fields:** NewPlanModal uses VellureCityField and VellureDateField (optional date can be cleared within CalendarModal). Never replace them with free-text city/date input.

Manual plan uses shared VellureCelebrationField, VellureDateField, VellureCityField and VellureThemeField. Numeric placeholders are examples, not saved defaults. Positive whole numbers required for budget and guests.
