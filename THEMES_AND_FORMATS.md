# Themes, Color Tokens, Fonts & Indian Formats (`THEMES_AND_FORMATS.md`)

Canonical reference for CSS/NativeWind/Gluestack styling, generated design tokens, typography, currency/paise math, and Indian date/city/celebration formatting.

---

## 1. Color Token Pipeline (`global.css` -> `design-system/colors.generated.ts` -> `constants/theme.ts`)

1. **Single Source of Truth**: [`global.css`](./global.css) defines all raw palette variables and semantic theme mappings.
2. **Token Generator**: [`design-system/generate-colors.mjs`](./design-system/generate-colors.mjs) parses `global.css` and writes [`design-system/colors.generated.ts`](./design-system/colors.generated.ts).
   - Regenerate after editing `global.css`: `node design-system/generate-colors.mjs`
   - Verify generated output matches `global.css`: `node design-system/generate-colors.mjs --check`
3. **Static Literal Enforcement**: [`design-system/check-colors.mjs`](./design-system/check-colors.mjs) scans `.ts`/`.tsx` files under `app/`, `components/`, `constants/`, `services/` (ignoring `.d.ts`, imports/exports, literal types, and object property keys) and fails if any standalone `#hex` or `rgb(...)`/`rgba(...)` literal is found outside token definitions.
   - Run check: `node design-system/check-colors.mjs`

### 1.1 `global.css` Token Structure
- **Atelier Home Palette (`--palette-atelier-*`, 10 vars)**: Used by the Atelier editorial Home surface and approved Plan with AI hybrid (`atelierColors` in `constants/theme.ts`); `focusBorder` is the shared muted wine-blush border for active fields.
- **Base Palette (`--palette-*`, 22 vars)**:
  - `ivory`: `#fcf7f0`
  - `white`: `#fffdfa`
  - `black`: `#171719`
  - `charcoal`: `#232125`
  - `ink`: `#301f23`
  - `mauve`: `#725f62`
  - `blush`: `#efdcd7`
  - `stone`: `#e1cbc4`
  - `wine`: `#773d4b`
  - `rose`: `#e0a3af`
  - `night-border`: `#51444c`
  - `night-muted`: `#c4b7b8`
  - `night-accent-soft`: `#402c35`
  - `error-light`: `#9a302f`
  - `error-dark`: `#ffaea8`
  - `success-light`: `#3e644c`
  - `success-dark`: `#afcfbd`
  - `sage`: `#babfa6`
  - `sand`: `#e6caa4`
  - `dusty-pink`: `#dfbdb0`
  - `shadow-light`: `rgba(48,31,35,0.13)`
  - `shadow-dark`: `rgba(0,0,0,0.40)`
  - `clear`: `transparent`
- **Legacy Compatibility Block (`--palette-legacy-*`)**: Preserves hashed legacy colors during token migration (`legacyColorValues` in `colors.generated.ts`).
- **Web Control & Type Vars (`:root`)**:
  - `--control-radius: 8px`, `--control-height: 44px`, `--control-gap: 8px`
  - `--type-ui: "IBM Plex Sans", system-ui, sans-serif`
  - `--type-title: "IBM Plex Serif", Georgia, serif`
- **Semantic Themes (`/* @vellure-theme light */` and `/* @vellure-theme dark */`)**:
  - CSS selectors: `:root, [data-theme="light"]` and `[data-theme="dark"]`
  - Each defines the exact same 16 `--color-*` keys, compiled into `colors.light` and `colors.dark` in [`design-system/colors.generated.ts`](./design-system/colors.generated.ts):

| Semantic Key | Light (`colors.light`) | Dark (`colors.dark`) |
|---|---|---|
| `accent` | `#773d4b` | `#e0a3af` |
| `accent-soft` | `#efdcd7` | `#402c35` |
| `background` | `#fcf7f0` | `#171719` |
| `border` | `#e1cbc4` | `#51444c` |
| `chart-catering` | `#dfbdb0` | `#dfbdb0` |
| `chart-decor` | `#e6caa4` | `#e6caa4` |
| `chart-venue` | `#babfa6` | `#babfa6` |
| `clear` | `transparent` | `transparent` |
| `danger` | `#9a302f` | `#ffaea8` |
| `focus` | `#773d4b` | `#e0a3af` |
| `muted` | `#725f62` | `#c4b7b8` |
| `on-accent` | `#fffdfa` | `#301f23` |
| `shadow` | `rgba(48,31,35,0.13)` | `rgba(0,0,0,0.40)` |
| `success` | `#3e644c` | `#afcfbd` |
| `surface` | `#fffdfa` | `#232125` |
| `text` | `#301f23` | `#fffdfa` |

