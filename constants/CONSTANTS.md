# Constants Reference (`constants/`)

Every file, type, token, and helper exported from `constants/`.

---

## 1. `constants/Colors.ts`

Legacy Expo template color map backed by `legacyColorValues` from `../design-system/colors.generated`.

- **Default Export**:
  ```ts
  {
    light: {
      text: string,            // legacy #000
      background: string,      // legacy #FBF7F2
      tint: string,            // legacy #5B263E
      tabIconDefault: string,  // legacy #8F8186
      tabIconSelected: string, // legacy #5B263E
    },
    dark: {
      text: string,            // legacy #FFF
      background: string,      // legacy #000
      tint: string,            // legacy #FFF
      tabIconDefault: string,  // legacy #ccc
      tabIconSelected: string, // legacy #FFF
    },
  }
  ```

---

## 2. `constants/theme.ts`

Vellure design-system tokens, typography scale, shadows, and Atelier Home palette. Imports `legacyColorValues` and `colors as tokens` from `../design-system/colors.generated`.

- **Exports**:
  - `colors`:
    - Brand: `primary` (`tokens.light.accent`), `wine` (`#6D304A`), `wineDark` (`#3A1727`), `wineLight` (`#A8667D`), `gold` (`#C99958`), `goldDark` (`#A97637`), `goldLight` (`#F4E2C7`)
    - Surfaces: `cream` (`tokens.light.background`), `surface` (`#F8EFEA`), `surfaceCard` (`tokens.light.surface`), `surfaceDark` (`#412031`), `surfaceMuted` (`#F1E7E2`), `blush` (`#E9D6D2`), `blushLight` (`tokens.light['accent-soft']`)
    - Text: `textPrimary` (`tokens.light.text`), `textSecondary` (`tokens.light.muted`), `textMuted` (`#A09297`), `textInverse` (`tokens.light['on-accent']`), `textGold` (`#D2AD6B`)
    - Borders: `borderLight` (`tokens.light.border`), `borderMedium` (`#E3D5CE`), `borderGold` (`rgba(201, 153, 88, 0.38)`)
    - Semantic: `success` (`#2F7D62`), `successLight` (`#DCFCE7`), `warning` (`#B7791F`), `warningLight` (`#FEF3C7`), `error` (`#B63A4A`), `errorLight` (`#FEE2E2`), `info` (`#2563EB`), `infoLight` (`#DBEAFE`)
  - `atelierColors` (Shared Home and Plan Atelier editorial roles from `legacyColorValues`):
    - `background`: `#fbf8f1`
    - `surface`: `#fffdf8`
    - `ink`: `#302c27`
    - `muted`: `#786e63`
    - `accent`: `#9d4c4c`
    - `sage`: `#687a51`
    - `line`: `#e8e1d6`
    - `hero`: `#f0e1d5`
    - `onAccent`: `#ffffff`
  - `theme`: Nested compatibility object `{ colors: { background: { primary, card, iconContainer, cancelBtn, modalOverlay }, brand: { burgundy, burgundyLight, burgundyDark, gold, goldDark }, text: { primary, secondary, tertiary, inverse, disabled }, border: { light, medium, goldSoft } } }`.
  - `typography`:
    - Font families: `serif: 'PlexSerif'`, `sans: 'PlexSans'`, `medium: 'PlexSansMedium'`
    - Scale presets (`as const` weights/transforms):
      - `titleLarge`: `{ fontSize: 30, lineHeight: 35, fontWeight: '500', letterSpacing: -0.7 }`
      - `titleMedium`: `{ fontSize: 22, lineHeight: 27, fontWeight: '500', letterSpacing: -0.35 }`
      - `titleSmall`: `{ fontSize: 17, lineHeight: 22, fontWeight: '600' }`
      - `bodyLarge`: `{ fontSize: 15, fontWeight: '500', lineHeight: 22 }`
      - `bodyMedium`: `{ fontSize: 13, fontWeight: '400', lineHeight: 19 }`
      - `bodySmall`: `{ fontSize: 11, fontWeight: '400', lineHeight: 16 }`
      - `caption`: `{ fontSize: 10, fontWeight: '700', letterSpacing: 0.7, textTransform: 'uppercase' }`
  - `shadows`: React Native shadow + Android `elevation` presets: `subtle` (elevation 2), `card` (elevation 4), `luxury` (elevation 8).
  - `designColors`: Alias for `tokens.light`.

---

## 3. `constants/eventTypes.ts`

Canonical celebration type options used across setup, modals, and pickers.

- **Exports**:
  - `EVENT_TYPE_OPTIONS` (`as const` tuple of 30 strings):
    `'Wedding'`, `'Engagement'`, `'Reception'`, `'Roka / Ring Ceremony'`, `'Sangeet & Mehendi'`, `'Haldi'`, `'Bridal Shower'`, `'Birthday'`, `'Anniversary'`, `'Baby Shower'`, `'Naming Ceremony'`, `'Housewarming'`, `'Retirement Party'`, `'Corporate Event'`, `'Conference / Seminar'`, `'Product Launch'`, `'Private Party'`, `'Cocktail Party'`, `'Puja & Path'`, `'Ramayan Path'`, `'Akhand Path'`, `'Sukhmani Sahib Path'`, `'Kirtan / Jagran'`, `'Nikah'`, `'Walima'`, `'Christian Wedding'`, `'Baptism / Communion'`, `'Festival Celebration'`, `'Prayer Meeting'`, `'Other'`.
  - `export type EventTypeOption = (typeof EVENT_TYPE_OPTIONS)[number]`

