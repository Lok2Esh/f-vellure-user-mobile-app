import { legacyColorValues } from '../../design-system/colors.generated';
import {
  VellureButton } from "@/components/ui/VellureControls";
import React from 'react';
import { View,
  Text,
  StyleSheet,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { Calendar, Users, MapPin, IndianRupee, ChevronRight, Store, Package } from 'lucide-react-native';
import { EventInquiry } from '../../services/api';
import { colors } from '../../constants/theme';

export interface InquiryCardProps {
  inquiry: EventInquiry;
  onPressTarget?: (inquiry: EventInquiry) => void;
  containerStyle?: StyleProp<ViewStyle>;
  ctaText?: string;
}

export function formatInquiryStatus(status: string) {
  switch (status) {
    case 'Quote Ready':
      return { bg: legacyColorValues["palette-legacy-64033be9a6"], text: legacyColorValues["palette-legacy-7d4ff8ff7b"], border: legacyColorValues["palette-legacy-92cef0afb6"], label: 'Quote Ready' };
    case 'Under Review':
      return { bg: legacyColorValues["palette-legacy-61eaaf6f10"], text: legacyColorValues["palette-legacy-d139a66934"], border: legacyColorValues["palette-legacy-b9669148c0"], label: 'Under Review' };
    case 'Confirmed':
      return { bg: legacyColorValues["palette-legacy-378d49c086"], text: legacyColorValues["palette-legacy-5a3288f78e"], border: legacyColorValues["palette-legacy-80202c8d8e"], label: 'Confirmed Plan' };
    default:
      return { bg: legacyColorValues["palette-legacy-5106142d0d"], text: legacyColorValues["palette-legacy-13b406d84d"], border: legacyColorValues["palette-legacy-3fd4e05297"], label: 'Inquiry Sent' };
  }
}

export function InquiryCard({
  inquiry,
  onPressTarget,
  containerStyle,
  ctaText,
}: InquiryCardProps) {
  const badge = formatInquiryStatus(inquiry.status);
  const formattedDate = inquiry.createdAt
    ? new Date(inquiry.createdAt).toLocaleDateString('en-IN', {
        month: 'short',
        day: 'numeric',
      })
    : '';

  return (
    <View style={[styles.card, containerStyle]}>
      {/* Top Header */}
      <View style={styles.topRow}>
        <View style={styles.leftInfo}>
          <Text style={styles.categoryText}>
            {inquiry.targetCategory} {inquiry.isPackage ? '• Curated Package' : ''}
          </Text>
          <Text style={styles.titleText}>{inquiry.targetName}</Text>
        </View>

        <View style={[styles.badge, { backgroundColor: badge.bg, borderColor: badge.border }]}>
          <Text style={[styles.badgeText, { color: badge.text }]}>{badge.label}</Text>
        </View>
      </View>

      {/* Metrics Row */}
      <View style={styles.grid}>
        <View style={styles.gridItem}>
          <Calendar size={11} color={legacyColorValues["palette-legacy-1e0d638989"]} />
          <Text style={styles.gridText}>{inquiry.eventDate || 'Flexible Date'}</Text>
        </View>

        <View style={styles.gridItem}>
          <Users size={11} color={legacyColorValues["palette-legacy-1e0d638989"]} />
          <Text style={styles.gridText}>{inquiry.guestCount} Guests</Text>
        </View>

        <View style={styles.gridItem}>
          <MapPin size={11} color={legacyColorValues["palette-legacy-1e0d638989"]} />
          <Text style={styles.gridText}>{inquiry.city}</Text>
        </View>

        <View style={styles.gridItem}>
          <IndianRupee size={11} color={legacyColorValues["palette-legacy-1e0d638989"]} />
          <Text style={styles.gridText}>₹{inquiry.estimatedBudget.toLocaleString('en-IN')}</Text>
        </View>
      </View>

      {/* Special Notes */}
      {inquiry.specialNotes ? (
        <View style={styles.notesBox}>
          <Text style={styles.notesText} numberOfLines={2}>
            "{inquiry.specialNotes}"
          </Text>
        </View>
      ) : null}

      {/* Footer */}
      <View style={styles.footerRow}>
        <View style={styles.refInfo}>
          <Text style={styles.refCode}>Ref: {inquiry.id}</Text>
          {formattedDate ? <Text style={styles.refDate}>• Sent {formattedDate}</Text> : null}
        </View>

        {onPressTarget ? (
          <VellureButton
            style={styles.ctaBtn}
            onPress={() => onPressTarget(inquiry)}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel={`View details for ${inquiry.targetName}`}
          >
            <Text style={styles.ctaBtnText}>
              {ctaText || (inquiry.isPackage ? 'View Package' : 'View Partner')}
            </Text>
            <ChevronRight size={13} color={legacyColorValues["palette-legacy-6f46d9113a"]} />
          </VellureButton>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: legacyColorValues["palette-legacy-f2074b6cef"],
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
    marginBottom: 12,
    shadowColor: legacyColorValues["palette-legacy-6f46d9113a"],
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  leftInfo: {
    flex: 1,
    paddingRight: 10,
  },
  categoryText: {
    color: legacyColorValues["palette-legacy-1e0d638989"],
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
    marginBottom: 2,
  },
  titleText: {
    color: legacyColorValues["palette-legacy-9d46466d1d"],
    fontSize: 15,
    fontWeight: '900',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    borderRadius: 12,
    padding: 10,
    marginBottom: 10,
  },
  gridItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  gridText: {
    color: legacyColorValues["palette-legacy-35f334d130"],
    fontSize: 11,
    fontWeight: '600',
  },
  notesBox: {
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
  },
  notesText: {
    color: legacyColorValues["palette-legacy-35f334d130"],
    fontSize: 11,
    fontStyle: 'italic',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: legacyColorValues["palette-legacy-d2b004cafc"],
  },
  refInfo: {
    flexDirection: 'row',
    gap: 5,
    alignItems: 'center',
  },
  refCode: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 10,
    fontWeight: '800',
  },
  refDate: {
    color: legacyColorValues["palette-legacy-1e0d638989"],
    fontSize: 10,
  },
  ctaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: legacyColorValues["palette-legacy-de3794af84"],
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  ctaBtnText: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 11,
    fontWeight: '800',
  },
});
