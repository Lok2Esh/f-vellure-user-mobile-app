# Custom Package Modal (`components/package/`)

Complete reference for `components/package/AddToPackageModal.tsx`.

---

## `AddToPackageModal.tsx`

Bottom-sheet modal allowing customers to assign a vendor to an existing `CustomPackage` or create a new Celebration Suite inline.

- **Exported Interfaces**:
  - `AddToPackageVendorTarget`: `{ id: string; businessName?: string; name?: string; category?: string; city?: string; locality?: string; image?: string; basePrice?: number; priceNumeric?: number; priceType?: string; rating?: number; reviewsCount?: number; reviews?: number }`
  - `AddToPackageModalProps`: `{ visible: boolean; vendor: AddToPackageVendorTarget | null; onClose: () => void; onSuccess?: (packageId: string, packageName: string) => void }`
- **Behavior**:
  - Subscribes to `subscribeAllCustomPackages` (`services/customPackageStore.ts`).
  - Displays vendor thumbnail, category, city, and `PriceDisplay`.
  - Inline `"Create New Celebration Suite"` form: suite name, `CelebrationTypePickerModal` (using `EVENT_TYPE_OPTIONS`), city (default `'Patiala'`), and budget in Lakhs (`'20'` -> `₹20L`), calling `createNewCustomPackage(...)` + `addVendorToCustomPackage(...)`.
  - Lists all suites showing total in Lakhs (`₹(totalPrice / 100000).toFixed(1)L`), specialist count, `"Add to this Suite"` / `"Already in Suite"` + `"Remove"`, and `"View Suite"` (`router.push({ pathname: '/custom-package', params: { id: packageId } })`).

New package and custom-package event setup use shared VellureCelebrationField and VellureCityField; custom package also uses VellureDateField. Do not introduce a free-text city or one-off date trigger.
