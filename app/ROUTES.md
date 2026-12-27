# App Routes & Navigation (`app/`)

All routes use **Expo Router** (`~6.0.23`, `typedRoutes: true`, scheme `vellure://`) with root configuration in [`app/_layout.tsx`](./_layout.tsx).

---

## 1. Root Shell, Providers, and Error/HTML Files

### [`app/_layout.tsx`](./_layout.tsx)
- **Exports**:
  - `export { ErrorBoundary } from 'expo-router'`
  - `export const unstable_settings = { initialRouteName: '(tabs)' }`
  - `export default function RootLayout()`
- **Side effects & Fonts**:
  - Calls `SplashScreen.preventAutoHideAsync()` at module load, and `SplashScreen.hideAsync()` once fonts are loaded.
  - Loads 4 local font assets via `useFonts`:
    - `SpaceMono` (`../assets/fonts/SpaceMono-Regular.ttf`)
    - `PlexSans` (`../assets/fonts/PlexSans.ttf`)
    - `PlexSansMedium` (`../assets/fonts/PlexSansMedium.ttf`)
    - `PlexSerif` (`../assets/fonts/PlexSerif.ttf`)
- **Provider Hierarchy**:
  - `<GluestackUIProvider config={config}>` (from `../gluestack-ui.config`)
  - `<ThemeProvider value={navigationTheme}>` (from `@react-navigation/native`, builds `DefaultTheme` / `DarkTheme` using `getTheme(colorScheme).colors`: `background: colors.cream`, `card: colors.surfaceCard`, `text: colors.textPrimary`, `primary: colors.primary`, `border: colors.borderLight`)
  - `<Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.cream }, animation: 'slide_from_right' }}>`
    - `<Stack.Screen name="(tabs)" options={{ headerShown: false }} />`
    - `<Stack.Screen name="modal" options={{ presentation: 'modal' }} />`

### [`app/+html.tsx`](./+html.tsx)
- **Export**: `export default function Root({ children }: { children: React.ReactNode })`
- Web static HTML shell: sets `lang="en"`, `meta` viewport (`width=device-width, initial-scale=1, shrink-to-fit=no`), `<ScrollViewStyleReset />`, and responsive `<style>` setting light/dark `body` background (`#fff` / `#000` via `prefers-color-scheme: dark`).

### [`app/+not-found.tsx`](./+not-found.tsx)
- **Export**: `export default function NotFoundScreen()`
- Sets `<Stack.Screen options={{ title: 'Oops!' }} />` and renders a `<Link href="/">` ("Go to home screen!").

### [`app/modal.tsx`](./modal.tsx)
- **Export**: `export default function ModalScreen()`
- Default Expo starter modal screen rendering `EditScreenInfo` (`path="app/modal.tsx"`) and `StatusBar`.

---

## 2. Primary Navigation & Auth/Onboarding Flows

```text
/launch ──► /onboarding ──► /auth/welcome
                              ├──► /auth/sign-in ──────────► /(tabs)
                              ├──► /auth/create-account ───► /auth/otp ──► /event-setup ──► /event-created ──► /(tabs)
                              ├──► /auth/forgot-password ──► /auth/otp
                              └──► Continue as guest ──────► /(tabs)

Initial Stack Entry: /(tabs)  [via unstable_settings.initialRouteName = '(tabs)']
```

- **Auth Guard Note**: There is no hard auth redirect blocking `/(tabs)`. Guest mode is first-class; `app/(tabs)/profile.tsx` treats `id === 'guest_user'` as an unauthenticated/guest profile and strips prototype phone/email/verified flags.
- **Dual-Path Branching**:
  - `/(tabs)/budget` (`BudgetScreen`) adapts to the local pilot API (`127.0.0.1:4100`) via `services/customerPlanner.ts` (`generateBudgetMatch`), using `createLocalBudgetPlan` for the informational radial breakdown.
  - `/(tabs)/vendors` (`VendorsScreen`) switches between the local approved-service catalogue (`loadLocalVendorCatalogue()` from port `4100` when `localVendorCatalogueEnabled()` is `true`: `__DEV__ && Platform.OS === 'web' && http: && port === '8081' && localhost/127.0.0.1`) and the legacy `services/api.ts` catalogue (`fetchVendorsData`, port `3000`).
  - `/vendor/[id]` (`VendorDetailsScreen`) renders `LocalVendorDetail` ONLY when `params.id && params.source === 'local' && localVendorCatalogueEnabled()`; otherwise renders `LegacyVendorDetails` (`fetchPublicVendorById`).
  - `/bookings` (`BookingsScreen`) reads the shared local pilot customer session (`customerPilot.session()`) and request history (`customerPilot.requests(token)`). `/booking-detail` and `/payment-detail` redirect to `/bookings`.
  - `/marketplace-pilot` is a standalone dev/test route wrapping `CustomerMarketplace` (`components/marketplace/CustomerMarketplace.tsx`).

