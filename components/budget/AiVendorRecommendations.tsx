import { legacyColorValues } from '../../design-system/colors.generated';
import {
  VellureButton } from "@/components/ui/VellureControls";
import React from 'react';
import { View,
  Text,
  StyleSheet,
  Image,
} from 'react-native';
import { Store, Star, BadgeCheck, MapPin, IndianRupee, ChevronRight, Send, Sparkles } from 'lucide-react-native';
import { router } from 'expo-router';
import { colors } from '../../constants/theme';

export interface RecommendedVendor {
  id: string;
  name: string;
  category: string;
  rating?: number;
  ratingCount?: number;
  city: string;
  startingPrice: number;
  priceType?: string;
  imageUrl?: string;
  isVerified?: boolean;
  estimatedTotal?: number;
  priceLabel?: string;
  caveats?: string[];
  fitReasons?: string[];
}

export interface AiVendorRecommendationsProps {
  matchedVendors: Record<string, RecommendedVendor[]>;
  hostCity: string;
  onInquireVendor?: (vendor: RecommendedVendor) => void;
}

export function AiVendorRecommendations({
  matchedVendors,
  hostCity,
  onInquireVendor,
}: AiVendorRecommendationsProps) {
  const categoryKeys = Object.keys(matchedVendors).filter(
    (k) => matchedVendors[k] && matchedVendors[k].length > 0
  );

  if (categoryKeys.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <View style={styles.badge}>
            <Store size={12} color={legacyColorValues["palette-legacy-6f46d9113a"]} />
            <Text style={styles.badgeText}>AI Matched Partners in {hostCity}</Text>
          </View>
          <Text style={styles.heading}>Local Listings That Fit</Text>
        </View>

        <VellureButton
          onPress={() =>
            router.push({
              pathname: '/(tabs)/vendors',
              params: { city: hostCity },
            })
          }
          activeOpacity={0.8}
        >
          <Text style={styles.viewAllText}>View All ({hostCity})</Text>
        </VellureButton>
      </View>

      <Text style={styles.disclaimerText}>
        * Starting rates shown. Final quotes and calendar availability require direct partner consultation.
      </Text>

      {categoryKeys.map((catKey) => {
        const vendorList = matchedVendors[catKey];
        const topVendor = vendorList[0];
        if (!topVendor) return null;

        return (
          <View key={catKey} style={styles.vendorCard}>
            <View style={styles.cardHeader}>
              <View style={styles.catBadge}>
                <Text style={styles.catBadgeText}>{catKey}</Text>
              </View>
              <Text style={styles.priceEstimate}>
                {topVendor.estimatedTotal != null ? `Est. ₹${topVendor.estimatedTotal.toLocaleString('en-IN')}` : 'Quote required'}
              </Text>
            </View>

            <View style={styles.vendorBody}>
              {topVendor.imageUrl ? (
                <Image source={{ uri: topVendor.imageUrl }} style={styles.vendorImage} />
              ) : (
                <View style={styles.vendorImagePlaceholder}>
                  <Store size={20} color={legacyColorValues["palette-legacy-84966afa5b"]} />
                </View>
              )}

              <View style={styles.vendorInfo}>
                <View style={styles.vendorNameRow}>
                  <Text style={styles.vendorName}>{topVendor.name}</Text>
                  {topVendor.isVerified ? <BadgeCheck size={14} color={legacyColorValues["palette-legacy-84966afa5b"]} /> : null}
                </View>

                <View style={styles.vendorMetaRow}>
                  <View style={styles.metaItem}>
                    <MapPin size={11} color={legacyColorValues["palette-legacy-1e0d638989"]} />
                    <Text style={styles.metaText}>{topVendor.city}</Text>
                  </View>
                  <View style={styles.metaItem}>
                    <Star size={11} color={legacyColorValues["palette-legacy-84966afa5b"]} fill={legacyColorValues["palette-legacy-84966afa5b"]} />
                    <Text style={styles.metaText}>
                      {topVendor.rating ? `${topVendor.rating.toFixed(1)}${topVendor.ratingCount ? ` (${topVendor.ratingCount})` : ''}` : 'No rating recorded'}
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            <Text style={styles.disclaimerText}>{topVendor.priceLabel || `${topVendor.startingPrice} · ${topVendor.priceType || 'unit unconfirmed'}`}</Text>
            {(topVendor.caveats || []).map((note, i) => <Text key={i} style={styles.disclaimerText}>{note}</Text>)}
            {/* Actions */}
            <View style={styles.actionsRow}>
              <VellureButton
                style={styles.profileBtn}
                onPress={() => router.push(`/vendor/${topVendor.id}`)}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel={`View portfolio for ${topVendor.name}`}
              >
                <Text style={styles.profileBtnText}>View Portfolio</Text>
              </VellureButton>

              <VellureButton
                style={styles.inquireBtn}
                onPress={() => onInquireVendor && onInquireVendor(topVendor)}
                activeOpacity={0.88}
                accessibilityRole="button"
                accessibilityLabel={`Consult with ${topVendor.name}`}
              >
                <Send size={12} color={legacyColorValues["palette-legacy-f2074b6cef"]} />
                <Text style={styles.inquireBtnText}>Request Consultation</Text>
              </VellureButton>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 20,
    marginBottom: 16,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  headerLeft: {
    flex: 1,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    gap: 4,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
    alignSelf: 'flex-start',
    marginBottom: 4,
  },
  badgeText: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 9,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  heading: {
    color: legacyColorValues["palette-legacy-9d46466d1d"],
    fontSize: 16,
    fontWeight: '900',
  },
  viewAllText: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 11,
    fontWeight: '800',
  },
  disclaimerText: {
    color: legacyColorValues["palette-legacy-1e0d638989"],
    fontSize: 10,
    fontStyle: 'italic',
    marginBottom: 12,
  },
  vendorCard: {
    backgroundColor: legacyColorValues["palette-legacy-f2074b6cef"],
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
    marginBottom: 12,
    shadowColor: legacyColorValues["palette-legacy-6f46d9113a"],
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: legacyColorValues["palette-legacy-d2b004cafc"],
  },
  catBadge: {
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  catBadgeText: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  priceEstimate: {
    color: legacyColorValues["palette-legacy-9d46466d1d"],
    fontSize: 12,
    fontWeight: '800',
  },
  vendorBody: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  vendorImage: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
  },
  vendorImagePlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
  },
  vendorInfo: {
    flex: 1,
  },
  vendorNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 2,
  },
  vendorName: {
    color: legacyColorValues["palette-legacy-9d46466d1d"],
    fontSize: 14,
    fontWeight: '900',
  },
  vendorMetaRow: {
    flexDirection: 'row',
    gap: 10,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  metaText: {
    color: legacyColorValues["palette-legacy-4d86977c9f"],
    fontSize: 11,
    fontWeight: '600',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  profileBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    paddingVertical: 9,
    borderRadius: 10,
  },
  profileBtnText: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 11,
    fontWeight: '800',
  },
  inquireBtn: {
    flex: 1.3,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: legacyColorValues["palette-legacy-6f46d9113a"],
    paddingVertical: 9,
    borderRadius: 10,
    gap: 5,
  },
  inquireBtnText: {
    color: legacyColorValues["palette-legacy-f2074b6cef"],
    fontSize: 11,
    fontWeight: '800',
  },
});
