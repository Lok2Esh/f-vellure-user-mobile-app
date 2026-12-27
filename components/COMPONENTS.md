# Components Directory Index (`components/`)

Master directory index and root template helper reference for `components/`.

---

## Root Files (`components/*.tsx`, `components/*.ts`)

| File | Exports | Description |
| :--- | :--- | :--- |
| `Themed.tsx` | `TextProps`, `ViewProps`, `useThemeColor(props, colorName)`, `Text`, `View` | Light/dark theme wrappers backed by `constants/Colors.ts` and `useColorScheme`. |
| `StyledText.tsx` | `MonoText(props: TextProps)` | Renders `Themed.Text` with `fontFamily: 'SpaceMono'`. |
| `ExternalLink.tsx` | `ExternalLink(props)` | Wraps `expo-router` `Link`; opens external URLs via `WebBrowser.openBrowserAsync` on native and `target="_blank"` on web. |
| `EditScreenInfo.tsx` | `default EditScreenInfo({ path })` | Expo starter template helper displaying file path and Expo reload link. |
| `useColorScheme.ts` | `useColorScheme(): 'light' \| 'dark'` | Wraps React Native `useColorScheme`, defaulting anything non-`'dark'` to `'light'`. |
| `useColorScheme.web.ts` | `useColorScheme()` | Web SSR-safe override always returning `'light'`. |
| `useClientOnlyValue.ts` | `useClientOnlyValue<S, C>(server, client)` | Native implementation immediately returning `client`. |
| `useClientOnlyValue.web.ts` | `useClientOnlyValue<S, C>(server, client)` | Web SSR-safe hook returning `server` during SSR and `client` after mount (`useEffect`). |

---

## Component Subfolders

- [UI Primitives & Shared Controls (`components/ui/UI.md`)](ui/UI.md) — 33 files: `VellureControls`, `VellureText`, `VellureCard`, `VellureBadge`, `VellureChoiceList`, `VellureInputField`, `FormDropdown`, `FormInput`, `LuxuryLayout`, `FloralCanvas`, `LuxuryArtwork`, `CalendarModal`, `CityPickerModal`, `CelebrationTypePickerModal`, `ConfirmationModal`, `ConversationalAiInput`, `ImageCollage`, `ImageGalleryViewer`, `PriceDisplay`, `RatingDisplay`, `VerifiedBadge`, `SectionHeader`, `InfoCard`, `PackageCard`, `InquiryCard`, `ActivityItemRow`, `MetricStatCard`, `EmptyStateCard`, `SkeletonLoader`, `AuthShell`, `AuthFields`, `DetailExperience`, `PrimaryButton`, `SearchFilterButton`, `index.ts`.
- [Budget & AI Planner (`components/budget/BUDGET.md`)](budget/BUDGET.md) — 16 files: `BudgetAllocationMatrix`, `AiInterpretationCard`, `VenueChoices`, `QuickValidationSheet`, `AiPlannerPackagesSection`, `PlannerEvidenceCard`, `AiVendorRecommendations`, `AiCuratedBundles`, `AiPackageDetailModal`, `hooks/useAiPackageDetails`, and 6 `subcomponents/`.
- [Vendor Directory & Profiles (`components/vendor/VENDOR.md`)](vendor/VENDOR.md) — 15 files: `VendorCard`, `LocalVendorDetail`, `VendorCompareTray`, `VendorComparisonModal`, `ExploreFilterModal`, `ExploreEmptyState`, `AddVendorToPlanModal`, `VendorServiceCatalog`, `VendorOfferingsSection`, `VendorWorkHistory`, `WorkHistoryDetailModal`, `VendorPackSection`, `VendorPackCard`, `VendorPackDetailModal`, `VendorServiceCard`.
- [Event Plans Workspace (`components/plans/PLANS.md`)](plans/PLANS.md) — 8 files: `PlansHeader`, `ActivePlanHero`, `PlanCard`, `AttentionCard`, `NewPlanModal`, `PlanWorkspaceModal`, `AddServiceSheet`, `QuoteComparisonModal`.
- [Profile & Account (`components/profile/PROFILE.md`)](profile/PROFILE.md) — 16 files: `ProfileHeader`, `ProfileSection`, `ActiveEventSnapshotCard`, `ActivitySummaryGrid`, `EditProfileModal`, `EventPreferencesModal`, `SavedVendorsModal`, `SavedPackagesModal`, `SavedLocationsModal`, `EnquiriesModal`, `NotificationsModal`, `AccountSecurityModal`, `ConciergeModal`, `ReportVendorModal`, `LegalInfoModal`, `DeleteAccountModal`.
- [Local Marketplace Pilot (`components/marketplace/MARKETPLACE.md`)](marketplace/MARKETPLACE.md) — 10 files + smoke script: `CustomerMarketplace`, `MarketplaceHome`, `VendorDirectory`, `PilotCatalog`, `ListingCarousel`, `PilotPlanner`, `PilotRequests`, `WeddingJourney`, `EventWorkspace`, `PilotControls`, `vendor-directory-smoke.cjs`.
- [Home Discovery (`components/home/HOME.md`)](home/HOME.md) — `HomeDiscovery.tsx` (`HomePlanningHero`, `HomeOccasions`, `HomeWeddingSpotlight`).
- [Inquiry & Broadcast Modals (`components/inquiry/INQUIRY.md`)](inquiry/INQUIRY.md) — `EventInquiryModal.tsx`, `PackageAvailabilityBroadcastModal.tsx`.
- [Invitation Canvas (`components/invitation/INVITATION.md`)](invitation/INVITATION.md) — `InvitationCanvas.tsx`.
- [Custom Package Modal (`components/package/PACKAGE.md`)](package/PACKAGE.md) — `AddToPackageModal.tsx`.