---

## 3. Bottom Tab Routes (`app/(tabs)/`)

### [`app/(tabs)/_layout.tsx`](./(tabs)/_layout.tsx)
- **Export**: `export default function TabLayout()`
- Configures `<Tabs>` (`headerShown: false`, floating/bottom bar height `67 + insets.bottom`, `tabBarActiveTintColor: colors.primary`, `tabBarInactiveTintColor: colors.textMuted`, `tabBarStyle` using `colors.surface` and `colors.borderLight`):
  1. `index` — title `'Home'`, label `'Home'`, icon `Home`
  2. `budget` — title `'budget'`, label `'Plan'`, icon `CalendarDays`
  3. `vendors` — title `'Vendors'`, label `'Vendors'`, icon `Compass`
  4. `plans` — title `'Saved'`, label `'Saved'`, icon `Heart`
  5. `profile` — title `'More'`, label `'More'`, icon `UserRound`
  6. `two` — **hidden** (`href: null`), title `'Tab Two'`

### [`app/(tabs)/index.tsx`](./(tabs)/index.tsx) — `HomeScreen`
- **Design**: Approved Atelier editorial home (`LuxuryScreen decorated={false} backgroundColor={a.background}`).
- **Data & Stores**: Subscribes to `subscribeSelectedLocation` (`services/locationStore.ts`); loads `fetchActiveEventPlan()` (`services/api.ts`) on `useFocusEffect`.
- **Features**:
  - Top bar: Selected-city trigger opening `CityPickerModal` + notification bell button (`/notifications`).
  - Returning users with an active plan see their active event summary & countdown first; otherwise renders `HomePlanningHero` and `HomeOccasions`.
  - 4 primary planning tiles: `Budget -> /(tabs)/budget`, `Guests -> /guests`, `Checklist -> /checklist`, `Bookings -> /bookings`.
  - 7 `tools` rows linking to `/invitations`, `/(tabs)/vendors`, `/timeline`, `/messages`, `/package-builder`, `/celebration-studio`, `/settings`.
  - Bottom spotlight (`HomeWeddingSpotlight`).
  - `startPlan(prompt)` routes to `/(tabs)/budget` with `{ prompt, city }` query params (without auto-submitting the AI request).

### [`app/(tabs)/budget.tsx`](./(tabs)/budget.tsx) — `BudgetScreen` ("Plan with AI")
- **Query Params**: `prompt`, `eventType`, `city`, `guestCount`, `budget`, `budgetMin`, `budgetMax`, `theme`, `services` (all optional strings via `useLocalSearchParams`).
- **Features & Components**:
  - Uses a plain Atelier background, shared BrandWordmark, ConversationalAiInput (Petal composer), VenueChoices, AiInterpretationCard, BudgetAllocationMatrix (Veridian segmented radial budget map and expandable service scope), AiPlannerPackagesSection, and QuickValidationSheet.
  - Calls `generateBudgetMatch` (`services/api.ts` -> `services/customerPlanner.ts`, handles `PlannerRequestError`) and `parseNaturalLanguagePrompt` (`services/aiParser.ts`).
  - Maintains the structured brief across Hinglish/short follow-ups; Home prefill does not auto-submit. A completed estimate shows the resolved prompt in the composer; questions and errors retain conversation cards. Budget total and service rows come from the real local pilot response.
  - Saves/converts plans via `createNewPlan` and navigates to `/(tabs)/plans`.

