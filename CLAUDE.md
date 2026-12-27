# CLAUDE.md — Vellure Customer Mobile App (`f-vellure-user-mobile-app`)

Certified AI workspace guide for Claude, Codex, Gemini, and ChatGPT. Always consult these docs instead of re-reading entire source trees.

---

## 1. Tech Stack & Project Overview

- **Framework**: Expo (`~54.0.0`), Expo Router (`~6.0.23`, `experiments.typedRoutes: true`, scheme `vellure://`), React (`19.1.0`), React Native (`0.81.5`), TypeScript (`~5.9.2`, `strict: true`, path alias `@/* -> ./*`).
- **Styling & UI**: NativeWind (`^4.2.3`) + Tailwind (`^3.3.2`, `corePlugins.preflight: false`), Gluestack UI (`^1.1.73`, configured in `gluestack-ui.config.ts`), `lucide-react-native`, `react-native-svg`, `react-native-reanimated`, `react-native-calendars`, `react-native-ui-datepicker`, `dayjs`.
- **Fonts**: Local `.ttf` assets in `assets/fonts/` (`PlexSerif`, `PlexSans`, `PlexSansMedium`, `SpaceMono`), loaded via `useFonts` in [`app/_layout.tsx`](./app/_layout.tsx).

---

## 2. Commands, Ports & Verification

Run commands inside `c:\Users\Acer\Desktop\work\Vellure\f-vellure-user-mobile-app`:

- **Web dev preview (loopback port `8081`)** — PowerShell:
  ```powershell
  $env:EXPO_OFFLINE='1'; $env:EXPO_NO_TELEMETRY='1'; npx expo start --web --port 8081
  ```
- **Standard npm scripts (`package.json`)**:
  - `npm start` (`expo start`), `npm run web` (`expo start --web`), `npm run android`, `npm run ios`
  - `npm run test:planner` — runs planner & invitation unit tests (`node --test scripts/planner-parser.test.cjs scripts/invitation-generator.test.cjs`)
- **Typecheck**:
  ```powershell
  npx tsc --noEmit --incremental false
  ```
- **Design tokens & color compliance** (required after any CSS/color work):
  ```powershell
  node design-system/generate-colors.mjs
  node design-system/generate-colors.mjs --check
  node design-system/check-colors.mjs
  ```
- **Backend Ports**:
  - **Local Pilot API (`127.0.0.1:4100` / `localhost:4100`)**: Used by `services/marketplacePilot.ts`, `services/customerPlanner.ts`, `services/vendorCatalogue.ts`, and `app/bookings.tsx`.
  - **Legacy API (`<host>:3000/api`)**: Used by `services/api.ts` and `services/invitationGenerator.ts` (`/api/v1/invitations/*`).

---

## 3. Dual Data Path & Preview Rules

1. **Plan with AI (`app/(tabs)/budget.tsx`)** calls `generateBudgetMatch` (`services/api.ts` -> `services/customerPlanner.ts` -> port `4100` `/api/planner`) for grounded catalogue results, paired with `createLocalBudgetPlan()` (`services/localBudgetPlanner.ts`) for the informational radial breakdown (`BudgetAllocationMatrix`). Never silently treat estimates as live vendor prices or restore fallback vendor tiers.
2. **Vendors Tab (`app/(tabs)/vendors.tsx`)** checks `localVendorCatalogueEnabled()` (`services/vendorCatalogue.ts`), which returns `true` ONLY when `__DEV__ && Platform.OS === 'web' && http: && port === '8081' && hostname in ['localhost', '127.0.0.1']`. In that preview, it reads approved services from port `4100` (`loadLocalVendorCatalogue()`). Outside that exact dev preview, it uses `services/api.ts` (port `3000`).
3. **Vendor Details (`app/vendor/[id].tsx`)** renders `LocalVendorDetail` ONLY when `params.source === 'local' && localVendorCatalogueEnabled()`. The `?source=local` query param alone never enables local mode.
4. **Bookings (`app/bookings.tsx`)** reads live shared pilot request/payment records from port `4100`. `/booking-detail` and `/payment-detail` redirect to `/bookings`.
5. **Local Marketplace Pilot (`app/marketplace-pilot.tsx`)** is a standalone dev/test workspace (`CustomerMarketplace`), separate from the Atelier editorial home (`app/(tabs)/index.tsx`).

---

## 4. UI, Token & Privacy Constraints

