import { legacyColorValues } from '../design-system/colors.generated';
const tintColorLight = legacyColorValues["palette-legacy-4e3d43fa5c"];
const tintColorDark = legacyColorValues["palette-legacy-e08de71387"];

export default {
  light: {
    text: legacyColorValues["palette-legacy-81ef715e34"],
    background: legacyColorValues["palette-legacy-ee4003d928"],
    tint: tintColorLight,
    tabIconDefault: legacyColorValues["palette-legacy-7595346afe"],
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: legacyColorValues["palette-legacy-e08de71387"],
    background: legacyColorValues["palette-legacy-81ef715e34"],
    tint: tintColorDark,
    tabIconDefault: legacyColorValues["palette-legacy-a99a3936e2"],
    tabIconSelected: tintColorDark,
  },
};