### [`app/(tabs)/vendors.tsx`](./(tabs)/vendors.tsx) — `VendorsScreen`
- **Query Params**: `category`, `eventType`, `city`.
- **Dual Data Path**:
  - Local dev preview (`localVendorCatalogueEnabled()`): loads `loadLocalVendorCatalogue()` (`services/vendorCatalogue.ts`).
  - Default/legacy path: calls `fetchVendorsData`, `fetchCitiesData`, `fetchPublicCategories('SERVICE')`, `fetchEventServicesMap()`.
- **Features & Components**:
  - Strict city filtering via `locationStore`, `EVENT_SERVICES_MAP`, 250ms debounced search, category & price filter chips, `ExploreFilterModal`, `VendorComparisonModal` (`allowCustomPackage={!localVendorCatalogueEnabled()}`), `VendorCompareTray`, `CityPickerModal`, `EventInquiryModal`.
  - Floating custom package bar navigating to `/custom-package`.
  - Vendor card tap navigates to `/vendor/[id]` (attaching `source: 'local'` and optional `request: '1'` when `catalogueSource === 'local'`).

### [`app/(tabs)/plans.tsx`](./(tabs)/plans.tsx) — `MyPackagesScreen` ("Saved")
- **Filter Tabs**: `'ALL' | 'ACTIVE' | 'DRAFTS' | 'CURATED' | 'INQUIRIES'`.
- **Data & Stores**: Subscribes to `subscribeAllCustomPackages` (`services/customPackageStore.ts`); fetches `fetchVendorPacks` and `fetchEventInquiries` (`services/api.ts`).
- **Components & Navigation**: `PackageAvailabilityBroadcastModal`, `EventInquiryModal`, `ConfirmationModal`. Navigates to `/custom-package?id=...`, `/package/[id]`, `/(tabs)/vendors`.

### [`app/(tabs)/profile.tsx`](./(tabs)/profile.tsx) — `ProfileScreen` ("More")
- **Data**: Fetches `fetchCustomerProfile()`, `fetchActiveEventPlan()`, `fetchEventInquiries()`, `fetchSavedVendorIds()`, `fetchVendorsData()`.
- **Guest Privacy Guard**: When `prof.id === 'guest_user'`, clears/strips default prototype phone, email, and verified flags.
- **Components & Modals**: `ProfileHeader`, `ActiveEventSnapshotCard`, `ActivitySummaryGrid`, 6 `ProfileSection` groups, `ConfirmationModal`, and 12 modals (`EditProfileModal`, `EventPreferencesModal`, `SavedLocationsModal`, `NotificationsModal`, `ConciergeModal`, `ReportVendorModal`, `LegalInfoModal`, `AccountSecurityModal`, `DeleteAccountModal`, `EnquiriesModal`, `SavedVendorsModal`, `SavedPackagesModal`).

### [`app/(tabs)/two.tsx`](./(tabs)/two.tsx) — `TabTwoScreen`
- Hidden (`href: null`) Expo starter tab rendering `EditScreenInfo`.

---

## 4. Auth & Onboarding Routes (`app/auth/` + root onboarding)

| Route | File | Export | Flow / Action |
|---|---|---|---|
| `/launch` | [`app/launch.tsx`](./launch.tsx) | `LaunchScreen` | Entry splash screen -> `router.push('/onboarding')` |
| `/onboarding` | [`app/onboarding.tsx`](./onboarding.tsx) | `OnboardingScreen` | 4-slide pager -> `router.replace('/auth/welcome')` |
| `/auth/welcome` | [`app/auth/welcome.tsx`](./auth/welcome.tsx) | `WelcomeScreen` | Sign In -> `/auth/sign-in`; Create account -> `/auth/create-account`; Guest -> `/(tabs)` |
| `/auth/sign-in` | [`app/auth/sign-in.tsx`](./auth/sign-in.tsx) | `SignInScreen` | Forgot -> `/auth/forgot-password`; Sign In -> `/(tabs)`; Register -> `/auth/create-account`; social UI buttons |
| `/auth/create-account` | [`app/auth/create-account.tsx`](./auth/create-account.tsx) | `CreateAccountScreen` | Submits registration form -> `/auth/otp` |
| `/auth/forgot-password` | [`app/auth/forgot-password.tsx`](./auth/forgot-password.tsx) | `ForgotPasswordScreen` | Requests reset code -> `/auth/otp` |
| `/auth/otp` | [`app/auth/otp.tsx`](./auth/otp.tsx) | `OtpScreen` | 4-digit auto-advancing OTP inputs -> `/event-setup` |
| `/event-setup` | [`app/event-setup.tsx`](./event-setup.tsx) | `EventSetupScreen` | 3-step event wizard (`Details`, `Preferences`, `Review`) -> `router.replace('/event-created')` |
| `/event-created` | [`app/event-created.tsx`](./event-created.tsx) | `EventCreatedScreen` | Confirmation summary -> `router.replace('/(tabs)')` |

