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
} from 'react-native';
import {
  X,
  FileText,
  Calendar,
  Users,
  MapPin,
  IndianRupee,
  ChevronRight,
  ExternalLink,
} from 'lucide-react-native';
import { router } from 'expo-router';
import { EventInquiry } from '../../services/api';
import { colors } from '../../constants/theme';
import { EmptyStateCard } from '../ui/EmptyStateCard';
import { InquiryCard } from '../ui/InquiryCard';

interface EnquiriesModalProps {
  visible: boolean;
  inquiries: EventInquiry[];
  onClose: () => void;
}

type StatusFilter = 'All' | 'Sent' | 'Under Review' | 'Quote Ready' | 'Confirmed';

export function EnquiriesModal({ visible, inquiries, onClose }: EnquiriesModalProps) {
  const [selectedStatus, setSelectedStatus] = useState<StatusFilter>('All');

  const filteredInquiries = inquiries.filter((inq) => {
    if (selectedStatus === 'All') return true;
    if (selectedStatus === 'Sent') return inq.status === 'Inquiry Sent';
    return inq.status === selectedStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Quote Ready':
        return { bg: legacyColorValues["palette-legacy-64033be9a6"], text: legacyColorValues["palette-legacy-7d4ff8ff7b"], border: legacyColorValues["palette-legacy-92cef0afb6"] };
      case 'Under Review':
        return { bg: legacyColorValues["palette-legacy-61eaaf6f10"], text: legacyColorValues["palette-legacy-d139a66934"], border: legacyColorValues["palette-legacy-b9669148c0"] };
      case 'Confirmed':
        return { bg: legacyColorValues["palette-legacy-378d49c086"], text: legacyColorValues["palette-legacy-5a3288f78e"], border: legacyColorValues["palette-legacy-80202c8d8e"] };
      default:
        return { bg: legacyColorValues["palette-legacy-5106142d0d"], text: legacyColorValues["palette-legacy-13b406d84d"], border: legacyColorValues["palette-legacy-3fd4e05297"] };
    }
  };

  const handleOpenTarget = (inq: EventInquiry) => {
    onClose();
    if (!inq.isPackage && inq.targetId) {
      router.push(`/vendor/${inq.targetId}`);
    } else {
      router.push('/(tabs)/budget');
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Enquiries & Quotations</Text>
              <Text style={styles.subtitle}>Track your partner quotation requests</Text>
            </View>
            <VellureButton onPress={onClose} style={styles.closeBtn}>
              <X size={18} color={legacyColorValues["palette-legacy-9d46466d1d"]} />
            </VellureButton>
          </View>

          {/* Status Tabs */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.statusTabsScroll}
          >
            {(['All', 'Sent', 'Under Review', 'Quote Ready', 'Confirmed'] as const).map((s) => {
              const count =
                s === 'All'
                  ? inquiries.length
                  : s === 'Sent'
                  ? inquiries.filter((i) => i.status === 'Inquiry Sent').length
                  : inquiries.filter((i) => i.status === s).length;
              const isActive = selectedStatus === s;
              return (
                <VellureButton
                  key={s}
                  style={[styles.statusTab, isActive && styles.statusTabActive]}
                  onPress={() => setSelectedStatus(s)}
                >
                  <Text style={[styles.statusTabText, isActive && styles.statusTabTextActive]}>
                    {s} ({count})
                  </Text>
                </VellureButton>
              );
            })}
          </ScrollView>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
            {filteredInquiries.length === 0 ? (
              <EmptyStateCard
                icon={<FileText size={32} color={legacyColorValues["palette-legacy-84966afa5b"]} />}
                title="No Enquiries Found"
                description={
                  selectedStatus === 'All'
                    ? 'You have not submitted any quotation or consultation requests yet.'
                    : `No inquiries currently marked as "${selectedStatus}".`
                }
                actionText="Explore Partners"
                onAction={() => {
                  onClose();
                  router.push('/(tabs)/vendors');
                }}
              />
            ) : (
              filteredInquiries.map((inq) => (
                <InquiryCard
                  key={inq.id}
                  inquiry={inq}
                  onPressTarget={handleOpenTarget}
                  ctaText={inq.isPackage ? 'View Package' : 'View Partner Profile'}
                />
              ))
            )}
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
  statusTabsScroll: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 12,
  },
  statusTab: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
  },
  statusTabActive: {
    backgroundColor: legacyColorValues["palette-legacy-6f46d9113a"],
    borderColor: legacyColorValues["palette-legacy-6f46d9113a"],
  },
  statusTabText: {
    color: legacyColorValues["palette-legacy-4d86977c9f"],
    fontSize: 11,
    fontWeight: '700',
  },
  statusTabTextActive: {
    color: legacyColorValues["palette-legacy-f2074b6cef"],
    fontWeight: '800',
  },
  scroll: {
    paddingBottom: 28,
  },
  inquiryCard: {
    backgroundColor: legacyColorValues["palette-legacy-f2074b6cef"],
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
    marginBottom: 12,
    shadowColor: legacyColorValues["palette-legacy-6f46d9113a"],
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  inquiryTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  inquiryInfo: {
    flex: 1,
    paddingRight: 8,
  },
  inquiryCategory: {
    color: legacyColorValues["palette-legacy-1e0d638989"],
    fontSize: 9,
    fontWeight: '800',
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  inquiryTitle: {
    color: legacyColorValues["palette-legacy-9d46466d1d"],
    fontSize: 14,
    fontWeight: '900',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '800',
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    padding: 8,
    borderRadius: 10,
    marginBottom: 8,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  metaText: {
    color: legacyColorValues["palette-legacy-35f334d130"],
    fontSize: 10,
    fontWeight: '700',
  },
  notesBox: {
    backgroundColor: legacyColorValues["palette-legacy-76b13c0c49"],
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-5eafddacf4"],
    marginBottom: 8,
  },
  notesText: {
    color: legacyColorValues["palette-legacy-b211c366dd"],
    fontSize: 10,
    fontStyle: 'italic',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: legacyColorValues["palette-legacy-3fba4a49f8"],
  },
  refText: {
    color: legacyColorValues["palette-legacy-6beb1be003"],
    fontSize: 10,
    fontWeight: '600',
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  actionBtnText: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 11,
    fontWeight: '800',
  },
});
