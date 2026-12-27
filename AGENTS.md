# AGENTS.md — Vellure Customer Mobile App (`f-vellure-user-mobile-app`)

Universal agent reference for this Expo Router / React Native / Web customer application. Read the linked certified-memory docs below before inspecting or editing source files.

---

## 1. Stack & Workspace Facts

- **Stack**: Expo `~54.0.0`, Expo Router `~6.0.23` (`typedRoutes: true`, scheme `vellure://`), React `19.1.0`, React Native `0.81.5`, NativeWind `^4.2.3`, Tailwind `^3.3.2` (`corePlugins.preflight: false`), Gluestack UI `^1.1.73`, TypeScript `~5.9.2` (`strict: true`, `@/*` -> `./*`).
- **Fonts**: `PlexSerif`, `PlexSans`, `PlexSansMedium`, `SpaceMono` bundled in `assets/fonts/` and loaded in [`app/_layout.tsx`](./app/_layout.tsx).
- **Entry Root**: `unstable_settings = { initialRouteName: '(tabs)' }` in [`app/_layout.tsx`](./app/_layout.tsx). Bottom tabs (`app/(tabs)/_layout.tsx`): `Home` (`index`), `Plan` (`budget`), `Vendors` (`vendors`), `Saved` (`plans`), `More` (`profile`), plus hidden `two`.

---

## 2. Commands & Services

Run from `c:\Users\Acer\Desktop\work\Vellure\f-vellure-user-mobile-app`:

| Purpose | Command |
|---|---|
| Web preview (port `8081`, PowerShell) | `$env:EXPO_OFFLINE='1'; $env:EXPO_NO_TELEMETRY='1'; npx expo start --web --port 8081` |
| Planner & invitation unit tests | `npm run test:planner` |
| TypeScript check | `npx tsc --noEmit --incremental false` |
| Regenerate design tokens | `node design-system/generate-colors.mjs` |
| Verify generated tokens | `node design-system/generate-colors.mjs --check` |
| Check for raw color literals | `node design-system/check-colors.mjs` |

- **Local Pilot Backend (`http://127.0.0.1:4100/api`)**: Connected via `services/marketplacePilot.ts`, `services/customerPlanner.ts`, `services/vendorCatalogue.ts`, and `app/bookings.tsx`.
- **Legacy Backend (`http://<host>:3000/api`)**: Connected via `services/api.ts` and `services/invitationGenerator.ts` (`/api/v1/invitations/*`).

---

## 3. Architectural Guardrails & Permissions

1. **Dual Data Path**:
   - `app/(tabs)/budget.tsx` uses `generateBudgetMatch` (`services/customerPlanner.ts` -> port `4100` `/api/planner`) + `createLocalBudgetPlan` (`services/localBudgetPlanner.ts`) for the informational radial chart (`BudgetAllocationMatrix`). Keep catalogue grounding separate from planning estimates.
   - `app/(tabs)/vendors.tsx` and `app/vendor/[id].tsx` only activate the local port-`4100` catalogue when `localVendorCatalogueEnabled()` is `true` (`__DEV__ && Platform.OS === 'web' && http: && port === '8081' && localhost/127.0.0.1`). Query param `?source=local` alone never activates local mode.
   - `app/bookings.tsx` reads shared local pilot customer requests and simulated payment receipts (`Test mode. No money was charged.`); `/booking-detail` and `/payment-detail` redirect to `/bookings`.
2. **Design System Compliance**:
   - Never introduce raw `#hex` or `rgb()`/`rgba()` literals in `.ts`/`.tsx` under `app/`, `components/`, `constants/`, `services/`. Put palette changes in `global.css` and run `node design-system/generate-colors.mjs`.
   - Build controls using `components/ui/VellureControls.tsx`, `LuxuryLayout.tsx`, and `FloralCanvas.tsx` (keep decorative layers non-interactive).
3. **Auth, Privacy & Guest Boundaries**:
   - Guest browsing is permitted directly into `/(tabs)`.
   - When `profile.id === 'guest_user'`, `app/(tabs)/profile.tsx` strips unverified prototype phone/email values; `ProfileHeader` masks sensitive identifiers.
   - Pilot customer tokens stay in memory; checkout is strictly simulated.
4. **Formats**:
   - Pilot/backend values use **paise** (`pricePaise / 100` -> INR); UI uses `en-IN` INR formatting, compact `₹X.XL` Lakhs, and 18% GST in `customPackageStore.ts`.
   - Storage dates use ISO `YYYY-MM-DD`; `QuickValidationSheet` also accepts `DD/MM/YYYY` & `DD-MM-YYYY`. Default city is `'Patiala'`.

