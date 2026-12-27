import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ArrowDown, ArrowUp, CalendarDays, ChevronRight, Plus, X } from 'lucide-react-native';
import type { WeddingFunctionId } from '../../../vellure-backend/local-pilot/models';
import { colors, typography } from '../../constants/theme';
import { PanelTitle, st } from './PilotControls';
import { CalendarModal } from '../ui/CalendarModal';
import { VellureButton } from '../ui/VellureControls';
import { VellureInputField } from '../ui/VellureInputField';

export const functionNames: Record<WeddingFunctionId, string> = {
  mehndi: 'Mehndi', 'ladies-sangeet': "Ladies' Sangeet", wedding: 'Wedding',
  reception: 'Reception', engagement: 'Engagement',
};

export type WeddingStep = { id: WeddingFunctionId; date: string; serviceText?: string };
export type WeddingItinerary = { id: string; steps: WeddingStep[] };
const defaults: WeddingFunctionId[] = ['mehndi', 'ladies-sangeet', 'wedding'];
const optional: WeddingFunctionId[] = ['reception', 'engagement'];

export const validEventDate = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00.000Z');
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
};

export const startWedding = (ids: readonly WeddingFunctionId[] = defaults): WeddingItinerary => ({
  id: globalThis.crypto?.randomUUID?.() ?? 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (part) => {
    const n = Math.floor(Math.random() * 16);
    return (part === 'x' ? n : (n & 3) | 8).toString(16);
  }),
  steps: [...new Set(ids)].map((id) => ({ id, date: '' })),
});

export function WeddingJourney({ value, onChange, onBrowse, editServices }: {
  value: WeddingItinerary; onChange: (next: WeddingItinerary) => void;
  editServices?: boolean;
  onBrowse?: (id: WeddingFunctionId) => void;
}) {
  const [calendar, setCalendar] = useState<WeddingFunctionId | null>(null);
  const update = (steps: WeddingStep[]) => onChange({ ...value, steps });
  const patch = (id: WeddingFunctionId, fields: Partial<WeddingStep>) =>
    update(value.steps.map((item) => item.id === id ? { ...item, ...fields } : item));
  const move = (index: number, offset: -1 | 1) => {
    const steps = [...value.steps];
    const target = index + offset;
    if (target < 0 || target >= steps.length) return;
    [steps[index], steps[target]] = [steps[target], steps[index]];
    update(steps);
  };
  const available = [...defaults, ...optional].filter((id) => !value.steps.some((step) => step.id === id));
  return <View style={styles.surface}>
    <PanelTitle title="Your wedding itinerary" subtitle="Set dates and use the arrows to change the order. Dates don't reserve a vendor." />
    <View>
      {value.steps.map((step, index) => {
        const name = functionNames[step.id];
        return <View key={step.id} style={styles.step}>
          <View style={styles.heading}>
            <View style={styles.index}><Text style={styles.indexText}>{index + 1}</Text></View>
            <Text style={styles.name}>{name}</Text>
            <VellureButton accessibilityLabel={'Move ' + name + ' earlier'} disabled={index === 0} style={styles.icon}
              onPress={() => move(index, -1)}><ArrowUp size={17} color={colors.primary} /></VellureButton>
            <VellureButton accessibilityLabel={'Move ' + name + ' later'} disabled={index === value.steps.length - 1} style={styles.icon}
              onPress={() => move(index, 1)}><ArrowDown size={17} color={colors.primary} /></VellureButton>
            {step.id !== 'wedding' ? <VellureButton accessibilityLabel={'Remove ' + name} style={styles.icon}
              onPress={() => update(value.steps.filter((item) => item.id !== step.id))}><X size={17} color={colors.primary} /></VellureButton> : null}
          </View>
          <View style={styles.date}>
            <View style={styles.dateInput}>
              <VellureInputField label={name + ' date (YYYY-MM-DD)'} accessibilityLabel={name + ' date (YYYY-MM-DD)'}
                value={step.date} onChangeText={(date) => patch(step.id, { date })} placeholder="YYYY-MM-DD" maxLength={10}
                error={step.date.length === 10 && !validEventDate(step.date) ? 'Enter a valid calendar date.' : undefined} />
            </View>
            <VellureButton accessibilityLabel={'Choose ' + name + ' date'} style={[styles.icon, styles.calendar]}
              onPress={() => setCalendar(step.id)}><CalendarDays size={18} color={colors.primary} /></VellureButton>
          </View>
          {editServices ? <VellureInputField label={name + ' services'} accessibilityLabel={name + ' services'}
            value={step.serviceText || ''} onChangeText={(serviceText) => patch(step.id, { serviceText })}
            placeholder="Optional: photography, decor, catering" maxLength={256} /> : null}
          {onBrowse ? <VellureButton accessibilityLabel={'Browse ' + name + ' vendors'} style={styles.browse} onPress={() => onBrowse(step.id)}>
            <Text style={styles.action}>Browse vendors</Text><ChevronRight size={15} color={colors.wine} />
          </VellureButton> : null}
        </View>;
      })}
    </View>
    {available.length ? <View style={st.row}>
      {available.map((id) => <VellureButton key={id} accessibilityLabel={'Add ' + functionNames[id]} style={styles.add}
        onPress={() => update(id === 'engagement' ? [{ id, date: '' }, ...value.steps] : [...value.steps, { id, date: '' }])}>
        <Plus size={15} color={colors.primary} /><Text style={styles.action}>{functionNames[id]}</Text>
      </VellureButton>)}
    </View> : null}
    {calendar ? <CalendarModal visible currentDate={value.steps.find((step) => step.id === calendar && validEventDate(step.date))?.date}
      onClose={() => setCalendar(null)} onDateSelect={(date) => { patch(calendar, { date }); setCalendar(null); }} /> : null}
  </View>;
}

const styles = StyleSheet.create({
  surface: { gap: 14, borderTopWidth: 1, borderColor: colors.borderMedium, paddingVertical: 15 },
  step: { borderBottomWidth: 1, borderColor: colors.borderMedium, gap: 10, paddingVertical: 12 },
  heading: { flexDirection: 'row', gap: 3, alignItems: 'center' },
  index: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: colors.blush },
  indexText: { fontSize: 11, fontWeight: '700', color: colors.wineDark },
  name: { flex: 1, fontSize: 19, paddingHorizontal: 6, color: colors.wineDark, fontFamily: typography.serif },
  icon: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 22, backgroundColor: colors.surfaceCard, borderWidth: 1, borderColor: colors.borderMedium },
  date: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  dateInput: { flex: 1 },
  calendar: { marginTop: 20 },
  browse: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', minHeight: 44, gap: 4 },
  action: { fontSize: 13, color: colors.primary, fontWeight: '700' },
  add: { minHeight: 44, alignItems: 'center', flexDirection: 'row', gap: 5, paddingHorizontal: 11, borderRadius: 22, borderWidth: 1, borderColor: colors.borderMedium, backgroundColor: colors.surfaceCard },
});

