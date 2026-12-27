# Profile & Account Components (`components/profile/`)

Complete reference for all 16 files in `components/profile/`.

---

## 1. `ProfileHeader.tsx`
- **Props** (`ProfileHeaderProps`, internal): `{ profile: CustomerProfile; unreadNotificationsCount?: number; onEditPress: () => void; onNotificationsPress: () => void; onSignInPress?: () => void }`
- **Behavior**: Masks phone (`+91 98 *** 210`) and email (`ho***@vellure.in`), displays `"Guest Host"` / `"Verified Event Host"` / `"Event Host"` pill, initials avatar or `avatarUrl`, notification bell with unread badge, and edit/sign-in trigger.

## 2. `ProfileSection.tsx`
Exports two components:
- `ProfileSection({ title: string; subtitle?: string; children: React.ReactNode })`: Grouped uppercase section header + rounded card container.
- `ProfileMenuItem({ icon, title, description?, badgeValue?, badgeType = 'default' | 'gold' | 'success', onPress, isLast = false, destructive = false, accessibilityLabel? })`: Menu row (`minHeight: 56`) with icon badge, copy, optional pill badge, and chevron.

## 3. `ActiveEventSnapshotCard.tsx`
- **Props** (`ActiveEventSnapshotCardProps`, internal): `{ plan: ActiveEventPlan | null; onResumePlan: () => void; onViewDetails: () => void; onPlanNew: () => void }`
- **Behavior**: Renders `"Start Planning Something Memorable"` empty card (`onPlanNew`) when `plan` is null, or dark burgundy active event card with INR range, progress bar, `nextRecommendedStep`, `"View Details"`, and `"Resume Plan"`.

## 4. `ActivitySummaryGrid.tsx`
- **Props** (`ActivitySummaryGridProps`, internal): `{ activePlansCount: number; enquiriesCount: number; savedVendorsCount: number; quotesReceivedCount: number; onPlansPress: () => void; onEnquiriesPress: () => void; onSavedVendorsPress: () => void; onQuotesPress: () => void }`
- **Behavior**: 2×2 grid of `48.5%`-width summary cards (`Active Plans`, `Enquiries`, `Saved Vendors`, `Quotes Ready`).

## 5. `EditProfileModal.tsx`
- **Props** (`EditProfileModalProps`, internal): `{ visible: boolean; profile: CustomerProfile; onClose: () => void; onProfileUpdated: (updated: CustomerProfile) => void }`
- **Validation**:
  - `fullName` required.
  - Optional `email` validated with `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`.
  - Optional `phone` validated with `/^\+?[0-9 ()-]+$/` and `10–15` digits.
  - Resets `phoneVerified`/`emailVerified` to `false` if changed; persists via `saveCustomerProfile(...)`.

## 6. `EventPreferencesModal.tsx`
- **Props** (`EventPreferencesModalProps`, internal): `{ visible: boolean; onClose: () => void; onSaved?: () => void }`
- **Options**: Uses `EVENT_TYPE_OPTIONS` (`constants/eventTypes.ts`), 5 `VENUE_STYLE_OPTIONS`, 5 `DIETARY_OPTIONS`, 6 `CEREMONY_OPTIONS`, and 8 `SERVICE_PRIORITIES`. Persists via `saveUserPreferences(...)`.

## 7. `SavedVendorsModal.tsx`
- **Props** (`SavedVendorsModalProps`, internal): `{ visible: boolean; savedVendors: any[]; onClose: () => void; onVendorRemoved: (vendorId: string) => void }`
- **Behavior**: Searchable/category-filterable wishlist; tapping a vendor pushes `/vendor/${id}`, package icon opens `AddToPackageModal`, trash icon opens `ConfirmationModal` and calls `toggleSaveVendorId(...)`.

## 8. `SavedPackagesModal.tsx`
- **Props** (`SavedPackagesModalProps`, internal): `{ visible: boolean; onClose: () => void; onSelectPackage?: (pack: any) => void }`
- **Behavior**: Displays `SAVED_PACKAGES_DATA` (`Heritage Palace & Feast Bundle`, `Couture Sangeet & Visuals Suite`) via `PackageCard`; `"Request Quotes"` closes modal and navigates to `/(tabs)/budget` with `eventType`, `city`, `guestCount`, `budget` params.

## 9. `SavedLocationsModal.tsx`
- **Props** (`SavedLocationsModalProps`, internal): `{ visible: boolean; onClose: () => void }`
- **Behavior**: Reads `fetchSavedLocations()`, highlights active city from `getSelectedLocation()`, switches active city via `setSelectedLocation(loc.city, loc.state)`, adds locations via `addSavedLocation(...)`, and deletes via `ConfirmationModal` + `removeSavedLocation(...)`.

## 10. `EnquiriesModal.tsx`
- **Props** (`EnquiriesModalProps`, internal): `{ visible: boolean; inquiries: EventInquiry[]; onClose: () => void }`
- **Behavior**: Filter tabs (`'All' | 'Sent' | 'Under Review' | 'Quote Ready' | 'Confirmed'`); renders `InquiryCard` items navigating to `/vendor/${targetId}` or `/(tabs)/budget`.

## 11. `NotificationsModal.tsx`
- **Props** (`NotificationsModalProps`, internal): `{ visible: boolean; onClose: () => void }`
- **Behavior**: Loads/saves 8 boolean toggles (`vendorResponses`, `quoteUpdates`, `eventReminders`, `planningRecommendations`, `partnerOffers`, `pushEnabled`, `smsMarketing`, `emailMarketing`) via `fetchNotificationPreferences()` and `saveNotificationPreferences()`.

## 12. `AccountSecurityModal.tsx`
- **Props** (`AccountSecurityModalProps`, internal): `{ visible: boolean; profile: CustomerProfile; onClose: () => void }`
- **Behavior**: Displays masked phone/email and triggers informational `Alert.alert` dialogs for password reset, data export, and privacy controls.

## 13. `ConciergeModal.tsx`
- **Props** (`ConciergeModalProps`, internal): `{ visible: boolean; onClose: () => void }`
- **Behavior**: Displays advisory hours (`9:00 AM – 9:00 PM IST`), toll-free helpline (`1800 200 4500`), and callback request form (`Vendor Discovery`, `Multi-Day Itinerary`, `Quote Review`).

## 14. `ReportVendorModal.tsx`
- **Props** (`ReportVendorModalProps`, internal): `{ visible: boolean; onClose: () => void }`
- **Behavior**: Form with vendor business name, 6 `ISSUE_CATEGORIES`, detailed description, and `Alert.alert` confirmation before logging a Trust & Safety report.

## 15. `LegalInfoModal.tsx`
- **Props** (`LegalInfoModalProps`, internal): `{ visible: boolean; onClose: () => void }`
- **Behavior**: Static trust, partner verification, pricing transparency, and privacy overview (`Version 1.0.0`, `© 2026 Vellure Technologies Pvt. Ltd.`).

## 16. `DeleteAccountModal.tsx`
- **Props** (`DeleteAccountModalProps`, internal): `{ visible: boolean; onClose: () => void; onAccountDeleted: () => void }`
- **Behavior**: Requires typing `DELETE` (case-insensitive) to enable `"Delete Permanently"`, then invokes `onAccountDeleted()`.

**Shared city selector:** EditProfileModal and SavedLocationsModal use VellureCityField; the state comes from the selected city rather than arbitrary typed text. Existing forms still own persistence.

Celebration interests now use API-backed VellureCelebrationPill and active catalogue options, with no default event or faith selected. Other preference dimensions retain their existing controls.