---

## 4. Complete Documentation Index

- **Architecture & Rules**: [`COMPONENTS.md`](./COMPONENTS.md) · [`MARKETPLACE.md`](./MARKETPLACE.md) · [`VISUAL_REVIEW.md`](./VISUAL_REVIEW.md)
- **Cross-App References**: [`FUNCTIONS.md`](./FUNCTIONS.md) · [`THEMES_AND_FORMATS.md`](./THEMES_AND_FORMATS.md)
- **Domain Directories**: [`app/ROUTES.md`](./app/ROUTES.md) · [`services/SERVICES.md`](./services/SERVICES.md) · [`constants/CONSTANTS.md`](./constants/CONSTANTS.md) · [`design-system/DESIGN_SYSTEM.md`](./design-system/DESIGN_SYSTEM.md)
- **Components Root & Subfolders**: [`components/COMPONENTS.md`](./components/COMPONENTS.md)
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

## Structured customer inputs
Reuse VellureDateField and VellureCityField from components/ui for date and city selections. No free-text city entry or nested calendar icon controls. The existing CalendarModal and Home CityPickerModal are the shared pickers. Keep fields within their columns; on focus use the subtle Atelier existing-border token, never an external outline or underline. Maintain the relevant module Markdown with behavior and rationale when changing controls.

**Fold form rules:** City, celebration, date and optional event theme open shared selectors; venue remains visible single-choice rows, required services always visible grouped multi-select chips. Fresh manual briefs get a few editable celebration-specific defaults; never override an existing AI/user selection. No independent free-form city/theme controls.

## Purpose-first mobile controls and catalogue ownership (approved)
- The customer product is a **mobile app**, not a website. Browser is only a local QA surface. Verify narrow widths, native safe areas, touch targets, readable IBM Plex typography, content overflow and motion. Home composition stays intact.
- Every field needs a documented reason and wiring to an actual output (budget, recommendation, request, or customer data). Do not present demo/non-functional controls as live. Truly user-authored values (name, budget, guests, free-form AI brief, address, necessary notes) may be text inputs, with semantic validation; search filters cannot create records.
- Reuse one canonical control for a repeated domain: VellureCityField/CityPickerModal, VellureDateField/CalendarModal, VellureCelebrationField/CelebrationTypePickerModal, VellureThemeField/VellureThemeGallery, PlannerServiceChoices. Do not recreate a page-specific equivalent. No raw business option constants in customer selectors. Backend catalogue API is authoritative and loaded at picker opening; inline services load when form opens. Provide loading, empty, retry/error states without invented fallback. Send valid backend IDs/keys and preserve edited selections.
- Catalogue create/update/deactivate/reactivate is admin only, persisted; customer sees active published records, no vendor management scope currently. No live or remote DB migrations/deployment without authorization. Do not claim unimplemented vendor matching or payments work.
- Storyboard approved: four consistently sized photos per event theme, with number, headline, description and order supplied by backend. Images served by backend and DB references editable only by admin. Swipe immediately to next/previous theme with preloaded adjacent images and continuous motion; Cancel preserves old choice; Select commits. Tap a photo to enter a separate same-style image-only viewer; swiping there never changes the selected event theme.
- **Documentation is part of Definition of Done:** In the same change that modifies behavior, update the nearest existing named module Markdown (UI.md, BUDGET.md, PROFILE.md, etc.), and parent index only when component/contract changes. State purpose, reusable interface, source-of-truth, interactions, validation, API contract, limitations and test status. Do not make duplicate COMPONENTS.md files or stale promises; record unfinished work explicitly.

Theme catalogue records must include applicable celebration IDs. Customer picker passes selected backend category ID; changing category clears the old optional style to avoid mismatches. Only admin can change associations; never filter by arbitrary visible label.

Plan idle-state help must use supported backend catalogue data; templates may populate composer only, never submit/guess customer details. Customer explicitly enters guest count and budget; More reuses the existing celebration selector. Reuse FloralCanvas for full-page floral styling, keep decorative work noninteractive and other screens unchanged.

Celebration presentation: reusable icon pills and catalogue-supplied iconKey, group paths and traditions metadata. Discovery filters are optional, default All, and never infer or persist personal religion. General events remain available in every filter; no frontend business-option lists.

Celebration catalogue groups use consistent root typography and nested subheadings through VellureCelebrationGroups. Offer customer-bookable private/home event activities, not generic religious observances or institutional festivals.
