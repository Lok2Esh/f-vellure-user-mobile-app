import { legacyColorValues } from '../../design-system/colors.generated';
import {
  VellureButton } from "@/components/ui/VellureControls";
import React,
  { useState } from 'react';
import {
  View,
  Text,
  Modal,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import { X, AlertTriangle, ShieldAlert, Check } from 'lucide-react-native';
import { colors } from '../../constants/theme';
import { VellureInputField } from '../ui/VellureInputField';

interface ReportVendorModalProps {
  visible: boolean;
  onClose: () => void;
}

const ISSUE_CATEGORIES = [
  'Inaccurate Pricing or Hidden Fees',
  'Unresponsive to Consultation Requests',
  'Unprofessional Conduct or Communication',
  'Date Availability Misrepresentation',
  'Copyright or Portfolio Infringement',
  'Other Safety or Trust Concern',
];

export function ReportVendorModal({ visible, onClose }: ReportVendorModalProps) {
  const [vendorName, setVendorName] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(ISSUE_CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = () => {
    if (!vendorName.trim() || !description.trim()) {
      Alert.alert('Incomplete Form', 'Please provide the vendor name and details of the issue.');
      return;
    }

    Alert.alert(
      'Confirm Submission',
      'Are you sure you wish to submit this report to Vellure Trust & Safety?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Submit Report',
          onPress: () => {
            setIsSubmitting(true);
            setTimeout(() => {
              setIsSubmitting(false);
              Alert.alert(
                'Report Submitted',
                'Thank you for helping keep Vellure safe and transparent. Our Trust & Safety team will review this partner.'
              );
              setVendorName('');
              setDescription('');
              onClose();
            }, 600);
          },
        },
      ]
    );
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <ShieldAlert size={18} color={legacyColorValues["palette-legacy-79116b8f08"]} />
              <Text style={styles.title}>Report a Vendor or Listing</Text>
            </View>
            <VellureButton onPress={onClose} style={styles.closeBtn}>
              <X size={18} color={legacyColorValues["palette-legacy-9d46466d1d"]} />
            </VellureButton>
          </View>

          {/* Safety Notice */}
          <View style={styles.warningBox}>
            <AlertTriangle size={14} color={legacyColorValues["palette-legacy-13b406d84d"]} />
            <Text style={styles.warningText}>
              For emergency situations, please contact local emergency authorities immediately.
            </Text>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
            <VellureInputField
              label="Partner / Vendor Business Name"
              value={vendorName}
              onChangeText={setVendorName}
              placeholder="e.g. Fort Patiala or Studio Name"
            />

            <Text style={styles.inputLabel}>Issue Category</Text>
            <View style={styles.categoriesList}>
              {ISSUE_CATEGORIES.map((cat) => {
                const isSelected = selectedCategory === cat;
                return (
                  <VellureButton
                    key={cat}
                    style={[styles.catOption, isSelected && styles.catOptionActive]}
                    onPress={() => setSelectedCategory(cat)}
                  >
                    <Text style={[styles.catOptionText, isSelected && styles.catOptionTextActive]}>
                      {cat}
                    </Text>
                    {isSelected && <Check size={14} color={legacyColorValues["palette-legacy-6f46d9113a"]} />}
                  </VellureButton>
                );
              })}
            </View>

            <VellureInputField
              label="Detailed Description"
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
              placeholder="Please describe what occurred, including dates and specific quotes or interactions..."
            />

            <VellureButton
              style={styles.submitBtn}
              onPress={handleSubmit}
              disabled={isSubmitting}
              activeOpacity={0.88}
            >
              <Text style={styles.submitBtnText}>Review & Submit Report</Text>
            </VellureButton>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: legacyColorValues["palette-legacy-a8f7ed0781"],
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: legacyColorValues["palette-legacy-f2074b6cef"],
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    padding: 20,
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    color: legacyColorValues["palette-legacy-9d46466d1d"],
    fontSize: 16,
    fontWeight: '900',
  },
  closeBtn: {
    padding: 4,
  },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: legacyColorValues["palette-legacy-5106142d0d"],
    padding: 10,
    borderRadius: 12,
    gap: 6,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-3fd4e05297"],
  },
  warningText: {
    color: legacyColorValues["palette-legacy-90b141cff8"],
    fontSize: 11,
    fontWeight: '600',
    flex: 1,
    lineHeight: 15,
  },
  scroll: {
    paddingBottom: 28,
  },
  inputLabel: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
    marginBottom: 4,
    marginTop: 8,
  },
  input: {
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 42,
    fontSize: 12,
    color: legacyColorValues["palette-legacy-9d46466d1d"],
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
    marginBottom: 8,
    outlineStyle: 'none',
    outlineWidth: 0,
  } as any,
  categoriesList: {
    gap: 6,
    marginBottom: 10,
  },
  catOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    gap: 8,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
  },
  catOptionActive: {
    borderColor: legacyColorValues["palette-legacy-6f46d9113a"],
    backgroundColor: legacyColorValues["palette-legacy-de3794af84"],
  },
  catOptionText: {
    color: legacyColorValues["palette-legacy-4d86977c9f"],
    fontSize: 11,
    fontWeight: '600',
  },
  catOptionTextActive: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontWeight: '800',
  },
  descInput: {
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    borderRadius: 12,
    padding: 12,
    fontSize: 12,
    color: legacyColorValues["palette-legacy-9d46466d1d"],
    minHeight: 70,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
    outlineStyle: 'none',
    outlineWidth: 0,
  } as any,
  submitBtn: {
    backgroundColor: legacyColorValues["palette-legacy-79116b8f08"],
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 16,
  },
  submitBtnText: {
    color: legacyColorValues["palette-legacy-f2074b6cef"],
    fontSize: 12,
    fontWeight: '800',
  },
});
