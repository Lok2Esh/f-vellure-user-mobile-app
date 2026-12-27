import { legacyColorValues } from '../../design-system/colors.generated';
import React from 'react';
import { View, Text, StyleSheet, StyleProp, ViewStyle } from 'react-native';

export interface MetricStatCardProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  subtext?: string;
  variant?: 'dark' | 'light' | 'card' | 'gold';
  containerStyle?: StyleProp<ViewStyle>;
}

export function MetricStatCard({
  label,
  value,
  icon,
  subtext,
  variant = 'card',
  containerStyle,
}: MetricStatCardProps) {
  const isDark = variant === 'dark';
  const isGold = variant === 'gold';
  const isLight = variant === 'light';

  return (
    <View
      style={[
        styles.container,
        isDark && styles.containerDark,
        isGold && styles.containerGold,
        isLight && styles.containerLight,
        containerStyle,
      ]}
    >
      {icon ? <View style={styles.iconWrap}>{icon}</View> : null}
      <Text
        style={[
          styles.valueText,
          isDark && styles.valueTextDark,
          isGold && styles.valueTextGold,
        ]}
      >
        {value}
      </Text>
      <Text
        style={[
          styles.labelText,
          isDark && styles.labelTextDark,
          isGold && styles.labelTextGold,
        ]}
      >
        {label}
      </Text>
      {subtext ? (
        <Text
          style={[
            styles.subtext,
            isDark && styles.subtextDark,
            isGold && styles.subtextGold,
          ]}
        >
          {subtext}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: legacyColorValues["palette-legacy-f2074b6cef"],
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
    shadowColor: legacyColorValues["palette-legacy-6f46d9113a"],
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  containerDark: {
    backgroundColor: legacyColorValues["palette-legacy-3748776e48"],
    borderColor: legacyColorValues["palette-legacy-d635c939da"],
    shadowColor: 'transparent',
  },
  containerGold: {
    backgroundColor: legacyColorValues["palette-legacy-ff78adac35"],
    borderColor: legacyColorValues["palette-legacy-7a82f3ddb9"],
    shadowColor: 'transparent',
  },
  containerLight: {
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
    shadowColor: 'transparent',
  },
  iconWrap: {
    marginBottom: 4,
  },
  valueText: {
    color: legacyColorValues["palette-legacy-9d46466d1d"],
    fontSize: 16,
    fontWeight: '900',
  },
  valueTextDark: {
    color: legacyColorValues["palette-legacy-f2074b6cef"],
  },
  valueTextGold: {
    color: legacyColorValues["palette-legacy-84966afa5b"],
  },
  labelText: {
    color: legacyColorValues["palette-legacy-1e0d638989"],
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
    marginTop: 2,
  },
  labelTextDark: {
    color: legacyColorValues["palette-legacy-d835fa391d"],
  },
  labelTextGold: {
    color: legacyColorValues["palette-legacy-33217be296"],
  },
  subtext: {
    color: legacyColorValues["palette-legacy-4d86977c9f"],
    fontSize: 9,
    marginTop: 2,
  },
  subtextDark: {
    color: legacyColorValues["palette-legacy-3226779c38"],
  },
  subtextGold: {
    color: legacyColorValues["palette-legacy-35ab5a08c3"],
  },
});
