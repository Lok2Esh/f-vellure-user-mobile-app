import { legacyColorValues } from '../../design-system/colors.generated';
import {
  VellureButton } from "@/components/ui/VellureControls";
import React from 'react';
import { View,
  Text,
  StyleSheet,
} from 'react-native';
import { Sparkles, Calendar, Users, IndianRupee, ArrowRight, CheckCircle2, Wand2 } from 'lucide-react-native';
import { ActiveEventPlan } from '../../services/api';
import { colors } from '../../constants/theme';

interface ActiveEventSnapshotCardProps {
  plan: ActiveEventPlan | null;
  onResumePlan: () => void;
  onViewDetails: () => void;
  onPlanNew: () => void;
}

export function ActiveEventSnapshotCard({
  plan,
  onResumePlan,
  onViewDetails,
  onPlanNew,
}: ActiveEventSnapshotCardProps) {
  if (!plan) {
    return (
      <View style={styles.emptyCard}>
        <View style={styles.emptyIconWrap}>
          <Sparkles size={20} color={legacyColorValues["palette-legacy-84966afa5b"]} />
        </View>
        <Text style={styles.emptyTitle}>Start Planning Something Memorable</Text>
        <Text style={styles.emptySub}>
          Use our conversational AI planner to estimate budget and discover verified local partners.
        </Text>
        <VellureButton
          style={styles.emptyActionBtn}
          onPress={onPlanNew}
          activeOpacity={0.88}
          accessibilityRole="button"
          accessibilityLabel="Start planning with AI"
        >
          <Wand2 size={14} color={legacyColorValues["palette-legacy-f2074b6cef"]} />
          <Text style={styles.emptyActionBtnText}>Plan with AI</Text>
        </VellureButton>
      </View>
    );
  }

  const budgetLabel = `₹${plan.budgetMin.toLocaleString('en-IN')} – ₹${plan.budgetMax.toLocaleString('en-IN')}`;

  return (
    <View style={styles.card}>
      {/* Top Badge & Progress */}
      <View style={styles.headerRow}>
        <View style={styles.liveBadge}>
          <Sparkles size={11} color={legacyColorValues["palette-legacy-84966afa5b"]} />
          <Text style={styles.liveBadgeText}>Active Celebration</Text>
        </View>
        <Text style={styles.progressText}>{plan.completionPercentage}% Planned</Text>
      </View>

      {/* Title & Metadata */}
      <Text style={styles.titleText}>{plan.title}</Text>
      <View style={styles.metaRow}>
        <View style={styles.metaItem}>
          <Calendar size={12} color={legacyColorValues["palette-legacy-d835fa391d"]} />
          <Text style={styles.metaText}>{plan.date || 'Flexible Date'}</Text>
        </View>
        <View style={styles.metaItem}>
          <Users size={12} color={legacyColorValues["palette-legacy-d835fa391d"]} />
          <Text style={styles.metaText}>{plan.guestCount} Guests</Text>
        </View>
        <View style={styles.metaItem}>
          <IndianRupee size={12} color={legacyColorValues["palette-legacy-d835fa391d"]} />
          <Text style={styles.metaText}>{budgetLabel}</Text>
        </View>
      </View>

      {/* Progress Track */}
      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            { width: `${Math.max(10, plan.completionPercentage)}%` },
          ]}
        />
      </View>

      {/* Next Step Recommendation */}
      <View style={styles.nextStepBox}>
        <CheckCircle2 size={13} color={legacyColorValues["palette-legacy-0f176030df"]} />
        <Text style={styles.nextStepText} numberOfLines={1}>
          Next: {plan.nextRecommendedStep}
        </Text>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionsRow}>
        <VellureButton
          style={styles.detailsBtn}
          onPress={onViewDetails}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="View celebration details"
        >
          <Text style={styles.detailsBtnText}>View Details</Text>
        </VellureButton>

        <VellureButton
          style={styles.resumeBtn}
          onPress={onResumePlan}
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
    marginBottom: 16,
    shadowColor: legacyColorValues["palette-legacy-dc73204e13"],
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 8,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  liveBadge: {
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
  liveBadgeText: {
    color: legacyColorValues["palette-legacy-60277a0375"],
    fontSize: 9,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  progressText: {
    color: legacyColorValues["palette-legacy-0f176030df"],
    fontSize: 12,
    fontWeight: '900',
  },
  titleText: {
    color: legacyColorValues["palette-legacy-f2074b6cef"],
    fontSize: 18,
    fontWeight: '900',
    marginBottom: 6,
    letterSpacing: -0.2,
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
  nextStepBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: legacyColorValues["palette-legacy-4abb7e8c12"],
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
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  detailsBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: legacyColorValues["palette-legacy-de3794af84"],
    paddingVertical: 10,
    borderRadius: 12,
  },
  detailsBtnText: {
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
    paddingVertical: 10,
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
  emptyCard: {
    backgroundColor: legacyColorValues["palette-legacy-f2074b6cef"],
    borderRadius: 22,
    padding: 22,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
    marginBottom: 16,
  },
  emptyIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: legacyColorValues["palette-legacy-3410589f36"],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  emptyTitle: {
    color: legacyColorValues["palette-legacy-9d46466d1d"],
    fontSize: 15,
    fontWeight: '900',
    marginBottom: 4,
    textAlign: 'center',
  },
  emptySub: {
    color: legacyColorValues["palette-legacy-4d86977c9f"],
    fontSize: 12,
    lineHeight: 17,
    textAlign: 'center',
    marginBottom: 14,
    paddingHorizontal: 12,
  },
  emptyActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: legacyColorValues["palette-legacy-6f46d9113a"],
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
    gap: 6,
  },
  emptyActionBtnText: {
    color: legacyColorValues["palette-legacy-f2074b6cef"],
    fontSize: 12,
    fontWeight: '800',
  },
});