---

## 4. `constants/plannerServices.ts`

Service keys accepted by the backend planner and Indian celebration service presets.

- **Exports**:
  - `PLANNER_SERVICES` (`as const` array of 19 `{ key, name }` objects):
    1. `venue`: `"Venue"`
    2. `catering`: `"Catering"`
    3. `decor`: `"Decor & Lighting"`
    4. `photography`: `"Photography"`
    5. `videography`: `"Videography"`
    6. `makeup`: `"Makeup"`
    7. `attire`: `"Attire"`
    8. `live_music`: `"Live Music"`
    9. `entertainment`: `"Entertainment"`
    10. `mehendi`: `"Mehendi Artist"`
    11. `priest`: `"Priest & Rituals"`
    12. `planning`: `"Event Planning"`
    13. `cake`: `"Cake & Desserts"`
    14. `transport`: `"Transport"`
    15. `accommodation`: `"Accommodation"`
    16. `invitations`: `"Invitations"`
    17. `gifts`: `"Gifts & Favors"`
    18. `sound_lighting`: `"Sound & Lighting"`
    19. `security`: `"Security"`
  - `plannerServiceKeys(labels: string[]): string[]`:
    - Normalizes human-readable service labels or keys into deduplicated backend `PLANNER_SERVICES` keys.
    - Maps legacy composite labels: `'Venue & Catering' -> ['venue', 'catering']`, `'Attire & Makeup' -> ['attire', 'makeup']`, `'Miscellaneous & Rituals' -> ['priest']`, `'Entertainment & Music' -> ['live_music']`.
  - `getDefaultServicesForCelebration(celebrationType: string): string[]`:
    - Returns culturally tailored default service names (`PLANNER_SERVICES[].name`) for 10 celebration groups + 1 default fallback (`['Venue', 'Catering', 'Decor & Lighting', 'Photography']`):
      1. Weddings (`wedding`, `nikah`, `walima`, `shaadi`, `vivaah`, `anand karaj`) -> 9 services
      2. Pre-wedding (`sangeet`, `mehendi`, `mehndi`, `haldi`, `bridal shower`) -> 7 services
      3. Engagement (`engagement`, `roka`, `ring ceremony`, `sagai`) -> 7 services
      4. Reception (`reception`) -> 8 services
      5. Birthday (`birthday`, `bday`) -> 6 services
      6. Anniversary (`anniversary`, `jubilee`) -> 6 services
      7. Baby Shower / Naming (`baby shower`, `naming ceremony`, `godh bharai`, `naamkaran`) -> 6 services
      8. Spiritual / Religious (`puja`, `pooja`, `path`, `paath`, `kirtan`, `jagran`, `chowki`, `prayer`, `baptism`, `communion`) -> 5 services
      9. Cocktail / Party / Housewarming (`cocktail`, `party`, `housewarming`, `griha pravesh`) -> 6 services
      10. Corporate (`corporate`, `conference`, `seminar`, `launch`, `summit`) -> 6 services

---

## 5. `constants/services.tsx`

Icon and color metadata registry (`lucide-react-native` icons + `legacyColorValues`) for service categories displayed in UI cards and breakdowns.

- **Exports**:
  - `ServiceMetadata`: `{ id: string; label: string; icon: any; color: string }`
  - `SERVICE_REGISTRY: Record<string, ServiceMetadata>` (26 entries):
    `'Venue'`, `'Venue & Catering'`, `'Decor & Lighting'`, `'Photography'`, `'Videography'`, `'Catering'`, `'Cake & Desserts'`, `'Bridal Wear'`, `'Groom Wear'`, `'Choreography'`, `'Gifts'`, `'Makeup'`, `'Mehendi'`, `'Attire & Makeup'`, `'Miscellaneous'`, `'Entertainment'`, `'DJ'`, `'Live Music'`, `'Bartending'`, `'Transport'`, `'Accommodation'`, `'Event Planning'`, `'Sound & Lighting'`, `'Invitations'`, `'Security'`, `'Ceremony Services'`, `'Priest'`.
  - `getServiceMetadata(categoryName: string): ServiceMetadata`:
    - Strips non-alphanumeric characters and matches substring inclusion in either direction against `SERVICE_REGISTRY` keys; falls back to `SERVICE_REGISTRY['Miscellaneous']`.

`atelierColors.focusBorder` is the canonical muted wine-blush focus border token used by shared customer fields; generated from global.css and not hardcoded in app components.

Backend catalogue owns active event styles and manual service recommendations; No preference is an empty string. Local planner parser constants remain internal compatibility metadata, not authoritative dropdown options.
