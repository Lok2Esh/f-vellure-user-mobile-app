import { legacyColorValues } from '../../design-system/colors.generated';
import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Pressable,
} from 'react-native';
import {
  X,
  Sparkles,
  Check,
  PartyPopper,
  Heart,
  Calendar,
} from 'lucide-react-native';
import { VellureButton } from '@/components/ui/VellureControls';
import { VellureSearchInput } from './VellureInputField';
import { useCatalogue } from '../../services/catalogue';
import { CatalogueState } from './CatalogueState';

export interface CelebrationTypePickerModalProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (celebrationType: string, categoryId: string) => void;
  selectedType?: string;
}

export function CelebrationTypePickerModal({
  visible,
  onClose,
  onSelect,
  selectedType = '',
}: CelebrationTypePickerModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const { items, loading, error, retry } = useCatalogue('celebrations', visible);
  const options = useMemo(() => items.map(item => item.name), [items]);

  const trimmedQuery = searchQuery.trim().toLowerCase();

  // Filtered list
  const filteredOptions = useMemo(() => {
    if (!trimmedQuery) return null;
    return options.filter((opt) => opt.toLowerCase().includes(trimmedQuery));
  }, [options, trimmedQuery]);

  const availableGroups = useMemo(() => {
    const groups = new Map<string,string[]>();
    for (const item of items) { const list = groups.get(item.group) || []; list.push(item.name); groups.set(item.group,list); }
    return Array.from(groups, ([name, types]) => ({ name, types }));
  }, [items]);

  const handleSelect = (item: string) => {
    const choice=items.find(option=>option.name===item);
    if (!choice) return;
    setSearchQuery('');
    onSelect(choice.name,choice.id);
    onClose();
  };

  const handleClose = () => {
    setSearchQuery('');
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.overlay}
      >
        <Pressable style={styles.backdrop} onPress={handleClose} />

        <View style={styles.sheetContainer}>
          {/* Handle bar */}
          <View style={styles.dragHandle} />

          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <View style={styles.headerIconWrap}>
                <Sparkles size={16} color={legacyColorValues["palette-legacy-6f46d9113a"]} />
              </View>
              <View>
                <Text style={styles.headerTitle}>Select Celebration Type</Text>
                <Text style={styles.headerSubtitle}>
                  Choose or search for your event type
                </Text>
              </View>
            </View>

            <VellureButton
              style={styles.closeBtn}
              onPress={handleClose}
              accessibilityLabel="Close celebration type picker"
            >
              <X size={18} color={legacyColorValues["palette-legacy-6f46d9113a"]} />
            </VellureButton>
          </View>

          {/* Search Bar */}
          <View style={styles.searchSection}>
            <VellureSearchInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              onClear={() => setSearchQuery('')}
              placeholder="Search celebration type (e.g. Wedding, Birthday)..."
            />
          </View>

          {/* List Content */}
          <ScrollView
            style={styles.listScroll}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.listContent}
          >
            {/* Search Results Mode */}
            {loading || error || !items.length ? <CatalogueState loading={loading} error={error} retry={retry} empty="No supported celebrations available."/> : filteredOptions !== null ? (
              <View>
                <View style={styles.resultsCountRow}>
                  <Text style={styles.sectionHeaderLabel}>
                    MATCHING CELEBRATIONS ({filteredOptions.length})
                  </Text>
                </View>

                {filteredOptions.length > 0 ? (
                  filteredOptions.map((opt) => {
                    const isSelected =
                      selectedType.toLowerCase() === opt.toLowerCase();
                    return (
                      <VellureButton
                        key={opt}
                        style={[
                          styles.optionItem,
                          isSelected && styles.optionItemActive,
                        ]}
                        onPress={() => handleSelect(opt)}
                      >
                        <View style={styles.optionLeft}>
                          <View
                            style={[
                              styles.optionDot,
                              isSelected && styles.optionDotActive,
                            ]}
                          />
                          <Text
                            style={[
                              styles.optionText,
                              isSelected && styles.optionTextActive,
                            ]}
                          >
                            {opt}
                          </Text>
                        </View>

                        {isSelected && (
                          <View style={styles.checkWrap}>
                            <Check size={14} color={legacyColorValues["palette-legacy-6f46d9113a"]} strokeWidth={2.5} />
                          </View>
                        )}
                      </VellureButton>
                    );
                  })
                ) : (
                  <View style={styles.emptyWrap}>
                    <Text style={styles.emptyTitle}>
                      No celebration found matching "{searchQuery}"
                    </Text>
                    <Text style={styles.emptySubtitle}>
                      Try another search or choose a supported celebration.
                    </Text>
                  </View>
                )}

              </View>
            ) : (
              /* Categorized Groups Mode */
              availableGroups.map((category) => (
                <View key={category.name} style={styles.categoryBlock}>
                  <View style={styles.categoryHeader}>
                    <Text style={styles.categoryTitle}>{category.name}</Text>
                  </View>

                  <View style={styles.categoryItemsGrid}>
                    {category.types.map((type) => {
                      const isSelected =
                        selectedType.toLowerCase() === type.toLowerCase();
                      return (
                        <VellureButton
                          key={type}
                          style={[
                            styles.optionItem,
                            isSelected && styles.optionItemActive,
                          ]}
                          onPress={() => handleSelect(type)}
                        >
                          <View style={styles.optionLeft}>
                            <View
                              style={[
                                styles.optionDot,
                                isSelected && styles.optionDotActive,
                              ]}
                            />
                            <Text
                              style={[
                                styles.optionText,
                                isSelected && styles.optionTextActive,
                              ]}
                            >
                              {type}
                            </Text>
                          </View>

                          {isSelected && (
                            <View style={styles.checkWrap}>
                              <Check
                                size={14}
                                color={legacyColorValues["palette-legacy-6f46d9113a"]}
                                strokeWidth={2.5}
                              />
                            </View>
                          )}
                        </VellureButton>
                      );
                    })}
                  </View>
                </View>
              ))
            )}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: legacyColorValues["palette-legacy-a8f7ed0781"],
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  sheetContainer: {
    backgroundColor: legacyColorValues["palette-legacy-f2074b6cef"],
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    maxHeight: '85%',
    minHeight: 480,
    borderTopWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
    paddingBottom: Platform.OS === 'ios' ? 36 : 24,
    shadowColor: legacyColorValues["palette-legacy-7b2817bf9b"],
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 0.15,
    shadowRadius: 18,
    elevation: 20,
  },
  dragHandle: {
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: legacyColorValues["palette-legacy-7d7bbba975"],
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 6,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: legacyColorValues["palette-legacy-940db2258f"],
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    color: legacyColorValues["palette-legacy-dc73204e13"],
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  headerSubtitle: {
    color: legacyColorValues["palette-legacy-2130957955"],
    fontSize: 11.5,
    fontWeight: '500',
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchSection: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 8,
  },
  quickPicksWrap: {
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  sectionHeaderLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    color: legacyColorValues["palette-legacy-84966afa5b"],
    marginBottom: 8,
  },
  quickPillsRow: {
    gap: 8,
    paddingBottom: 4,
  },
  quickPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
  },
  quickPillActive: {
    backgroundColor: legacyColorValues["palette-legacy-6f46d9113a"],
    borderColor: legacyColorValues["palette-legacy-6f46d9113a"],
  },
  quickPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: legacyColorValues["palette-legacy-35f334d130"],
  },
  quickPillTextActive: {
    color: legacyColorValues["palette-legacy-f2074b6cef"],
  },
  listScroll: {
    flex: 1,
    paddingHorizontal: 20,
  },
  listContent: {
    paddingTop: 8,
    paddingBottom: 32,
  },
  categoryBlock: {
    marginBottom: 16,
  },
  categoryHeader: {
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: legacyColorValues["palette-legacy-940db2258f"],
    marginBottom: 6,
  },
  categoryTitle: {
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    color: legacyColorValues["palette-legacy-90f8feef6a"],
  },
  categoryItemsGrid: {
    gap: 2,
  },
  resultsCountRow: {
    paddingVertical: 6,
    marginBottom: 4,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 14,
    marginVertical: 2,
    backgroundColor: legacyColorValues["palette-legacy-f2074b6cef"],
  },
  optionItemActive: {
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-39ad944c8e"],
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  optionDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: legacyColorValues["palette-legacy-b7edda7aa4"],
  },
  optionDotActive: {
    backgroundColor: legacyColorValues["palette-legacy-84966afa5b"],
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  optionText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: legacyColorValues["palette-legacy-00b38b9322"],
    flex: 1,
  },
  optionTextActive: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontWeight: '800',
  },
  checkWrap: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: legacyColorValues["palette-legacy-9feaed5ab7"],
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyWrap: {
    paddingVertical: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: legacyColorValues["palette-legacy-35f334d130"],
    textAlign: 'center',
    marginBottom: 4,
  },
  emptySubtitle: {
    fontSize: 12,
    color: legacyColorValues["palette-legacy-f610970ff4"],
    textAlign: 'center',
  },
  customAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-84966afa5b"],
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginTop: 12,
  },
  customAddBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: legacyColorValues["palette-legacy-6f46d9113a"],
  },
});