- **CSS Utility Rules in `global.css`**: `.vellure-button` rules, `@media (prefers-reduced-motion: reduce)` handling, `@tailwind base`, `@tailwind components`, `@tailwind utilities`, and one global focus policy for all native HTML and React Native Web interactive controls. No exterior outline, underline, outline offset or inset shadow. Focus highlights only the existing control border with the shared Atelier focus-border token; border thickness is unchanged. Borderless keyboard controls use mild brightness feedback, and forced-color mode uses the system highlight fill. Error, selected and checked states remain intact.

---

## 2. Theme Modules & Framework Configs

### [`constants/theme.ts`](./constants/theme.ts)
- Imports `legacyColorValues` and `colors as tokens` from `../design-system/colors.generated`.
- Exports:
  - `colors`: Application palette (`primary`, `wine`, `wineDark`, `wineLight`, `gold`, `goldDark`, `goldLight`, `cream`, `surface`, `surfaceCard`, `surfaceDark`, `surfaceMuted`, `blush`, `blushLight`, `textPrimary`, `textSecondary`, `textMuted`, `textInverse`, `textGold`, `borderLight`, `borderMedium`, `borderGold`, `success`, `successLight`, `warning`, `warningLight`, `error`, `errorLight`, `info`, `infoLight`).
  - `atelierColors`: Shared Home and Plan editorial tokens (`background: '#fbf8f1'`, `surface: '#fffdf8'`, `ink: '#302c27'`, `muted: '#786e63'`, `accent: '#9d4c4c'`, `sage: '#687a51'`, `line: '#e8e1d6'`, `hero: '#f0e1d5'`, `onAccent: '#ffffff'`).
  - `theme`: Nested legacy compatibility shape (`theme.colors.background.*`, `.brand.*`, `.text.*`, `.border.*`).
  - `designColors`: Alias for `tokens.light`.
  - `shadows`: `subtle` (`elevation: 2`), `card` (`elevation: 4`), `luxury` (`elevation: 8`).
  - `getTheme(colorScheme)` (used by [`app/_layout.tsx`](./app/_layout.tsx)): Returns light/dark colors for React Navigation theme setup.

### [`constants/Colors.ts`](./constants/Colors.ts)
- Expo template compatibility map consumed by [`components/Themed.tsx`](./components/Themed.tsx), backed by `legacyColorValues`:
  - `light`: `text` (`#000`), `background` (`#FBF7F2`), `tint` (`#5B263E`), `tabIconDefault` (`#8F8186`), `tabIconSelected` (`#5B263E`)
  - `dark`: `text` (`#FFF`), `background` (`#000`), `tint` (`#FFF`), `tabIconDefault` (`#ccc`), `tabIconSelected` (`#FFF`)

### [`gluestack-ui.config.ts`](./gluestack-ui.config.ts)
- Extends `defaultConfig` from `@gluestack-ui/config`:
  - `tokens.colors`: `primary600: '#800020'`, `secondary500: '#D4AF37'`, `backgroundLight50: '#FDFBF7'`
  - `tokens.radii`: `xl: 16`

### [`tailwind.config.js`](./tailwind.config.js)
- Uses NativeWind preset (`nativewind/preset`).
- **`corePlugins.preflight = false`**: Explicitly disabled so Tailwind preflight does not reset RN Web `TouchableOpacity`/`button` background to transparent.
- Extended theme tokens:
  - `colors.magenta`: `50: '#fdf2f4'`, `600: '#BA0F6B'`, `900: '#800020'`
  - `colors.gold`: `400: '#EEC219'`, `500: '#D4AF37'`
  - `colors.blush`: `100: '#FDFBF7'`, `200: '#F8C8DC'`
  - `borderRadius.wedding`: `'16px'`

---

## 3. Fonts & Typography

### Loaded Font Assets ([`app/_layout.tsx`](./app/_layout.tsx))
- `PlexSerif` -> `assets/fonts/PlexSerif.ttf` (IBM Plex Serif)
- `PlexSans` -> `assets/fonts/PlexSans.ttf` (IBM Plex Sans Regular)
- `PlexSansMedium` -> `assets/fonts/PlexSansMedium.ttf` (IBM Plex Sans Medium)
- `SpaceMono` -> `assets/fonts/SpaceMono-Regular.ttf` (monospace template font via `MonoText`)

### `typography` Presets ([`constants/theme.ts`](./constants/theme.ts))
- Family keys: `serif: 'PlexSerif'`, `sans: 'PlexSans'`, `medium: 'PlexSansMedium'`
- Scale objects:
  - `titleLarge`: `fontSize: 30, lineHeight: 35, fontWeight: '500', letterSpacing: -0.7`
  - `titleMedium`: `fontSize: 22, lineHeight: 27, fontWeight: '500', letterSpacing: -0.35`
  - `titleSmall`: `fontSize: 17, lineHeight: 22, fontWeight: '600'`
  - `bodyLarge`: `fontSize: 15, fontWeight: '500', lineHeight: 22`
  - `bodyMedium`: `fontSize: 13, fontWeight: '400', lineHeight: 19`
  - `bodySmall`: `fontSize: 11, fontWeight: '400', lineHeight: 16`
  - `caption`: `fontSize: 10, fontWeight: '700', letterSpacing: 0.7, textTransform: 'uppercase'`

