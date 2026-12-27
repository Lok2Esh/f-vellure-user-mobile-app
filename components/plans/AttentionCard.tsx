import { legacyColorValues } from '../../design-system/colors.generated';
import {
  VellureButton } from "@/components/ui/VellureControls";
import React from 'react';
import { View,
  Text,
  StyleSheet,
} from 'react-native';
import { AlertCircle, Clock, ArrowRight, ShieldAlert, Sparkles } from 'lucide-react-native';
import { AttentionItem } from '../../services/api';
import { colors } from '../../constants/theme';

interface AttentionCardProps {
  items: AttentionItem[];
  onActionPress: (item: AttentionItem) => void;
}

export function AttentionCard({ items, onActionPress }: AttentionCardProps) {
  if (items.length === 0) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Attention Required</Text>
      {items.map((item) => {
        const isUrgent = item.priority === 'Time Sensitive';
        const isAction = item.priority === 'Action Required';

        return (
          <View
            key={item.id}
            style={[styles.card, isUrgent && styles.cardUrgent, isAction && styles.cardAction]}
          >
            <View style={styles.topRow}>
              <View
                style={[
                  styles.priorityPill,
                  isUrgent && styles.priorityUrgent,
                  isAction && styles.priorityAction,
                ]}
              >
                {isUrgent ? (
                  <Clock size={10} color={legacyColorValues["palette-legacy-79116b8f08"]} />
                ) : (
                  <AlertCircle size={10} color={legacyColorValues["palette-legacy-33217be296"]} />
                )}
                <Text
                  style={[
                    styles.priorityText,
                    isUrgent && styles.priorityTextUrgent,
                    isAction && styles.priorityTextAction,
                  ]}
                >
                  {item.priority}
                </Text>
              </View>

              <Text style={styles.planNameText}>{item.planName}</Text>
            </View>

            <Text style={styles.titleText}>{item.title}</Text>
            <Text style={styles.issueText}>{item.issue}</Text>

            <View style={styles.footerRow}>
              {item.deadline ? (
                <Text style={styles.deadlineText}>Valid until {item.deadline}</Text>
              ) : (
                <View />
              )}

              <VellureButton
                style={[styles.actionBtn, isUrgent && styles.actionBtnUrgent]}
                onPress={() => onActionPress(item)}
                activeOpacity={0.85}
                accessibilityRole="button"
                accessibilityLabel={item.actionText}
              >
                <Text style={styles.actionBtnText}>{item.actionText}</Text>
                <ArrowRight size={12} color={legacyColorValues["palette-legacy-f2074b6cef"]} />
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
    marginBottom: 16,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 8,
  },
  card: {
    backgroundColor: legacyColorValues["palette-legacy-f2074b6cef"],
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
    marginBottom: 8,
    shadowColor: legacyColorValues["palette-legacy-6f46d9113a"],
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  cardUrgent: {
    borderColor: legacyColorValues["palette-legacy-42705fa9a6"],
    backgroundColor: legacyColorValues["palette-legacy-58116effcb"],
  },
  cardAction: {
    borderColor: legacyColorValues["palette-legacy-4646798648"],
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  priorityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: legacyColorValues["palette-legacy-de3794af84"],
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    gap: 4,
  },
  priorityUrgent: {
    backgroundColor: legacyColorValues["palette-legacy-4b54505300"],
  },
  priorityAction: {
    backgroundColor: legacyColorValues["palette-legacy-de3794af84"],
  },
  priorityText: {
    color: legacyColorValues["palette-legacy-33217be296"],
    fontSize: 9,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  priorityTextUrgent: {
    color: legacyColorValues["palette-legacy-79116b8f08"],
  },
  priorityTextAction: {
    color: legacyColorValues["palette-legacy-33217be296"],
  },
  planNameText: {
    color: legacyColorValues["palette-legacy-4d86977c9f"],
    fontSize: 11,
    fontWeight: '700',
  },
  titleText: {
    color: legacyColorValues["palette-legacy-9d46466d1d"],
    fontSize: 13,
    fontWeight: '900',
    marginBottom: 2,
  },
  issueText: {
    color: legacyColorValues["palette-legacy-0c7e85246e"],
    fontSize: 11,
    lineHeight: 16,
    marginBottom: 10,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  deadlineText: {
    color: legacyColorValues["palette-legacy-1e0d638989"],
    fontSize: 10,
    fontWeight: '600',
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: legacyColorValues["palette-legacy-6f46d9113a"],
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    gap: 4,
  },
  actionBtnUrgent: {
    backgroundColor: legacyColorValues["palette-legacy-79116b8f08"],
  },
  actionBtnText: {
    color: legacyColorValues["palette-legacy-f2074b6cef"],
    fontSize: 11,
    fontWeight: '800',
  },
});