- **No raw hex or `rgb()`/`rgba()` literals** in `.ts`/`.tsx` under `app/`, `components/`, `constants/`, or `services/` (`check-colors.mjs` enforces this). Edit semantic tokens in `global.css`, regenerate `design-system/colors.generated.ts`, and consume via `constants/theme.ts` (`colors`, `atelierColors`, `designColors`).
- **Reuse shared controls**: Use `VellureControls` (`VellureButton`, `VellureTextInput`, `VellureSwitch`, `VellureCheckbox`, `VellureFieldTrigger`), `LuxuryLayout`, `FloralCanvas`, `VenueChoices`, and `QuickValidationSheet`.
- **Non-interactive decoration**: `FloralCanvas` uses `pointerEvents="none"` and `accessibilityElementsHidden`. Keep `decorated={false}` on Atelier Home (`app/(tabs)/index.tsx`).
- **Home shortcuts**: Routing from Home (`startPlan`) pre-fills the `budget.tsx` composer with `{ prompt, city }`; do NOT auto-submit to the backend on mount.
- **Privacy & Simulation Guardrails**:
  - `app/(tabs)/profile.tsx` strips prototype phone/email/verified flags when `profile.id === 'guest_user'`; `ProfileHeader` masks phone/email.
  - All local pilot payments use `paymentMode: 'simulated'` ("Test mode. No money was charged."); pilot customer sessions live in memory only.
  - `PlanWorkspaceModal` notes and `EventWorkspace` drafts are customer-local (`localStorage`).

---

## 5. Navigation Summary

- **5 Visible Bottom Tabs (`app/(tabs)/_layout.tsx`)**:
  - `index` (`Home`) · `budget` (`Plan`) · `vendors` (`Vendors`) · `plans` (`Saved`) · `profile` (`More`) · + hidden `two` (`href: null`)
- **Primary Secondary Routes**:
  - Auth & Setup: `/launch` -> `/onboarding` -> `/auth/welcome` -> `/auth/sign-in` | `/auth/create-account` | `/auth/forgot-password` -> `/auth/otp` -> `/event-setup` -> `/event-created`
  - Details & Builders: `/vendor/[id]`, `/package/[id]`, `/custom-package`, `/package/custom`, `/package-builder`, `/celebration-studio`, `/invitations`
  - Planning & Account: `/bookings`, `/checklist` (`/task-detail`), `/guests` (`/guest-detail`), `/timeline`, `/messages`, `/chat`, `/notifications`, `/search`, `/settings`, `/states`, `/marketplace-pilot`

---

## 6. Certified Memory Documentation Map

- [`COMPONENTS.md`](./COMPONENTS.md) — Preserved architecture/acceptance rules + master documentation index
- [`FUNCTIONS.md`](./FUNCTIONS.md) — All utilities, hooks, parsers, INR/date formatters, calculations, and stores
- [`THEMES_AND_FORMATS.md`](./THEMES_AND_FORMATS.md) — `global.css`, Tailwind, Gluestack, fonts, tokens, INR/paise, Indian dates/cities/celebrations
- [`app/ROUTES.md`](./app/ROUTES.md) — All 41 screens, providers, query params, redirects, and route flows
- [`services/SERVICES.md`](./services/SERVICES.md) — All 10 service files (`api.ts`, `marketplacePilot.ts`, `customerPlanner.ts`, `vendorCatalogue.ts`, `aiParser.ts`, `localBudgetPlanner.ts`, `customPackageStore.ts`, `locationStore.ts`, `celebrationStudioStore.ts`, `invitationGenerator.ts`)
- [`constants/CONSTANTS.md`](./constants/CONSTANTS.md) — `Colors.ts`, `theme.ts`, `eventTypes.ts`, `plannerServices.ts`, `services.tsx`
- [`design-system/DESIGN_SYSTEM.md`](./design-system/DESIGN_SYSTEM.md) — `generate-colors.mjs`, `check-colors.mjs`, `colors.generated.ts`
- [`components/COMPONENTS.md`](./components/COMPONENTS.md) — Root `components/*.tsx` helpers + subfolder index:
  - [`components/ui/UI.md`](./components/ui/UI.md)
  - [`components/budget/BUDGET.md`](./components/budget/BUDGET.md)
  - [`components/vendor/VENDOR.md`](./components/vendor/VENDOR.md)
  - [`components/plans/PLANS.md`](./components/plans/PLANS.md)
  - [`components/profile/PROFILE.md`](./components/profile/PROFILE.md)
  - [`components/marketplace/MARKETPLACE.md`](./components/marketplace/MARKETPLACE.md)
  - [`components/home/HOME.md`](./components/home/HOME.md)
  - [`components/inquiry/INQUIRY.md`](./components/inquiry/INQUIRY.md)
  - [`components/invitation/INVITATION.md`](./components/invitation/INVITATION.md)
  - [`components/package/PACKAGE.md`](./components/package/PACKAGE.md)
- [`MARKETPLACE.md`](./MARKETPLACE.md) & [`VISUAL_REVIEW.md`](./VISUAL_REVIEW.md) — Pilot instructions & Playwright regression suites in `../vellure-backend/local-pilot`
