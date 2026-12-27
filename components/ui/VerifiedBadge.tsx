import { legacyColorValues } from '../../design-system/colors.generated';
import {
  VellureButton } from "@/components/ui/VellureControls";
import React from 'react';
import { View,
  Text,
  StyleSheet,
  Alert,
} from 'react-native';
import { BadgeCheck, ShieldAlert, ShieldCheck } from 'lucide-react-native';

export type VerificationStatus = 'VERIFIED' | 'UNDER_REVIEW' | 'PENDING' | 'SUSPENDED';

export interface VerifiedBadgeProps {
  status?: VerificationStatus | string;
  isVerified?: boolean;
  showExplanationOnPress?: boolean;
  size?: 'small' | 'medium';
}

export function VerifiedBadge({
  status,
  isVerified,
  showExplanationOnPress = true,
  size = 'small',
}: VerifiedBadgeProps) {
  const verified = isVerified ?? (status === 'VERIFIED');

  const handlePress = () => {
    if (!showExplanationOnPress) return;
    if (verified) {
      Alert.alert(
        'Verified Vellure Partner',
        'Vellure has reviewed this vendor’s submitted business credentials, experience records, and portfolio samples. Availability and final pricing require direct partner confirmation.'
      );
    } else {
      Alert.alert(
        'Verification In Progress',
        'This partner has submitted their portfolio and is currently undergoing Vellure marketplace background verification.'
      );
    }
  };

  if (verified) {
    return (
      <VellureButton
        style={[styles.badgeVerified, size === 'medium' && styles.badgeMedium]}
        onPress={handlePress}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel="Verified partner badge"
      >
        <BadgeCheck size={size === 'medium' ? 13 : 11} color={legacyColorValues["palette-legacy-1253a36c45"]} />
        <Text style={[styles.textVerified, size === 'medium' && styles.textMedium]}>
          Verified Partner
        </Text>
      </VellureButton>
    );
  }

  return (
    <VellureButton
      style={[styles.badgeReview, size === 'medium' && styles.badgeMedium]}
      onPress={handlePress}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityLabel="Under review badge"
    >
      <ShieldAlert size={size === 'medium' ? 13 : 11} color={legacyColorValues["palette-legacy-f145dd92a3"]} />
      <Text style={[styles.textReview, size === 'medium' && styles.textMedium]}>
        Under Review
      </Text>
    </VellureButton>
  );
}

const styles = StyleSheet.create({
  badgeVerified: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: legacyColorValues["palette-legacy-2e5546adf3"],
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 8,
    gap: 3,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-28dd2d7560"],
  },
  textVerified: {
    color: legacyColorValues["palette-legacy-1253a36c45"],
    fontSize: 9,
    fontWeight: '800',
  },
  badgeReview: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: legacyColorValues["palette-legacy-4efb42ea91"],
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 8,
    gap: 3,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-3fd4e05297"],
  },
  textReview: {
    color: legacyColorValues["palette-legacy-f145dd92a3"],
    fontSize: 9,
    fontWeight: '800',
  },
  badgeMedium: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 10,
    gap: 4,
  },
  textMedium: {
    fontSize: 10,
  },
});
