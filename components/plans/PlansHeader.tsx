import { legacyColorValues } from '../../design-system/colors.generated';
import {
  VellureButton } from "@/components/ui/VellureControls";
import React from 'react';
import { View,
  Text,
  StyleSheet,
} from 'react-native';
import { Plus, SlidersHorizontal } from 'lucide-react-native';
import { colors } from '../../constants/theme';
import { VellureSearchInput } from '../ui/VellureInputField';

interface PlansHeaderProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onNewPlanPress: () => void;
  onFilterPress?: () => void;
}

export function PlansHeader({
  searchQuery,
  onSearchChange,
  onNewPlanPress,
  onFilterPress,
}: PlansHeaderProps) {
  return (
    <View style={styles.header}>
      <View style={styles.titleRow}>
        <View>
          <Text style={styles.subtitle}>Planning Workspace</Text>
          <Text style={styles.title}>My Event Plans</Text>
        </View>

        <VellureButton
          style={styles.newPlanBtn}
          onPress={onNewPlanPress}
          activeOpacity={0.88}
          accessibilityRole="button"
          accessibilityLabel="Create a new event plan"
        >
          <Plus size={16} color={legacyColorValues["palette-legacy-f2074b6cef"]} strokeWidth={2.5} />
          <Text style={styles.newPlanBtnText}>New Plan</Text>
        </VellureButton>
      </View>

      <Text style={styles.description}>
        Plan, compare, and coordinate every part of your celebration.
      </Text>

      {/* Search & Filter Bar */}
      <View style={styles.searchRow}>
        <VellureSearchInput
          value={searchQuery}
          onChangeText={onSearchChange}
          onClear={() => onSearchChange('')}
          placeholder="Search plans by name, city, or event type..."
        />

        {onFilterPress && (
          <VellureButton
            style={styles.filterBtn}
            onPress={onFilterPress}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Filter plans"
          >
            <SlidersHorizontal size={16} color={legacyColorValues["palette-legacy-6f46d9113a"]} />
          </VellureButton>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: 52,
    paddingHorizontal: 20,
    backgroundColor: legacyColorValues["palette-legacy-76b13c0c49"],
    paddingBottom: 14,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  subtitle: {
    color: legacyColorValues["palette-legacy-4d86977c9f"],
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  title: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: -0.3,
  },
  newPlanBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: legacyColorValues["palette-legacy-6f46d9113a"],
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 14,
    gap: 6,
    shadowColor: legacyColorValues["palette-legacy-6f46d9113a"],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  newPlanBtnText: {
    color: legacyColorValues["palette-legacy-f2074b6cef"],
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.2,
  },
  description: {
    color: legacyColorValues["palette-legacy-4d86977c9f"],
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 12,
  },
  searchRow: {
    flexDirection: 'row',
    gap: 10,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: legacyColorValues["palette-legacy-f2074b6cef"],
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 44,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
    shadowColor: legacyColorValues["palette-legacy-6f46d9113a"],
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    color: legacyColorValues["palette-legacy-9d46466d1d"],
    fontSize: 12,
    fontWeight: '600',
    outlineStyle: 'none',
    outlineWidth: 0,
  } as any,
  clearBtn: {
    padding: 4,
  },
  filterBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: legacyColorValues["palette-legacy-f2074b6cef"],
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
  },
});
