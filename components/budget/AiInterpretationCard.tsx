import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, typography } from '../../constants/theme';
import { VellureButton } from '../ui/VellureControls';
import type { ParsedEventPlan } from '../../services/aiParser';

export interface AiInterpretationCardProps {
  plan: ParsedEventPlan;
  onEditPress: () => void;
}

const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const number = new Intl.NumberFormat('en-IN');
const date = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export function AiInterpretationCard({ plan, onEditPress }: AiInterpretationCardProps) {
  const eventDate = plan.eventDate ? Date.parse(plan.eventDate) : NaN;
  const facts = [
    { label: 'City', value: plan.city },
    { label: 'Date', value: Number.isFinite(eventDate) ? date.format(eventDate) : 'Not set' },
    { label: 'Guests', value: number.format(plan.guestCount) },
    { label: 'Your budget', value: money.format(plan.totalBudget) },
  ];

  return <View style={styles.card}>
    <Text accessibilityRole="header" style={styles.title}>Your event details</Text>
    <Text style={styles.type}>{plan.eventType}</Text>
    <View style={styles.grid}>
      {facts.map(({ label, value }) => <View style={styles.fact} key={label}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>{value}</Text>
      </View>)}
    </View>
    {plan.requiredServices.length > 0 ? <View style={styles.serviceRow}>
      <Text style={styles.label}>Services you need</Text>
      <Text style={styles.serviceList}>{plan.requiredServices.join(', ')}</Text>
    </View> : null}
    <VellureButton variant="outline" style={styles.edit} onPress={onEditPress}>
      <Text style={styles.editLabel}>Change event details</Text>
    </VellureButton>
  </View>;
}

const styles = StyleSheet.create({
  card: { marginHorizontal: 20, marginBottom: 16, borderRadius: 15, padding: 15, gap: 9,
    backgroundColor: colors.surfaceCard, borderColor: colors.borderLight, borderWidth: 1 },
  title: { color: colors.primary, fontFamily: typography.serif, fontSize: 24 },
  type: { color: colors.textPrimary, fontFamily: typography.medium, fontSize: 16 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  fact: { flexBasis: '46%', flexGrow: 1, padding: 8, borderRadius: 8, backgroundColor: colors.blushLight, gap: 3 },
  label: { color: colors.textSecondary, fontFamily: typography.sans, fontSize: 13 },
  value: { color: colors.textPrimary, fontFamily: typography.medium, fontSize: 16 },
  serviceRow: { gap: 4 },
  serviceList: { color: colors.textPrimary, fontFamily: typography.sans, fontSize: 14, lineHeight: 21 },
  edit: { alignSelf: 'flex-start', minHeight: 44, paddingHorizontal: 12 },
  editLabel: { color: colors.primary, fontFamily: typography.medium, fontSize: 14 },
});