---

## 5. Vendor & Package Detail Routes

### [`app/vendor/[id].tsx`](./vendor/[id].tsx) — `VendorDetailsScreen`
- **Query Params**: `id?: string`, `source?: string`, `request?: string`.
- **Dual Branching**:
  - Local mode (`params.id && params.source === 'local' && localVendorCatalogueEnabled()`): renders `<LocalVendorDetail key={params.id} id={params.id} openRequest={params.request === '1'} />` (`components/vendor/LocalVendorDetail.tsx`).
  - Legacy mode: renders `LegacyVendorDetails` calling `fetchPublicVendorById`.
- **Legacy Detail Tabs**: `'Previous Works' | 'About' | 'Services' | 'Packages' | 'Reviews' | 'Policies'`.
- **Components**: `VendorWorkHistory`, `VendorServiceCatalog`, `EventInquiryModal`, `AddVendorToPlanModal`, `AddToPackageModal`, `CalendarModal`.

### [`app/package/[id].tsx`](./package/[id].tsx) — `PackageDetailsScreen`
- **Query Params**: `id?: string`, `title?: string`, `price?: string`, `city?: string`, `eventType?: string`, `guestCount?: string`.
- Displays curated package breakdown and opens `EventInquiryModal` or `AddVendorToPlanModal`.

### [`app/custom-package.tsx`](./custom-package.tsx) — `CustomPackageScreen`
- **Query Params**: `id?: string` (defaults to active custom package in `customPackageStore`).
- **Stores & API**: `getPackageById`, `getCustomPackage`, `subscribeAllCustomPackages`, `updateCustomPackageSettings`, `removeVendorFromCustomPackage`, `deleteCustomPackage`, `clearCustomPackage`, `getCategoryBudget`, `updateCategoryBudget`, `duplicateCustomPackage`, `savePackageAsDraft`, `fetchVendorsData`, `isVendorInCity`.
- **Modals**: `EventInquiryModal`, `PackageAvailabilityBroadcastModal`, `ConfirmationModal`, `CityPickerModal`, `CalendarModal`.

### [`app/package/custom.tsx`](./package/custom.tsx)
- Re-exports `CustomPackageScreen` from `../custom-package` so both `/custom-package` and `/package/custom` resolve identically.

### [`app/package-builder.tsx`](./package-builder.tsx) — `PackageBuilderScreen`
- Interactive tier builder using `createLocalBudgetPlan` (`'essential' | 'signature' | 'luxury'`) and `createNewCustomPackage`, then navigates via `router.replace({ pathname: '/custom-package', params: { id: created.id } })`.

---

## 6. Planning Tools, Bookings, & Utility Routes

