import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Check } from 'lucide-react-native';
import { colors } from '../../constants/theme';
import { VellureButton } from './VellureControls';

export type VellureChoice = { id: string; label: string; detail?: string };

/** Immediate, single-choice list. Selection is visible and announced without relying on color. */
export function VellureChoiceList({ options, selected, onSelect }: {
  options: readonly VellureChoice[]; selected: string; onSelect: (id: string) => void;
}) {
  return <View accessibilityRole="radiogroup">{options.map((option, index) => {
    const checked = selected === option.id;
    return <VellureButton key={option.id} accessibilityLabel={option.label} accessibilityHint={option.detail}
      accessibilityRole="radio" accessibilityState={{ checked }} aria-checked={checked} onPress={() => onSelect(option.id)}
      style={[styles.row, index > 0 && styles.divider, checked && styles.selected]}>
      <View style={[styles.radio, checked && styles.checked]}>
        {checked ? <Check size={13} strokeWidth={3} color={colors.textInverse} /> : null}
      </View>
      <Text style={[styles.label, checked && styles.labelChecked]}>{option.label}</Text>
      {option.detail ? <Text style={styles.detail}>{option.detail}</Text> : null}
    </VellureButton>;
  })}</View>;
}

const styles = StyleSheet.create({
  row: { minHeight: 49, flexDirection: 'row', alignItems: 'center', gap: 11, paddingVertical: 8, paddingHorizontal: 12 },
  divider: { borderTopWidth: 1, borderColor: colors.borderLight },
  selected: { backgroundColor: colors.blushLight },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 1, borderColor: colors.borderMedium,
    backgroundColor: colors.surfaceCard, alignItems: 'center', justifyContent: 'center' },
  checked: { borderColor: colors.primary, backgroundColor: colors.primary },
  label: { flex: 1, minWidth: 0, fontSize: 14, color: colors.textPrimary, fontWeight: '600' },
  labelChecked: { fontWeight: '800', color: colors.wineDark },
  detail: { color: colors.textSecondary, fontSize: 11, fontVariant: ['tabular-nums'] },
});
