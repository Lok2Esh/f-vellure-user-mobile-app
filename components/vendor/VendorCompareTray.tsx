import { legacyColorValues } from '../../design-system/colors.generated';
import { VellureButton } from "@/components/ui/VellureControls";
import React from 'react';
import { StyleSheet, Text, View, StyleProp, ViewStyle } from 'react-native';
import { Scale, X } from 'lucide-react-native';

type Props = {
  count: number;
  category?: string;
  onCompare: () => void;
  onClear: () => void;
  style?: StyleProp<ViewStyle>;
};

export function VendorCompareTray({ count, category, onCompare, onClear, style }: Props) {
  if (count === 0) return null;

  return (
    <View style={[styles.tray, style]}>
      <View style={styles.copyRow}>
        <View style={styles.iconCircle}>
          <Scale size={17} color={legacyColorValues["palette-legacy-6f46d9113a"]} />
        </View>
        <View style={styles.copy}>
          <Text style={styles.title}>{count} partner{count === 1 ? '' : 's'} selected</Text>
          <Text style={styles.subtitle} numberOfLines={1}>
            {category ? `${category} comparison` : 'Select similar services to compare'}
          </Text>
        </View>
      </View>
      <VellureButton
        accessibilityLabel="Clear comparison"
        onPress={onClear}
        style={styles.clearButton}
      >
        <X size={16} color={legacyColorValues["palette-legacy-4d86977c9f"]} />
      </VellureButton>
      <VellureButton
        accessibilityRole="button"
        disabled={count < 2}
        onPress={onCompare}
        style={[styles.compareButton, count < 2 && styles.compareButtonDisabled]}
      >
        <Text style={styles.compareText}>{count < 2 ? 'Add one more' : 'Compare'}</Text>
      </VellureButton>
    </View>
  );
}

const styles = StyleSheet.create({
  tray: {
    width: '100%',
    minHeight: 64,
    borderRadius: 20,
    backgroundColor: legacyColorValues["palette-legacy-f2074b6cef"],
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-0e0c5a209a"],
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    shadowColor: legacyColorValues["palette-legacy-c06d184a81"],
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.16,
    shadowRadius: 16,
    elevation: 8,
  },
  copyRow: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 9 },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: legacyColorValues["palette-legacy-b25cf9a24f"],
  },
  copy: { flex: 1 },
  title: { color: legacyColorValues["palette-legacy-9d46466d1d"], fontSize: 12, fontWeight: '900' },
  subtitle: { color: legacyColorValues["palette-legacy-7e7274b35a"], fontSize: 9, marginTop: 2 },
  clearButton: {
    width: 32,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compareButton: {
    height: 42,
    minWidth: 84,
    borderRadius: 13,
    backgroundColor: legacyColorValues["palette-legacy-6f46d9113a"],
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  compareButtonDisabled: { backgroundColor: legacyColorValues["palette-legacy-4d92dcf24d"] },
  compareText: { color: legacyColorValues["palette-legacy-f2074b6cef"], fontSize: 10, fontWeight: '900' },
});