---

## 4. Indian Currency, Date, City & Celebration Formats

### INR & Paise Formatting
- **Backend / Local Pilot Units**: `vellure-backend/local-pilot` stores monetary amounts in **paise** (`pricePaise`, `budgetPaise`, `agreedPricePaise`), converted to INR via `Math.round(pricePaise / 100)` or `pricePaise / 100` in [`services/vendorCatalogue.ts`](./services/vendorCatalogue.ts), [`services/customerPlanner.ts`](./services/customerPlanner.ts), [`app/bookings.tsx`](./app/bookings.tsx), and `components/marketplace/` (`inr()` / `money()`).
- **Display Formatting**:
  - Standard Indian grouping: `Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })` or `'₹' + amount.toLocaleString('en-IN')`.
  - Compact Lakh notation (used in [`services/customPackageStore.ts`](./services/customPackageStore.ts) & UI cards): `₹X.XL` (`(amount / 100000).toFixed(1) + 'L'`).
  - Taxes in Custom Package Store (`recalculatePackage`): `estimatedTax = Math.round(subtotal * 0.18)` (18% GST).
- **Natural-Language Budget Parsing ([`services/aiParser.ts`](./services/aiParser.ts))**:
  - `crore` / `cr` -> `× 10,000,000`
  - `lakh` / `lac` / `l` -> `× 100,000`
  - `k` / `thousand` -> `× 1,000`
- **Quick Validation Amount Parsing ([`components/budget/QuickValidationSheet.tsx`](./components/budget/QuickValidationSheet.tsx))**: Accepts Indian grouped numbers as well as shorthand/Hinglish amount inputs.

### Dates & Times
- **Canonical Storage / API Format**: ISO `YYYY-MM-DD` (validated strictly via UTC calendar check in `QuickValidationSheet` and `celebrationStudioStore`).
- **Indian User Input**: Structured date fields use `VellureDateField` and open the existing `CalendarModal` from the entire field. Display is DD/MM/YYYY; submitted value is ISO YYYY-MM-DD. Legacy imported day-first values still normalize. Structured city fields use `VellureCityField` and Home's existing `CityPickerModal` with `POPULAR_CITIES`; never save search text as a city.
- **Display Format**: `Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })` (or `en-GB` `day: '2-digit', month: 'short', year: 'numeric'` in [`components/ui/CalendarModal.tsx`](./components/ui/CalendarModal.tsx)).
- **Timeline Slots**: 24-hour `HH:MM` validated in [`components/marketplace/EventWorkspace.tsx`](./components/marketplace/EventWorkspace.tsx).

### Indian Cities & Regional Matching
- **Default City**: `'Patiala'` (`{ city: 'Patiala', state: 'Punjab', tier: 'Tier 2' }`) in [`services/locationStore.ts`](./services/locationStore.ts).
- **City Lists**:
  - `POPULAR_CITIES` (21 cities with states in `services/locationStore.ts`).
  - `INDIAN_CITIES_LIST` (23 cities in `services/aiParser.ts`).
- **Tiers & Territory**: `'Tier 1'` (`delhi`, `mumbai`, `chandigarh`) vs `'Tier 2'`. `isVendorInCity()` supports exact city, locality substring, `serviceCities`, and Punjab regional hub matching (`patiala`, `chandigarh`, `ludhiana`, `amritsar` when `serviceRadiusKm >= 150` or regional hub).

### Indian Celebrations & Services
- **30 Celebration Types**: `EVENT_TYPE_OPTIONS` in [`constants/eventTypes.ts`](./constants/eventTypes.ts) (spanning Weddings, Roka/Ring Ceremony, Sangeet & Mehendi, Haldi, Puja & Path, Ramayan Path, Akhand Path, Sukhmani Sahib Path, Kirtan / Jagran, Nikah, Walima, Christian Wedding, Corporate Event, etc.).
- **19 Planner Services**: `PLANNER_SERVICES` in [`constants/plannerServices.ts`](./constants/plannerServices.ts), with culturally tailored defaults via `getDefaultServicesForCelebration(celebrationType)`.
- **Hinglish Prompt Support**: [`services/aiParser.ts`](./services/aiParser.ts) recognizes `shadi`, `shaadi`, `anand karaj`, `vivaah`, `nikah`, `roka`, `sagai`, `walima`, `pooja`, `paath`, `godh bharai`, `naamkaran`, `griha pravesh`, plus numeric units `lakh`/`crore`.
