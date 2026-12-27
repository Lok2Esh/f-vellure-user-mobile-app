# Vellure Design System (`design-system/`)

Canonical color-token generation and static literal enforcement for `f-vellure-user-mobile-app`.

## Commands

Run from `c:\Users\Acer\Desktop\work\Vellure\f-vellure-user-mobile-app`:

- **Regenerate native tokens** after editing `global.css`:
  ```powershell
  node design-system/generate-colors.mjs
  ```
- **Verify generated tokens are up to date**:
  ```powershell
  node design-system/generate-colors.mjs --check
  ```
- **Check for raw color literals** in TypeScript source files (`app/`, `components/`, `constants/`, `services/`):
  ```powershell
  node design-system/check-colors.mjs
  ```

---

## Files

### 1. `design-system/generate-colors.mjs`

Parses `global.css` and generates `design-system/colors.generated.ts`.

- **Regex & Validation**:
  - `propPattern`: `/--((?:palette|color)-[\w-]+)\s*:\s*([^;{}]+);/g`
  - `allowed`: `/^(?:#[0-9a-f]{3,8}|rgba?\([\d,.% /]+\)|transparent)$/i`
- **Exported Function**:
  - `generate(css: string): string`
    1. Extracts base `--palette-*` declarations appearing before `/* @vellure-theme light */`.
    2. Extracts `/* @vellure-theme light */ { ... }` and `/* @vellure-theme dark */ { ... }` semantic blocks (`--color-*`).
    3. Resolves `var(--...)` references recursively via `lookup(key, trail)` with circular-reference detection and missing-token checks.
    4. Verifies `light` and `dark` theme blocks define identical key sets (`Object.keys(themes.light).join('|') === Object.keys(themes.dark).join('|')`).
    5. Emits `legacyColorValues` (all `--palette-*` tokens sorted alphabetically, including `--palette-atelier-*` and `--palette-legacy-*`), `colors` (`light` and `dark` semantic keys stripped of the `color-` prefix), `ThemeName`, and `ThemeColors`.
- **CLI Entry**:
  - When invoked directly (`node design-system/generate-colors.mjs`), reads `../global.css` and writes `colors.generated.ts`.
  - When `--check` is passed, throws `Error('Native tokens stale: run node scripts/tokens.mjs')` if `colors.generated.ts` differs from generated output (note: the actual script path in this repo is `node design-system/generate-colors.mjs`).

### 2. `design-system/check-colors.mjs`

AST-based static analyzer using the `typescript` compiler API (`ts.createSourceFile`).

- **Scanned Directories**: `app`, `components`, `constants`, `services` (recursively scans `.ts` and `.tsx` files, excluding `.d.ts`).
- **Color Literal Pattern**: `/^(?:#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})|rgba?\([\d\s,.%/+%-]+\))$/i`
- **Ignored AST Contexts**:
  - `ts.isLiteralTypeNode(parent)`
  - Property name keys where `parent.name === node && !ts.isJsxAttribute(parent)`
  - `ts.isImportDeclaration`, `ts.isExportDeclaration`, `ts.isExternalModuleReference`
- **Behavior**: Flags any standalone `StringLiteral` or `NoSubstitutionTemplateLiteral` matching `color` in JSX attributes, variable assignments, arrays, or style objects; prints `<file>:<line> uses a raw color` and sets `process.exitCode = 1`. Note that it does not inspect arbitrary embedded CSS/SVG strings or non-TypeScript assets.

### 3. `design-system/colors.generated.ts`

Auto-generated from `global.css` (**do not edit manually**).

- **Exports**:
  - `legacyColorValues` (`as const`): Readonly object containing:
    - 9 Atelier roles (`palette-atelier-accent`, `palette-atelier-background`, `palette-atelier-hero`, `palette-atelier-ink`, `palette-atelier-line`, `palette-atelier-muted`, `palette-atelier-on-accent`, `palette-atelier-sage`, `palette-atelier-surface`)
    - Core base palette (`palette-black`, `palette-blush`, `palette-charcoal`, `palette-clear`, `palette-dusty-pink`, `palette-error-dark`, `palette-error-light`, `palette-ink`, `palette-ivory`, `palette-mauve`, `palette-night-accent-soft`, `palette-night-border`, `palette-night-muted`, `palette-rose`, `palette-sage`, `palette-sand`, `palette-shadow-dark`, `palette-shadow-light`, `palette-stone`, `palette-success-dark`, `palette-success-light`, `palette-white`, `palette-wine`)
    - `palette-legacy-*` hashed compatibility shades
  - `colors` (`as const`): Semantic theme map with `light` and `dark` objects, each containing 16 keys:
    - `accent`: `#773d4b` (light) / `#e0a3af` (dark)
    - `accent-soft`: `#efdcd7` (light) / `#402c35` (dark)
    - `background`: `#fcf7f0` (light) / `#171719` (dark)
    - `border`: `#e1cbc4` (light) / `#51444c` (dark)
    - `chart-catering`: `#dfbdb0`
    - `chart-decor`: `#e6caa4`
    - `chart-venue`: `#babfa6`
    - `clear`: `transparent`
    - `danger`: `#9a302f` (light) / `#ffaea8` (dark)
    - `focus`: `#773d4b` (light) / `#e0a3af` (dark)
    - `muted`: `#725f62` (light) / `#c4b7b8` (dark)
    - `on-accent`: `#fffdfa` (light) / `#301f23` (dark)
    - `shadow`: `rgba(48,31,35,0.13)` (light) / `rgba(0,0,0,0.40)` (dark)
    - `success`: `#3e644c` (light) / `#afcfbd` (dark)
    - `surface`: `#fffdfa` (light) / `#232125` (dark)
    - `text`: `#301f23` (light) / `#fffdfa` (dark)
  - `export type ThemeName = keyof typeof colors` (`'light' | 'dark'`)
  - `export type ThemeColors = { readonly [K in keyof typeof colors.light]: string }`

**Focus styling:** The muted `--palette-atelier-focus-border` token is generated for shared native input wrappers. Global CSS suppresses external outlines and underlines, preserves existing border width, and lightly highlights that border when focused. Do not add screen-specific focus rings.
