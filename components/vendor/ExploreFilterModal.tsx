import { legacyColorValues } from '../../design-system/colors.generated';
import {
  VellureButton,
  VellureTextInput,
  VellureSwitch } from "@/components/ui/VellureControls";
import React from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Check, RotateCcw, SlidersHorizontal, X } from 'lucide-react-native';

export type VendorSortOption = 'recommended' | 'rating' | 'price_asc' | 'price_desc';

export type ExploreFilters = {
  verifiedOnly: boolean;
  minimumRating: number;
  minimumPrice?: number;
  maximumPrice?: number;
  sortBy: VendorSortOption;
};

type Props = {
  visible: boolean;
  filters: ExploreFilters;
  onChange: (filters: ExploreFilters) => void;
  onApply: () => void;
  onReset: () => void;
  onClose: () => void;
};

const SORT_OPTIONS: Array<{ value: VendorSortOption; label: string }> = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'rating', label: 'Highest rated' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
];

const RATING_OPTIONS = [0, 3.5, 4, 4.5];

export function ExploreFilterModal({
  visible,
  filters,
  onChange,
  onApply,
  onReset,
  onClose,
}: Props) {
  const badRange = filters.minimumPrice != null && filters.maximumPrice != null &&
    filters.minimumPrice > filters.maximumPrice;
  const priceValue = (raw: string): number | undefined => {
    const digits = raw.trim().replace(/[₹,\s]/g, '');
    if (!/^\d{1,12}$/.test(digits)) return undefined;
    return Number(digits);
  };
  const update = (patch: Partial<ExploreFilters>) => onChange({ ...filters, ...patch });

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <SlidersHorizontal size={18} color={legacyColorValues["palette-legacy-6f46d9113a"]} />
              <View>
                <Text style={styles.title}>Filters & sorting</Text>
                <Text style={styles.subtitle}>Refine partners for your event</Text>
              </View>
            </View>
            <VellureButton accessibilityRole="button" accessibilityLabel="Close filters" onPress={onClose} style={styles.iconButton}>
              <X size={19} color={legacyColorValues["palette-legacy-6f46d9113a"]} />
            </VellureButton>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
            <View style={styles.switchRow}>
              <View style={styles.switchCopy}>
                <Text style={styles.switchTitle}>Verified partners only</Text>
                <Text style={styles.switchDescription}>Only show profiles currently verified by Vellure</Text>
              </View>
              <VellureSwitch
                value={filters.verifiedOnly}
                onValueChange={(verifiedOnly) => update({ verifiedOnly })}
                trackColor={{ false: legacyColorValues["palette-legacy-567dd2c96e"], true: legacyColorValues["palette-legacy-4090c6c2dd"] }}
                thumbColor={filters.verifiedOnly ? legacyColorValues["palette-legacy-6f46d9113a"] : legacyColorValues["palette-legacy-f2074b6cef"]}
              />
            </View>

            <Text style={styles.sectionLabel}>Minimum rating</Text>
            <View style={styles.chipRowWrap}>
              {RATING_OPTIONS.map((rating) => {
                const selected = filters.minimumRating === rating;
                return (
                  <VellureButton
                    key={rating}
                    onPress={() => update({ minimumRating: rating })}
                    style={[styles.chip, selected && styles.chipSelected]}
                  >
                    {selected && <Check size={12} color={legacyColorValues["palette-legacy-f2074b6cef"]} />}
                    <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                      {rating === 0 ? 'Any rating' : `${rating}+`}
                    </Text>
                  </VellureButton>
                );
              })}
            </View>

            <Text style={styles.sectionLabel}>Starting-price range</Text>
            <View style={styles.priceRow}>
              <VellureTextInput
                value={filters.minimumPrice == null ? '' : String(filters.minimumPrice)}
                onChangeText={(value) => update({ minimumPrice: priceValue(value) })}
                placeholder="Minimum ₹"
                accessibilityLabel="Minimum price in rupees"
                keyboardType="numeric"
                style={styles.priceInput}
                placeholderTextColor={legacyColorValues["palette-legacy-7d5e66643e"]}
              />
              <Text style={styles.priceSeparator}>to</Text>
              <VellureTextInput
                value={filters.maximumPrice == null ? '' : String(filters.maximumPrice)}
                onChangeText={(value) => update({ maximumPrice: priceValue(value) })}
                placeholder="Maximum ₹"
                accessibilityLabel="Maximum price in rupees"
                keyboardType="numeric"
                style={styles.priceInput}
                placeholderTextColor={legacyColorValues["palette-legacy-7d5e66643e"]}
              />
            </View>
            <Text style={styles.helperText}>These are listed prices. Check the unit (per guest, per day, or per event) before comparing.</Text>

            {badRange && <Text accessibilityRole="alert" style={styles.helperText}>Maximum price must be at least the minimum price.</Text>}
            <Text style={styles.sectionLabel}>Sort results</Text>
            <View style={styles.sortList}>
              {SORT_OPTIONS.map((option) => {
                const selected = filters.sortBy === option.value;
                return (
                  <VellureButton
                    key={option.value}
                    onPress={() => update({ sortBy: option.value })}
                    style={[styles.sortOption, selected && styles.sortOptionSelected]}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                  >
                    <Text style={[styles.sortText, selected && styles.sortTextSelected]}>{option.label}</Text>
                    {selected && <Check size={16} color={legacyColorValues["palette-legacy-6f46d9113a"]} />}
                  </VellureButton>
                );
              })}
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <VellureButton onPress={onReset} style={styles.resetButton}>
              <RotateCcw size={15} color={legacyColorValues["palette-legacy-6f46d9113a"]} />
              <Text style={styles.resetText}>Reset</Text>
            </VellureButton>
            <VellureButton onPress={onApply} disabled={badRange} style={styles.applyButton}>
              <Text style={styles.applyText}>Apply filters</Text>
            </VellureButton>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: legacyColorValues["palette-legacy-dc4fdccf52"] },
  sheet: { maxHeight: '88%', backgroundColor: legacyColorValues["palette-legacy-76b13c0c49"], borderTopLeftRadius: 28, borderTopRightRadius: 28 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20, borderBottomWidth: 1, borderBottomColor: legacyColorValues["palette-legacy-607faa6d05"] },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  title: { color: legacyColorValues["palette-legacy-9d46466d1d"], fontSize: 18, fontWeight: '900' },
  subtitle: { color: legacyColorValues["palette-legacy-4d86977c9f"], fontSize: 11, marginTop: 2 },
  iconButton: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: legacyColorValues["palette-legacy-0a71816b6b"] },
  content: { padding: 20, paddingBottom: 28 },
  sectionLabel: { color: legacyColorValues["palette-legacy-9d46466d1d"], fontSize: 13, fontWeight: '900', marginTop: 16, marginBottom: 10 },
  chipRow: { gap: 8, paddingRight: 10 },
  chipRowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 18, borderWidth: 1, borderColor: legacyColorValues["palette-legacy-c97e8c39d3"], backgroundColor: legacyColorValues["palette-legacy-f2074b6cef"], paddingHorizontal: 12, paddingVertical: 8 },
  chipSelected: { backgroundColor: legacyColorValues["palette-legacy-6f46d9113a"], borderColor: legacyColorValues["palette-legacy-6f46d9113a"] },
  chipText: { color: legacyColorValues["palette-legacy-4d86977c9f"], fontSize: 12, fontWeight: '700' },
  chipTextSelected: { color: legacyColorValues["palette-legacy-f2074b6cef"] },
  switchRow: { marginTop: 20, flexDirection: 'row', alignItems: 'center', gap: 16, borderRadius: 16, backgroundColor: legacyColorValues["palette-legacy-f2074b6cef"], borderWidth: 1, borderColor: legacyColorValues["palette-legacy-607faa6d05"], padding: 14 },
  switchCopy: { flex: 1 },
  switchTitle: { color: legacyColorValues["palette-legacy-9d46466d1d"], fontSize: 13, fontWeight: '800' },
  switchDescription: { color: legacyColorValues["palette-legacy-4d86977c9f"], fontSize: 10, lineHeight: 15, marginTop: 3 },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  priceInput: { flex: 1, height: 46, borderRadius: 14, backgroundColor: legacyColorValues["palette-legacy-f2074b6cef"], borderWidth: 1, borderColor: legacyColorValues["palette-legacy-c97e8c39d3"], paddingHorizontal: 12, color: legacyColorValues["palette-legacy-9d46466d1d"], fontSize: 13, fontWeight: '700', outlineStyle: 'none', outlineWidth: 0 } as any,
  priceSeparator: { color: legacyColorValues["palette-legacy-7d5e66643e"], fontSize: 11, fontWeight: '700' },
  helperText: { color: legacyColorValues["palette-legacy-7d5e66643e"], fontSize: 10, lineHeight: 15, marginTop: 7 },
  sortList: { gap: 7 },
  sortOption: { height: 45, paddingHorizontal: 14, borderRadius: 13, borderWidth: 1, borderColor: legacyColorValues["palette-legacy-607faa6d05"], backgroundColor: legacyColorValues["palette-legacy-f2074b6cef"], flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sortOptionSelected: { borderColor: legacyColorValues["palette-legacy-26af852adb"], backgroundColor: legacyColorValues["palette-legacy-75d33871cd"] },
  sortText: { color: legacyColorValues["palette-legacy-4d86977c9f"], fontSize: 12, fontWeight: '700' },
  sortTextSelected: { color: legacyColorValues["palette-legacy-6f46d9113a"], fontWeight: '900' },
  footer: { flexDirection: 'row', gap: 12, padding: 20, paddingBottom: 26, borderTopWidth: 1, borderTopColor: legacyColorValues["palette-legacy-607faa6d05"] },
  resetButton: { width: 105, height: 48, borderRadius: 15, borderWidth: 1, borderColor: legacyColorValues["palette-legacy-35c7a72e4f"], flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  resetText: { color: legacyColorValues["palette-legacy-6f46d9113a"], fontSize: 13, fontWeight: '800' },
  applyButton: { flex: 1, height: 48, borderRadius: 15, backgroundColor: legacyColorValues["palette-legacy-6f46d9113a"], alignItems: 'center', justifyContent: 'center' },
  applyText: { color: legacyColorValues["palette-legacy-f2074b6cef"], fontSize: 13, fontWeight: '900' },
});