| Route | File | Export | Key Details & Dependencies |
|---|---|---|---|
| `/bookings` | [`app/bookings.tsx`](./bookings.tsx) | `BookingsScreen` | Uses `customerPilot.session()` + `customerPilot.requests(token)` (port `4100`). Tabs: `'Confirmed' \| 'Requests' \| 'Payments'`. Shows agreed or listed price and simulated payment reference (`Test mode. No money was charged.`). Links to `/(tabs)/vendors`. |
| `/booking-detail` | [`app/booking-detail.tsx`](./booking-detail.tsx) | default component | `<Redirect href="/bookings" />` |
| `/payment-detail` | [`app/payment-detail.tsx`](./payment-detail.tsx) | default component | `<Redirect href="/bookings" />` |
| `/checklist` | [`app/checklist.tsx`](./checklist.tsx) | `ChecklistScreen` | Filter tabs `'All Tasks' \| 'In Progress' \| 'Completed'`, 6 initial tasks, opens `/task-detail`. |
| `/task-detail` | [`app/task-detail.tsx`](./task-detail.tsx) | default component | Renders `<DetailExperience kind="task" />` (`components/DetailExperiences.tsx` / `components/`). |
| `/guests` | [`app/guests.tsx`](./guests.tsx) | `GuestsScreen` | Tabs `'All Guests' \| 'RSVP Status' \| 'Groups'`, search input, summary stats (`248 Total`, `180 Confirmed`, `42 Awaiting`, `26 Declined`), opens `/guest-detail`. |
| `/guest-detail` | [`app/guest-detail.tsx`](./guest-detail.tsx) | default component | Renders `<DetailExperience kind="guest" />`. |
| `/timeline` | [`app/timeline.tsx`](./timeline.tsx) | `TimelineScreen` | Day tabs `'Mehendi' \| 'Sangeet' \| 'Wedding' \| 'Reception'` and event schedule list. |
| `/invitations` | [`app/invitations.tsx`](./invitations.tsx) | `InvitationsScreen` | Full AI invitation studio using `generateInvitation`, `generateInvitationFromBackend`, `partialRegenerateFromBackend` (`services/invitationGenerator.ts`), `InvitationCanvas`, 10 `EVENT_TYPES`, 6 `TONE_OPTIONS`, 5 `LAYOUT_OPTIONS`, 8 `MOTIF_OPTIONS`, tabs `'Design' \| 'Wording' \| 'AI Intelligence' \| 'Quality Review'`, native `Share.share`. |
| `/messages` | [`app/messages.tsx`](./messages.tsx) | `MessagesScreen` | Static conversation list navigating to `/chat`. |
| `/chat` | [`app/chat.tsx`](./chat.tsx) | `ChatScreen` | Static chat thread UI (`Priya Events & Decor`) with message composer. |
| `/notifications` | [`app/notifications.tsx`](./notifications.tsx) | `NotificationsScreen` | Filter `'All' \| 'Planning' \| 'Messages'`, navigates to `/chat`, `/bookings`, `/(tabs)/budget`, `/checklist`. |
| `/search` | [`app/search.tsx`](./search.tsx) | `SearchScreen` | Global search UI with trending/recent chips routing to `/(tabs)/vendors`. |
| `/settings` | [`app/settings.tsx`](./settings.tsx) | `SettingsScreen` | Account/preference items, switches, log out action (`router.replace('/auth/welcome')`). |
| `/states` | [`app/states.tsx`](./states.tsx) | `StatesScreen` | Interactive state gallery showcasing `'Loading' \| 'Empty' \| 'No Results' \| 'Error' \| 'Success'`. |
| `/celebration-studio` | [`app/celebration-studio.tsx`](./celebration-studio.tsx) | `CelebrationStudioScreen` | 5-variant interactive studio (`concierge \| stories \| compare \| builder \| journey`) backed by `celebrationStudioStore.ts`, sub-views `home \| detail \| saved \| explore \| more`, `packageOptions` (`essential`, `signature`, `evening`), and `Modal` sheets (`brief \| swap \| request \| ready`). |
| `/marketplace-pilot` | [`app/marketplace-pilot.tsx`](./marketplace-pilot.tsx) | default component | Thin wrapper rendering `<CustomerMarketplace />` (`components/marketplace/CustomerMarketplace.tsx`). |

**Customer selection pattern:** Celebration Studio uses shared VellureCityField/VellureDateField in its brief. Invitation editor city uses the shared city selector (one selected city/state string); invitation date is selected by shared VellureDateField and formatted for printed wording.

- /theme-gallery-preview (development review only, redirects in production): five photo composition previews using actual backend catalogue; Storyboard selected for actual customer gallery.
- Main event, plan, package, enquiry, invitations and location forms use shared date/city/celebration/theme fields as applicable. No fake user-entered category or city options.
