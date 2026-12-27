# Inquiry & Broadcast Components (`components/inquiry/`)

Complete reference for `EventInquiryModal.tsx` and `PackageAvailabilityBroadcastModal.tsx`.

---

## 1. `EventInquiryModal.tsx`

Consultation & quotation request modal for a single vendor or curated package.

- **Exported Interface**: `EventInquiryModalProps`:
  - `visible: boolean`
  - `onClose: () => void`
  - `targetId: string`
  - `targetName: string`
  - `targetCategory: string`
  - `isPackage?: boolean` (default `false`)
  - `initialCity?: string` (default `''`)
  - `initialBudget?: number`
  - `initialGuestCount?: number`
  - `initialEventType?: string` (default `'Wedding'`)
  - `onSuccess?: (inquiryId: string) => void`
- **Behavior**:
  - Pre-populates `userName`, `userPhone`, `userEmail`, and fallback `city` from `fetchCustomerProfile()` on open.
  - Uses `EVENT_TYPE_OPTIONS` (`constants/eventTypes.ts`) horizontal chip selector and `VellureInputField` for date (`YYYY-MM-DD`), guests, city, approx. budget (INR), special notes, and contact details.
  - Two-step review flow (`"Review Enquiry"` -> review summary panel with `"Edit"` -> `"Send Enquiry"`): validates non-empty `userName`, `userPhone`, and `city`.
  - Persists inquiry via `createEventInquiry(...)`, displays reference code (`VEL-INQ-...`), and invokes `onSuccess(created.id)`.

---

## 2. `PackageAvailabilityBroadcastModal.tsx`

1-Click availability broadcast modal for a `CustomPackage` (`services/customPackageStore.ts`).

- **Props** (`PackageAvailabilityBroadcastModalProps`, internal):
  - `visible: boolean`
  - `packageItem: CustomPackage | null`
  - `onClose: () => void`
  - `onSuccess?: (result: { vendorsCount: number; message: string }) => void`
- **Behavior**:
  - Returns `null` if `!packageItem`.
  - Pre-populates `clientName`, `clientPhone`, `clientEmail` from `fetchCustomerProfile()` and `eventDate` from `packageItem.eventDate`.
  - Displays package summary card (`name`, `totalPrice` in `en-IN` INR, `city`, `guestCount`, vendor thumbnails).
  - Validates `clientName`, `clientPhone || clientEmail`, and `eventDate`; invokes `sendAvailabilityBroadcastToAllVendors(packageItem.id, ...)` to create inquiries for all vendors in the suite and mark the package `'INQUIRED'`.

**Shared structured fields:** EventInquiryModal and PackageAvailabilityBroadcastModal use VellureDateField; EventInquiryModal uses VellureCityField for event city. Both reuse existing pickers; callback data remains local until submit.

EventInquiryModal uses shared celebration catalogue, city and calendar pickers; free text is reserved for genuine special requirements/contact fields. Reuse event brief where available instead of repeating customer inputs; remaining enquiry-wide validation/prefill is a launch priority.

Contact validation uses a real telephone number and optional valid email; unverified guest prototype info is not prefilled. Optional guests and amount must be positive whole numbers; comma separators are handled precisely. No fake numbers are inserted.
