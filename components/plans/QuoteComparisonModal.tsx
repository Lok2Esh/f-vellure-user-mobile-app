import { legacyColorValues } from '../../design-system/colors.generated';
import {
  VellureButton } from "@/components/ui/VellureControls";
import React from 'react';
import {
  View,
  Text,
  Modal,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import {
  X,
  Star,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  IndianRupee,
  Check,
  Clock,
  Sparkles,
} from 'lucide-react-native';
import { VendorQuote } from '../../services/api';
import { colors } from '../../constants/theme';

interface QuoteComparisonModalProps {
  visible: boolean;
  quotes: VendorQuote[];
  onClose: () => void;
  onSelectPreferred: (quote: VendorQuote) => void;
}

export function QuoteComparisonModal({
  visible,
  quotes,
  onClose,
  onSelectPreferred,
}: QuoteComparisonModalProps) {
  if (quotes.length === 0) return null;

  const handleSelect = (quote: VendorQuote) => {
    Alert.alert(
      'Select Preferred Quote',
      `Set "${quote.vendorName}" (₹${quote.totalAmount.toLocaleString('en-IN')}) as your preferred partner for this service? Final arrangements will be confirmed directly with the vendor.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm Preferred Choice',
          onPress: () => {
            onSelectPreferred(quote);
            onClose();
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
            <View>
              <Text style={styles.title}>Quotation Comparison</Text>
              <Text style={styles.subtitle}>Side-by-side benchmark & inclusion review</Text>
            </View>
            <VellureButton onPress={onClose} style={styles.closeBtn}>
              <X size={18} color={legacyColorValues["palette-legacy-9d46466d1d"]} />
            </VellureButton>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={true}
            contentContainerStyle={styles.tableScroll}
          >
            {quotes.map((q) => {
              const isAccepted = q.status === 'ACCEPTED_BY_CUSTOMER';
              return (
                <View key={q.id} style={[styles.column, isAccepted && styles.columnAccepted]}>
                  {/* Top Vendor Card */}
                  <View style={styles.vendorHeader}>
                    {isAccepted && (
                      <View style={styles.preferredBadge}>
                        <CheckCircle2 size={10} color={legacyColorValues["palette-legacy-7d4ff8ff7b"]} />
                        <Text style={styles.preferredBadgeText}>Preferred Choice</Text>
                      </View>
                    )}
                    <Text style={styles.vendorName} numberOfLines={1}>
                      {q.vendorName}
                    </Text>
                    <View style={styles.ratingRow}>
                      <Star size={11} color={legacyColorValues["palette-legacy-ab070ae310"]} fill={legacyColorValues["palette-legacy-ab070ae310"]} />
                      <Text style={styles.ratingText}>{q.vendorRating.toFixed(1)}</Text>
                      <Text style={styles.cityText}>• {q.vendorCity}</Text>
                    </View>

                    <Text style={styles.totalPrice}>
                      ₹{q.totalAmount.toLocaleString('en-IN')}
                    </Text>
                    {q.priceUnit ? <Text style={styles.unitText}>{q.priceUnit}</Text> : null}
                  </View>

                  {/* Included Items */}
                  <Text style={styles.fieldHeading}>Included Inclusions</Text>
                  <View style={styles.inclusionsList}>
                    {q.includedItems.map((item) => (
                      <View key={item.id} style={styles.incItem}>
                        <Check size={12} color={legacyColorValues["palette-legacy-250529f8a9"]} />
                        <Text style={styles.incItemText}>{item.title}</Text>
                      </View>
                    ))}
                  </View>

                  {/* Excluded Items */}
                  {q.excludedItems.length > 0 && (
                    <>
                      <Text style={styles.fieldHeading}>Exclusions</Text>
                      <View style={styles.exclusionsList}>
                        {q.excludedItems.map((item, idx) => (
                          <View key={idx} style={styles.excItem}>
                            <X size={11} color={legacyColorValues["palette-legacy-79116b8f08"]} />
                            <Text style={styles.excItemText}>{item}</Text>
                          </View>
                        ))}
                      </View>
                    </>
                  )}

                  {/* Partner Perk */}
                  {q.partnerOffer && (
                    <View style={styles.perkBox}>
                      <Sparkles size={11} color={legacyColorValues["palette-legacy-33217be296"]} />
                      <Text style={styles.perkText}>{q.partnerOffer}</Text>
                    </View>
                  )}

                  {/* Policy & Validity */}
                  <View style={styles.policyBox}>
                    <Clock size={11} color={legacyColorValues["palette-legacy-1e0d638989"]} />
                    <Text style={styles.policyText}>Valid until {q.validUntil}</Text>
                  </View>

                  {/* Accept Button */}
                  <VellureButton
                    style={[styles.selectBtn, isAccepted && styles.selectBtnAccepted]}
                    onPress={() => handleSelect(q)}
                    activeOpacity={0.85}
                  >
                    <Text style={[styles.selectBtnText, isAccepted && styles.selectBtnTextAccepted]}>
                      {isAccepted ? 'Currently Preferred' : 'Select as Preferred'}
                    </Text>
                  </VellureButton>
                </View>
              );
            })}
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
    marginBottom: 16,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: legacyColorValues["palette-legacy-3fba4a49f8"],
  },
  title: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 17,
    fontWeight: '900',
  },
  subtitle: {
    color: legacyColorValues["palette-legacy-4d86977c9f"],
    fontSize: 11,
    fontWeight: '500',
    marginTop: 1,
  },
  closeBtn: {
    padding: 4,
  },
  tableScroll: {
    paddingBottom: 28,
    gap: 12,
  },
  column: {
    width: 270,
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
  },
  columnAccepted: {
    borderColor: legacyColorValues["palette-legacy-52cca7c6db"],
    backgroundColor: legacyColorValues["palette-legacy-1167f3d732"],
  },
  vendorHeader: {
    backgroundColor: legacyColorValues["palette-legacy-f2074b6cef"],
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
  },
  preferredBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: legacyColorValues["palette-legacy-64033be9a6"],
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    alignSelf: 'flex-start',
    gap: 3,
    marginBottom: 4,
  },
  preferredBadgeText: {
    color: legacyColorValues["palette-legacy-7d4ff8ff7b"],
    fontSize: 9,
    fontWeight: '800',
  },
  vendorName: {
    color: legacyColorValues["palette-legacy-9d46466d1d"],
    fontSize: 14,
    fontWeight: '900',
    marginBottom: 2,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginBottom: 6,
  },
  ratingText: {
    color: legacyColorValues["palette-legacy-9d46466d1d"],
    fontSize: 11,
    fontWeight: '800',
  },
  cityText: {
    color: legacyColorValues["palette-legacy-4d86977c9f"],
    fontSize: 11,
  },
  totalPrice: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 18,
    fontWeight: '900',
  },
  unitText: {
    color: legacyColorValues["palette-legacy-4d86977c9f"],
    fontSize: 10,
    fontWeight: '600',
  },
  fieldHeading: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
    marginBottom: 6,
    marginTop: 6,
  },
  inclusionsList: {
    gap: 5,
    marginBottom: 8,
  },
  incItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  incItemText: {
    color: legacyColorValues["palette-legacy-9d46466d1d"],
    fontSize: 11,
    fontWeight: '600',
    flex: 1,
  },
  exclusionsList: {
    gap: 4,
    marginBottom: 8,
  },
  excItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  excItemText: {
    color: legacyColorValues["palette-legacy-1e0d638989"],
    fontSize: 10,
    flex: 1,
  },
  perkBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: legacyColorValues["palette-legacy-de3794af84"],
    padding: 8,
    borderRadius: 8,
    gap: 4,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-4646798648"],
  },
  perkText: {
    color: legacyColorValues["palette-legacy-33217be296"],
    fontSize: 10,
    fontWeight: '800',
    flex: 1,
  },
  policyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 12,
  },
  policyText: {
    color: legacyColorValues["palette-legacy-4d86977c9f"],
    fontSize: 10,
    fontWeight: '600',
  },
  selectBtn: {
    backgroundColor: legacyColorValues["palette-legacy-6f46d9113a"],
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
  },
  selectBtnAccepted: {
    backgroundColor: legacyColorValues["palette-legacy-64033be9a6"],
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-52cca7c6db"],
  },
  selectBtnText: {
    color: legacyColorValues["palette-legacy-f2074b6cef"],
    fontSize: 11,
    fontWeight: '800',
  },
  selectBtnTextAccepted: {
    color: legacyColorValues["palette-legacy-7d4ff8ff7b"],
  },
});
