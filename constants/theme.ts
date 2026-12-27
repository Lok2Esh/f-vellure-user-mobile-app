import { legacyColorValues } from '../design-system/colors.generated';
/**
 * Vellure Design System Tokens
 * Luxury Indian Event Planning & Marketplace Identity
 */

import { colors as tokens } from '../design-system/colors.generated';

export const colors = {
  // Brand Colors
  primary: tokens.light.accent,
  wine: legacyColorValues["palette-legacy-9b6cbcd9aa"],
  wineDark: legacyColorValues["palette-legacy-1d5886e6d4"],
  wineLight: legacyColorValues["palette-legacy-7a99b8a122"],
  gold: legacyColorValues["palette-legacy-6e3f06d01c"],
  goldDark: legacyColorValues["palette-legacy-f53902c657"],
  goldLight: legacyColorValues["palette-legacy-e537a2d3b9"],

  // Surfaces & Backgrounds
  cream: tokens.light.background,
  surface: legacyColorValues["palette-legacy-bd1aee02d2"],
  surfaceCard: tokens.light.surface,
  surfaceDark: legacyColorValues["palette-legacy-0dfc6eed3d"],
  surfaceMuted: legacyColorValues["palette-legacy-437e8cbf0b"],
  blush: legacyColorValues["palette-legacy-45daa3aab1"],
  blushLight: tokens.light["accent-soft"],

  // Text & Typography
  textPrimary: tokens.light.text,
  textSecondary: tokens.light.muted,
  textMuted: legacyColorValues["palette-legacy-3670359446"],
  textInverse: tokens.light["on-accent"],   // White text on dark
  textGold: legacyColorValues["palette-legacy-84966afa5b"],      // Golden highlight text

  // Borders & Accents
  borderLight: tokens.light.border,
  borderMedium: legacyColorValues["palette-legacy-a739f4496a"],
  borderGold: legacyColorValues["palette-legacy-a5aee4fa40"],

  // Semantic Feedback
  success: legacyColorValues["palette-legacy-250529f8a9"],
  successLight: legacyColorValues["palette-legacy-64033be9a6"],
  warning: legacyColorValues["palette-legacy-f145dd92a3"],
  warningLight: legacyColorValues["palette-legacy-5106142d0d"],
  error: legacyColorValues["palette-legacy-79116b8f08"],
  errorLight: legacyColorValues["palette-legacy-4b54505300"],
  info: legacyColorValues["palette-legacy-e7b00c296b"],
  infoLight: legacyColorValues["palette-legacy-b1925ae209"],
};

/** Shared Atelier Home and Plan roles sourced from the canonical global palette. */
export const atelierColors = {
  background: legacyColorValues['palette-atelier-background'],
  surface: legacyColorValues['palette-atelier-surface'],
  ink: legacyColorValues['palette-atelier-ink'],
  muted: legacyColorValues['palette-atelier-muted'],
  accent: legacyColorValues['palette-atelier-accent'],
  sage: legacyColorValues['palette-atelier-sage'],
  line: legacyColorValues['palette-atelier-line'],
  focusBorder: legacyColorValues['palette-atelier-focus-border'],
  hero: legacyColorValues['palette-atelier-hero'],
  onAccent: legacyColorValues['palette-atelier-on-accent'],
};

export const theme = {
  colors: {
    background: {
      primary: colors.cream,
      card: colors.surfaceCard,
      iconContainer: legacyColorValues["palette-legacy-86aa15ac45"],
      cancelBtn: legacyColorValues["palette-legacy-ffb90a72bb"],
      modalOverlay: legacyColorValues["palette-legacy-4c85ca9b71"],
    },
    brand: {
      burgundy: colors.wine,
      burgundyLight: colors.wineLight,
      burgundyDark: colors.primary,
      gold: colors.gold,
      goldDark: colors.goldDark,
    },
    text: {
      primary: colors.textPrimary,
      secondary: colors.textSecondary,
      tertiary: colors.textMuted,
      inverse: colors.textInverse,
      disabled: legacyColorValues["palette-legacy-d872cd16fa"],
    },
    border: {
      light: colors.borderLight,
      medium: colors.borderMedium,
      goldSoft: colors.borderGold,
    },
  },
};

export const typography = {
  serif: 'PlexSerif',
  sans: 'PlexSans',
  medium: 'PlexSansMedium',
  titleLarge: { fontSize: 30, lineHeight: 35, fontWeight: '500' as const, letterSpacing: -0.7 },
  titleMedium: { fontSize: 22, lineHeight: 27, fontWeight: '500' as const, letterSpacing: -0.35 },
  titleSmall: { fontSize: 17, lineHeight: 22, fontWeight: '600' as const },
  bodyLarge: { fontSize: 15, fontWeight: '500' as const, lineHeight: 22 },
  bodyMedium: { fontSize: 13, fontWeight: '400' as const, lineHeight: 19 },
  bodySmall: { fontSize: 11, fontWeight: '400' as const, lineHeight: 16 },
  caption: { fontSize: 10, fontWeight: '700' as const, letterSpacing: 0.7, textTransform: 'uppercase' as const },
};

export const shadows = {
  subtle: {
    shadowColor: legacyColorValues["palette-legacy-6f46d9113a"],
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  card: {
    shadowColor: legacyColorValues["palette-legacy-6f46d9113a"],
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 4,
  },
  luxury: {
    shadowColor: legacyColorValues["palette-legacy-1efc40d7e8"],
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 8,
  },
};

export const designColors = tokens.light;
