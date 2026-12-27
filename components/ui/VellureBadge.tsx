import { legacyColorValues } from '../../design-system/colors.generated';
import React from 'react';
import { View, StyleSheet, StyleProp, ViewStyle, TextStyle } from 'react-native';
import { colors } from '../../constants/theme';
import { VellureButton } from './VellureControls';
import { VellureText } from './VellureText';

export type VellureBadgeTone =
  | 'primary'
  | 'gold'
  | 'success'
  | 'warning'
  | 'error'
  | 'neutral'
  | 'glass'
  | 'custom';

export type VellureBadgeSize = 'small' | 'medium' | 'large';

export interface VellureBadgeProps {
  label: string;
  tone?: VellureBadgeTone;
  size?: VellureBadgeSize;
  icon?: React.ReactNode;
  customBgColor?: string;
  customTextColor?: string;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export function VellureBadge({
  label,
  tone = 'primary',
  size = 'small',
  icon,
  customBgColor,
  customTextColor,
  onPress,
  style,
  textStyle,
}: VellureBadgeProps) {
  const content = (
    <>
      {icon ? <View style={styles.iconWrap}>{icon}</View> : null}
      <VellureText
        variant={size === 'large' ? 'bodySmall' : 'caption'}
        weight="bold"
        style={[
          styles.text,
          sizeStyles[size].text,
          toneTextStyles[tone],
          customTextColor ? { color: customTextColor } : null,
          textStyle,
        ]}
      >
        {label}
      </VellureText>
    </>
  );

  const containerStyle = [
    styles.base,
    sizeStyles[size].container,
    toneBgStyles[tone],
    customBgColor ? { backgroundColor: customBgColor } : null,
    style,
  ];

  if (onPress) {
    return (
      <VellureButton
        onPress={onPress}
        style={containerStyle}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel={label}
      >
        {content}
      </VellureButton>
    );
  }

  return <View style={containerStyle}>{content}</View>;
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: 999,
  },
  iconWrap: {
    marginRight: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    letterSpacing: 0.2,
  },
});

const sizeStyles = {
  small: StyleSheet.create({
    container: {
      paddingHorizontal: 7,
      paddingVertical: 3,
    },
    text: {
      fontSize: 10,
      lineHeight: 13,
    },
  }),
  medium: StyleSheet.create({
    container: {
      paddingHorizontal: 10,
      paddingVertical: 5,
    },
    text: {
      fontSize: 11,
      lineHeight: 15,
    },
  }),
  large: StyleSheet.create({
    container: {
      paddingHorizontal: 13,
      paddingVertical: 6,
    },
    text: {
      fontSize: 12,
      lineHeight: 16,
    },
  }),
};

const toneBgStyles = StyleSheet.create({
  primary: {
    backgroundColor: colors.primary,
  },
  gold: {
    backgroundColor: colors.gold,
  },
  success: {
    backgroundColor: legacyColorValues["palette-legacy-8b3eee7843"],
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-bec6734c01"],
  },
  warning: {
    backgroundColor: legacyColorValues["palette-legacy-5106142d0d"],
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-3fd4e05297"],
  },
  error: {
    backgroundColor: legacyColorValues["palette-legacy-4b54505300"],
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-22028368ab"],
  },
  neutral: {
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-39ad944c8e"],
  },
  glass: {
    backgroundColor: legacyColorValues["palette-legacy-554de51a1e"],
  },
  custom: {},
});

const toneTextStyles = StyleSheet.create({
  primary: {
    color: legacyColorValues["palette-legacy-f2074b6cef"],
  },
  gold: {
    color: legacyColorValues["palette-legacy-f2074b6cef"],
  },
  success: {
    color: legacyColorValues["palette-legacy-e21c21ccc2"],
  },
  warning: {
    color: legacyColorValues["palette-legacy-90b141cff8"],
  },
  error: {
    color: legacyColorValues["palette-legacy-71158e06f1"],
  },
  neutral: {
    color: colors.textPrimary,
  },
  glass: {
    color: legacyColorValues["palette-legacy-f2074b6cef"],
  },
  custom: {},
});
