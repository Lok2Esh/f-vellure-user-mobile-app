import { legacyColorValues } from '../../design-system/colors.generated';
import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import {
  Calendar,
  Users,
  IndianRupee,
  ChevronRight,
  MoreVertical,
  Copy,
  Archive,
  Trash2,
  Sparkles,
  ArrowRight,
  Store,
  FolderKanban,
} from 'lucide-react-native';
import { router } from 'expo-router';
import { EventPlan, formatPlanStatus } from '../../services/api';
import { colors } from '../../constants/theme';
import { VellureButton } from '@/components/ui/VellureControls';
import { ConfirmationModal } from '@/components/ui/ConfirmationModal';

interface PlanCardProps {
  plan: EventPlan;
  onOpenPlan: () => void;
  onDuplicatePlan: () => void;
  onArchivePlan: () => void;
  onDeletePlan: () => void;
}

export function PlanCard({
  plan,
  onOpenPlan,
  onDuplicatePlan,
  onArchivePlan,
  onDeletePlan,
}: PlanCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const statusBadge = formatPlanStatus(plan.status);
  const budgetFormatted = `₹${(plan.budgetMin / 100000).toFixed(1)}L – ₹${(plan.budgetMax / 100000).toFixed(1)}L`;

  const handleConfirmDelete = () => {
    setMenuOpen(false);
    setConfirmDeleteOpen(true);
  };

  return (
    <View style={styles.card}>
      {/* Top Header */}
      <View style={styles.topRow}>
        <View style={styles.topLeft}>
          <View style={[styles.statusBadge, { backgroundColor: statusBadge.bg, borderColor: statusBadge.border }]}>
            <Text style={[styles.statusBadgeText, { color: statusBadge.text }]}>
              {statusBadge.label}
            </Text>
          </View>
          <Text style={styles.typeText}>• {plan.eventType}</Text>
        </View>

        <VellureButton
          style={styles.moreBtn}
          onPress={() => setMenuOpen(!menuOpen)}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="More plan actions"
        >
          <MoreVertical size={16} color={legacyColorValues["palette-legacy-1e0d638989"]} />
        </VellureButton>
      </View>

      {/* Overflow Menu */}
      {menuOpen && (
        <View style={styles.menuDropdown}>
          <VellureButton
            style={styles.menuItem}
            onPress={() => {
              setMenuOpen(false);
              onDuplicatePlan();
            }}
          >
            <Copy size={13} color={legacyColorValues["palette-legacy-6f46d9113a"]} />
            <Text style={styles.menuItemText}>Duplicate Plan Structure</Text>
          </VellureButton>

          {plan.status !== 'ARCHIVED' && (
            <VellureButton
              style={styles.menuItem}
              onPress={() => {
                setMenuOpen(false);
                onArchivePlan();
              }}
            >
              <Archive size={13} color={legacyColorValues["palette-legacy-6f46d9113a"]} />
              <Text style={styles.menuItemText}>Archive Plan</Text>
            </VellureButton>
          )}

          <VellureButton
            style={[styles.menuItem, { borderBottomWidth: 0 }]}
            onPress={handleConfirmDelete}
          >
            <Trash2 size={13} color={legacyColorValues["palette-legacy-79116b8f08"]} />
            <Text style={[styles.menuItemText, { color: legacyColorValues["palette-legacy-79116b8f08"] }]}>Delete Plan</Text>
          </VellureButton>
        </View>
      )}

      {/* Title & Metadata */}
      <Text style={styles.titleText}>{plan.name}</Text>
      <View style={styles.metaRow}>
        <View style={styles.metaItem}>
          <Calendar size={11} color={legacyColorValues["palette-legacy-1e0d638989"]} />
          <Text style={styles.metaText}>{plan.eventDate || 'Date flexible'}</Text>
        </View>
        <View style={styles.metaItem}>
          <Users size={11} color={legacyColorValues["palette-legacy-1e0d638989"]} />
          <Text style={styles.metaText}>{plan.guestCount} Guests</Text>
        </View>
        <View style={styles.metaItem}>
          <IndianRupee size={11} color={legacyColorValues["palette-legacy-1e0d638989"]} />
          <Text style={styles.metaText}>{budgetFormatted}</Text>
        </View>
      </View>

      {/* Progress */}
      <View style={styles.progressRow}>
        <Text style={styles.progressText}>{plan.progress}% Complete</Text>
        <Text style={styles.countsText}>
          {plan.servicesCount} Services • {plan.enquiriesCount} Enquiries • {plan.quotesCount} Quotes
        </Text>
      </View>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${plan.progress}%` }]} />
      </View>

      {/* Bottom CTA Buttons Row */}
      <View style={styles.cardActionsRow}>
        <VellureButton
          style={styles.findVendorsBtn}
          onPress={() =>
            router.push({
              pathname: '/(tabs)/vendors',
              params: { city: plan.city },
            })
          }
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Find partners for this plan"
        >
          <Store size={12} color={legacyColorValues["palette-legacy-6f46d9113a"]} />
          <Text style={styles.findVendorsBtnText}>Find Partners</Text>
        </VellureButton>

        <VellureButton
          style={styles.openBtn}
          onPress={onOpenPlan}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel="Open workspace"
        >
          <FolderKanban size={13} color={legacyColorValues["palette-legacy-6f46d9113a"]} />
          <Text style={styles.openBtnText}>Open Workspace</Text>
          <ArrowRight size={12} color={legacyColorValues["palette-legacy-6f46d9113a"]} />
        </VellureButton>
      </View>

      {/* ⚠️ Reusable Confirmation Dialog */}
      <ConfirmationModal
        visible={confirmDeleteOpen}
        title="Delete Plan Draft"
        message={`Are you sure you want to permanently delete "${plan.name}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        isDestructive={true}
        icon="trash"
        onConfirm={onDeletePlan}
        onClose={() => setConfirmDeleteOpen(false)}
      />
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
    marginHorizontal: 20,
    shadowColor: legacyColorValues["palette-legacy-6f46d9113a"],
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
    position: 'relative',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  topLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
  },
  statusBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  typeText: {
    color: legacyColorValues["palette-legacy-4d86977c9f"],
    fontSize: 11,
    fontWeight: '600',
  },
  moreBtn: {
    padding: 4,
  },
  menuDropdown: {
    position: 'absolute',
    top: 40,
    right: 16,
    backgroundColor: legacyColorValues["palette-legacy-f2074b6cef"],
    borderRadius: 14,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
    shadowColor: legacyColorValues["palette-legacy-6f46d9113a"],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 6,
    zIndex: 100,
    paddingVertical: 4,
    minWidth: 180,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: legacyColorValues["palette-legacy-3fba4a49f8"],
  },
  menuItemText: {
    color: legacyColorValues["palette-legacy-9d46466d1d"],
    fontSize: 11,
    fontWeight: '700',
  },
  titleText: {
    color: legacyColorValues["palette-legacy-9d46466d1d"],
    fontSize: 15,
    fontWeight: '900',
    marginBottom: 4,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 10,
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
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  progressText: {
    color: legacyColorValues["palette-legacy-250529f8a9"],
    fontSize: 10,
    fontWeight: '800',
  },
  countsText: {
    color: legacyColorValues["palette-legacy-1e0d638989"],
    fontSize: 10,
    fontWeight: '600',
  },
  progressTrack: {
    height: 4,
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 12,
  },
  progressFill: {
    height: '100%',
    backgroundColor: legacyColorValues["palette-legacy-6f46d9113a"],
    borderRadius: 2,
  },
  cardActionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  findVendorsBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 12,
    gap: 5,
  },
  findVendorsBtnText: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 11,
    fontWeight: '800',
  },
  openBtn: {
    flex: 1.4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: legacyColorValues["palette-legacy-de3794af84"],
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 12,
    gap: 5,
  },
  openBtnText: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 11,
    fontWeight: '900',
  },
});
