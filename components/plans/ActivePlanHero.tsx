import { legacyColorValues } from '../../design-system/colors.generated';
import {
  VellureButton } from "@/components/ui/VellureControls";
import React from 'react';
import { View,
  Text,
  StyleSheet,
} from 'react-native';
import {
  Sparkles,
  Calendar,
  Users,
  IndianRupee,
  ArrowRight,
  CheckCircle2,
  FolderKanban,
  Sliders,
  Store,
  FileText,
} from 'lucide-react-native';
import { router } from 'expo-router';
import { EventPlan, formatPlanStatus } from '../../services/api';
import { colors } from '../../constants/theme';

interface ActivePlanHeroProps {
  plan: EventPlan;
  onResumePress: () => void;
  onViewDetailsPress: () => void;
}

export function ActivePlanHero({
  plan,
  onResumePress,
  onViewDetailsPress,
}: ActivePlanHeroProps) {
  const statusBadge = formatPlanStatus(plan.status);
  const budgetFormatted = `₹${(plan.budgetMin / 100000).toFixed(1)}L – ₹${(plan.budgetMax / 100000).toFixed(1)}L`;

  return (
    <View style={styles.card}>
      {/* Top Badge & Progress */}
      <View style={styles.headerRow}>
        <View style={styles.primaryBadge}>
          <Sparkles size={11} color={legacyColorValues["palette-legacy-84966afa5b"]} />
          <Text style={styles.primaryBadgeText}>Primary Active Blueprint</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: statusBadge.bg }]}>
          <Text style={[styles.statusBadgeText, { color: statusBadge.text }]}>
            {statusBadge.label}
          </Text>
        </View>
      </View>

      <Text style={styles.titleText}>{plan.name}</Text>
      <View style={styles.metaRow}>
        <View style={styles.metaItem}>
          <Calendar size={12} color={legacyColorValues["palette-legacy-d835fa391d"]} />
          <Text style={styles.metaText}>{plan.eventDate || 'Flexible Date'}</Text>
        </View>
        <View style={styles.metaItem}>
          <Users size={12} color={legacyColorValues["palette-legacy-d835fa391d"]} />
          <Text style={styles.metaText}>{plan.guestCount} Guests</Text>
        </View>
        <View style={styles.metaItem}>
          <IndianRupee size={12} color={legacyColorValues["palette-legacy-d835fa391d"]} />
          <Text style={styles.metaText}>{budgetFormatted}</Text>
        </View>
      </View>

      {/* Progress Track */}
      <View style={styles.progressRow}>
        <Text style={styles.progressLabel}>Planning Progress</Text>
        <Text style={styles.progressValue}>{plan.progress}%</Text>
      </View>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${Math.max(10, plan.progress)}%` }]} />
      </View>

      {/* Metrics Row */}
      <View style={styles.metricsGrid}>
        <View style={styles.metricCol}>
          <Text style={styles.metricNum}>{plan.servicesCount}</Text>
          <Text style={styles.metricText}>Services</Text>
        </View>
        <View style={styles.metricDivider} />
        <View style={styles.metricCol}>
          <Text style={styles.metricNum}>{plan.enquiriesCount}</Text>
          <Text style={styles.metricText}>Enquiries</Text>
        </View>
        <View style={styles.metricDivider} />
        <View style={styles.metricCol}>
          <Text style={styles.metricNum}>{plan.quotesCount}</Text>
          <Text style={styles.metricText}>Quotes</Text>
        </View>
      </View>

      {/* Next Step Box */}
      <View style={styles.nextStepBox}>
        <CheckCircle2 size={13} color={legacyColorValues["palette-legacy-0f176030df"]} />
        <Text style={styles.nextStepText} numberOfLines={1}>
          Next: {plan.nextRecommendedStep}
        </Text>
      </View>

      {/* Quick Action Buttons Row 1: Secondary Utilities */}
      <View style={styles.secondaryActionsRow}>
        <VellureButton
          style={styles.secUtilityBtn}
          onPress={() => router.push('/(tabs)/budget')}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Edit AI Budget"
        >
          <Sliders size={13} color={legacyColorValues["palette-legacy-6f46d9113a"]} />
          <Text style={styles.secUtilityBtnText}>Edit AI Budget</Text>
        </VellureButton>

        <VellureButton
          style={styles.secUtilityBtn}
          onPress={() =>
            router.push({
              pathname: '/(tabs)/vendors',
              params: { city: plan.city },
            })
          }
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Find More Vendors"
        >
          <Store size={13} color={legacyColorValues["palette-legacy-6f46d9113a"]} />
          <Text style={styles.secUtilityBtnText}>Find Vendors</Text>
        </VellureButton>
      </View>

      {/* Primary Action Buttons Row 2 */}
      <View style={styles.primaryActionsRow}>
        <VellureButton
          style={styles.workspaceBtn}
          onPress={onViewDetailsPress}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Open plan workspace details"
        >
          <FolderKanban size={14} color={legacyColorValues["palette-legacy-6f46d9113a"]} />
          <Text style={styles.workspaceBtnText}>View Workspace</Text>
        </VellureButton>

        <VellureButton
          style={styles.resumeBtn}
          onPress={onResumePress}
          activeOpacity={0.88}
          accessibilityRole="button"
          accessibilityLabel="Resume planning with AI"
        >
          <Text style={styles.resumeBtnText}>Resume Plan</Text>
          <ArrowRight size={13} color={legacyColorValues["palette-legacy-f2074b6cef"]} />
        </VellureButton>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: legacyColorValues["palette-legacy-dc73204e13"],
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-b7845cc769"],
    marginHorizontal: 20,
    marginBottom: 16,
    shadowColor: legacyColorValues["palette-legacy-dc73204e13"],
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 18,
    elevation: 6,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  primaryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: legacyColorValues["palette-legacy-8950217e44"],
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    gap: 4,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-bd7b3f4582"],
  },
  primaryBadgeText: {
    color: legacyColorValues["palette-legacy-60277a0375"],
    fontSize: 9,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  titleText: {
    color: legacyColorValues["palette-legacy-f2074b6cef"],
    fontSize: 18,
    fontWeight: '900',
    marginBottom: 4,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    color: legacyColorValues["palette-legacy-d835fa391d"],
    fontSize: 11,
    fontWeight: '600',
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  progressLabel: {
    color: legacyColorValues["palette-legacy-d835fa391d"],
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  progressValue: {
    color: legacyColorValues["palette-legacy-0f176030df"],
    fontSize: 11,
    fontWeight: '900',
  },
  progressTrack: {
    height: 6,
    backgroundColor: legacyColorValues["palette-legacy-b749cc2591"],
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 12,
  },
  progressFill: {
    height: '100%',
    backgroundColor: legacyColorValues["palette-legacy-84966afa5b"],
    borderRadius: 3,
  },
  metricsGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: legacyColorValues["palette-legacy-3748776e48"],
    borderRadius: 14,
    paddingVertical: 8,
    marginBottom: 12,
  },
  metricCol: {
    flex: 1,
    alignItems: 'center',
  },
  metricNum: {
    color: legacyColorValues["palette-legacy-f2074b6cef"],
    fontSize: 14,
    fontWeight: '900',
  },
  metricText: {
    color: legacyColorValues["palette-legacy-d835fa391d"],
    fontSize: 9,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  metricDivider: {
    width: 1,
    height: 18,
    backgroundColor: legacyColorValues["palette-legacy-5089217ef2"],
  },
  nextStepBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: legacyColorValues["palette-legacy-c34f5a2a4d"],
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 6,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-d635c939da"],
  },
  nextStepText: {
    color: legacyColorValues["palette-legacy-6696aa8fc5"],
    fontSize: 11,
    fontWeight: '700',
    flex: 1,
  },
  secondaryActionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  secUtilityBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    paddingVertical: 9,
    borderRadius: 12,
    gap: 6,
  },
  secUtilityBtnText: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 11,
    fontWeight: '800',
  },
  primaryActionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  workspaceBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: legacyColorValues["palette-legacy-de3794af84"],
    paddingVertical: 11,
    borderRadius: 12,
    gap: 6,
  },
  workspaceBtnText: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 12,
    fontWeight: '800',
  },
  resumeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: legacyColorValues["palette-legacy-6f46d9113a"],
    paddingVertical: 11,
    borderRadius: 12,
    gap: 6,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-2bfbe87360"],
  },
  resumeBtnText: {
    color: legacyColorValues["palette-legacy-f2074b6cef"],
    fontSize: 12,
    fontWeight: '800',
  },
});
