import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Image, StyleSheet, Text, View } from 'react-native';
import { CalendarDays, ChevronRight, ImageOff, Sparkles } from 'lucide-react-native';
import { VellureButton, VellureFieldTrigger, type VellureButtonVariant } from '../ui/VellureControls';
import { LuxuryCard, SerifText } from '../ui/LuxuryLayout';
import { CalendarModal } from '../ui/CalendarModal';
import { colors, typography } from '../../constants/theme';
import { pilotPhoto } from '../../services/marketplacePilot';

export const money = (paise: number): string => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', maximumFractionDigits: 2, minimumFractionDigits: paise % 100 ? 2 : 0,
}).format(paise / 100);

export function PilotButton({ label, onPress, disabled, variant = 'primary' }: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: VellureButtonVariant;
}) {
  return (
    <VellureButton accessibilityLabel={label} testID={label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}
      style={st.button} variant={variant} onPress={onPress} disabled={disabled}>
      <Text style={[st.buttonText, (variant === 'primary' || variant === 'danger') && st.inverse]}>{label}</Text>
    </VellureButton>
  );
}

export function Note({ title, children, tone = 'neutral' }: {
  title: string;
  children: React.ReactNode;
  tone?: 'neutral' | 'success' | 'error';
}) {
  return (
    <View accessibilityLiveRegion="polite"
      style={[st.note, tone === 'success' && st.good, tone === 'error' && st.bad]}>
      <Text style={st.noteLabel}>{title}</Text>
      <Text style={st.noteBody}>{children}</Text>
    </View>
  );
}

export function DateField({ label, value, onChange }: { label: string; value?: string; onChange: (value: string) => void }) {
  const [open, setOpen] = useState(false);
  return <View style={st.group}>
    <Text style={st.label}>{label}</Text>
    <VellureFieldTrigger kind="date" value={value} placeholder="Choose a date" onPress={() => setOpen(true)}
      icon={<CalendarDays size={15} color={colors.goldDark} />}
      accessibilityLabel={label + (value ? ': ' + value : '')} />
    <CalendarModal visible={open} currentDate={value} onClose={() => setOpen(false)}
      onDateSelect={(next) => { onChange(next); setOpen(false); }} />
  </View>;
}

export function PilotPhoto({ path, label, size = 174 }: { path?: string; label: string; size?: number }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => { setFailed(false); }, [path]);
  const uri = path ? pilotPhoto(path) : '';
  return !uri || failed ? (
    <View style={[st.image, st.emptyImage, { height: size }]}><ImageOff size={24} color={colors.goldDark} />
      <Text style={st.noteBody}>Photo unavailable</Text></View>
  ) : (
    <Image accessible accessibilityLabel={label} source={{ uri }} onError={() => setFailed(true)}
      style={[st.image, { height: size }]} resizeMode="cover" />
  );
}

export function PanelTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return <View style={st.group}><SerifText style={st.title}>{title}</SerifText>
    {subtitle ? <Text style={st.noteBody}>{subtitle}</Text> : null}</View>;
}

export function CategoryRow({ label, selectable, action }: {
  label: string;
  selectable: boolean;
  action: () => void;
}) {
  return (
    <VellureButton style={st.category} onPress={action} disabled={!selectable}
      accessibilityLabel={selectable ? label : label + ', Coming soon'}>
      <View style={st.categoryIcon}><Sparkles size={17} color={colors.goldDark} /></View>
      <Text style={st.categoryName}>{label}</Text>
      {selectable ? <ChevronRight size={17} color={colors.primary} /> : <Text style={st.noteLabel}>Coming soon</Text>}
    </VellureButton>
  );
}

export function PilotCard({ children }: { children: React.ReactNode }) {
  return <LuxuryCard style={st.card}>{children}</LuxuryCard>;
}

export function MotionPanel({ children }: { children: React.ReactNode }) {
  const opacity = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    let live = true;
    const apply = (reduced: boolean) => {
      if (!live) return;
      opacity.stopAnimation();
      opacity.setValue(reduced ? 1 : 0.65);
      if (!reduced) Animated.timing(opacity, { toValue: 1, duration: 170, useNativeDriver: true }).start();
    };
    void AccessibilityInfo.isReduceMotionEnabled().then(apply).catch(() => {});
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', apply);
    return () => { live = false; opacity.stopAnimation(); subscription.remove(); };
  }, [opacity]);
  return <Animated.View style={{ opacity, gap: 12 }}>{children}</Animated.View>;
}

export const st = StyleSheet.create({
  group: { gap: 7 },
  button: { minHeight: 45, paddingVertical: 8 },
  buttonText: { fontWeight: '700', color: colors.primary, fontSize: 13, textAlign: 'center' },
  inverse: { color: colors.textInverse },
  title: { fontSize: 26, lineHeight: 33, color: colors.wineDark, fontWeight: '600' },
  label: { fontSize: 13, fontWeight: '700', color: colors.textPrimary },
  note: { borderWidth: 1, borderColor: colors.borderGold, borderRadius: 14, backgroundColor: colors.blushLight, padding: 12, gap: 4 },
  good: { borderColor: colors.success, backgroundColor: colors.successLight },
  bad: { borderColor: colors.error, backgroundColor: colors.errorLight },
  noteLabel: { color: colors.wineDark, fontSize: 12, fontWeight: '800' },
  noteBody: { color: colors.textSecondary, lineHeight: 19, fontSize: 13, flexShrink: 1 },
  image: { borderRadius: 14, width: '100%', backgroundColor: colors.surfaceMuted },
  emptyImage: { justifyContent: 'center', alignItems: 'center', gap: 8 },
  category: { flexDirection: 'row', alignItems: 'center', gap: 11, padding: 11, minHeight: 56, borderRadius: 14, borderColor: colors.borderMedium, borderWidth: 1, backgroundColor: colors.surfaceCard },
  categoryIcon: { backgroundColor: colors.goldLight, padding: 8, borderRadius: 12 },
  categoryName: { flex: 1, color: colors.wineDark, fontFamily: typography.serif, fontSize: 17 },
  card: { gap: 11, marginBottom: 0, padding: 14 },
  stack: { gap: 12 },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  chip: { paddingHorizontal: 9, paddingVertical: 5, overflow: 'hidden', borderRadius: 9, color: colors.wineDark, backgroundColor: colors.goldLight, fontWeight: '700', fontSize: 11 },
});

