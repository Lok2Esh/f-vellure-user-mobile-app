import { legacyColorValues } from '../../design-system/colors.generated';
import {
  VellureButton,
  VellureFieldTrigger,
} from "@/components/ui/VellureControls";
import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  ScrollView,
  StyleSheet,
  Pressable,
} from 'react-native';
import { X } from 'lucide-react-native';
import { VellureChoiceList } from './VellureChoiceList';
import { VellureSearchInput } from './VellureInputField';

interface FormDropdownProps {
  label: string;
  icon?: React.ReactNode;
  width?: string | number;
  value: string;
  options: string[];
  onChange: (value: string) => void;
  placeholder?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
}

export function FormDropdown({
  label,
  icon,
  width = '100%',
  value,
  options,
  onChange,
  placeholder = 'Select...',
  searchable,
  searchPlaceholder,
}: FormDropdownProps) {
  const [modalVisible, setModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const isSearchEnabled = searchable ?? options.length >= 6;

  const filteredOptions = React.useMemo(() => {
    if (!isSearchEnabled || !searchQuery.trim()) return options;
    const q = searchQuery.trim().toLowerCase();
    return options.filter((opt) => opt.toLowerCase().includes(q));
  }, [options, isSearchEnabled, searchQuery]);

  const handleSelect = (opt: string) => {
    onChange(opt);
    setSearchQuery('');
    setModalVisible(false);
  };

  const handleOpen = () => {
    setSearchQuery('');
    setModalVisible(true);
  };

  const handleClose = () => {
    setSearchQuery('');
    setModalVisible(false);
  };

  return (
    <View style={{ width: width as any }}>
      {/* Label & Icon */}
      <View style={styles.labelRow}>
        {icon}
        <Text style={styles.labelText}>
          {label}
        </Text>
      </View>

      {/* Dropdown Trigger Field */}
      <VellureFieldTrigger
        value={value}
        placeholder={placeholder}
        kind="dropdown"
        onPress={handleOpen}
        activeOpacity={0.7}
        accessibilityLabel={`${label}: ${value || placeholder}`}
      />

      {/* Selection Modal Sheet - Renders above all views, modals, and scrollviews */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={handleClose}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={handleClose}
        >
          <Pressable
            style={styles.modalSheet}
            onPress={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleRow}>
                {icon}
                <Text style={styles.modalTitle}>{label}</Text>
              </View>
              <VellureButton
                style={styles.closeBtn}
                onPress={handleClose}
                accessibilityLabel="Close options"
              >
                <X size={18} color={legacyColorValues["palette-legacy-6f46d9113a"]} />
              </VellureButton>
            </View>

            {/* Search Input */}
            {isSearchEnabled && (
              <View style={styles.searchWrap}>
                <VellureSearchInput
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  onClear={() => setSearchQuery('')}
                  placeholder={searchPlaceholder || `Search ${label.toLowerCase()}...`}
                  size="compact"
                />
              </View>
            )}

            {/* Options List */}
            <ScrollView
              style={styles.optionsList}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {filteredOptions.length === 0 ? (
                <View style={styles.emptyOptions}>
                  <Text style={styles.emptyOptionsText}>No matches found</Text>
                </View>
              ) : (
                <VellureChoiceList options={filteredOptions.map(label => ({id: label, label}))}
                  selected={value} onSelect={handleSelect} />
              )}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
    marginLeft: 2,
    gap: 4,
  },
  labelText: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: legacyColorValues["palette-legacy-a8f7ed0781"],
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  modalSheet: {
    width: '100%',
    maxWidth: 380,
    maxHeight: '75%',
    backgroundColor: legacyColorValues["palette-legacy-f2074b6cef"],
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-39ad944c8e"],
    shadowColor: legacyColorValues["palette-legacy-7b2817bf9b"],
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.25,
    shadowRadius: 24,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: legacyColorValues["palette-legacy-85557e88c5"],
    marginBottom: 8,
  },
  modalTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  modalTitle: {
    color: legacyColorValues["palette-legacy-dc73204e13"],
    fontSize: 16,
    fontWeight: '900',
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchWrap: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: legacyColorValues["palette-legacy-940db2258f"],
    marginBottom: 6,
  },
  emptyOptions: {
    paddingVertical: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyOptionsText: {
    color: legacyColorValues["palette-legacy-f610970ff4"],
    fontSize: 13,
    fontWeight: '500',
  },
  optionsList: {
    maxHeight: 320,
  },
});
