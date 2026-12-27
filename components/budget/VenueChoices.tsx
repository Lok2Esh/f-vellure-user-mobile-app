import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { VenueStatus } from '../../../vellure-backend/local-pilot/models';
import { colors, typography } from '../../constants/theme';
import { VellureButton } from '../ui/VellureControls';

const options: readonly { key: VenueStatus; label: string }[] = [
  { key: 'needed', label: 'Find a venue' },
  { key: 'booked', label: 'Already booked' },
  { key: 'not-applicable', label: 'No venue needed' },
];

export function VenueChoices({ value, disabled, onSelect }: {
  value?: VenueStatus;
  disabled?: boolean;
  onSelect: (value: VenueStatus, label: string) => void;
}) {
  return <View style={styles.group}>
    {options.map(({ key, label }) => <VellureButton key={key} variant={key === value ? 'solid' : 'outline'}
      style={styles.button} disabled={disabled} accessibilityState={value ? { selected: key === value } : undefined}
      onPress={() => onSelect(key, label)}>
      <Text style={[styles.label, key === value && styles.selected]}>{label}</Text>
    </VellureButton>)}
  </View>;
}

const styles = StyleSheet.create({
  group: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 5 },
  button: { minHeight: 44, paddingHorizontal: 12 },
  label: { color: colors.primary, fontFamily: typography.medium, fontSize: 14 },
  selected: { color: colors.textInverse },
});

