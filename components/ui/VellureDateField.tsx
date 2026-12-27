import React, { useState } from 'react';
import { ViewStyle, StyleProp } from 'react-native';
import { CalendarDays } from 'lucide-react-native';
import { VellureInputField } from './VellureInputField';
import { CalendarModal } from './CalendarModal';
import { atelierColors } from '../../constants/theme';

/** Read-only date field: any tap opens the existing calendar, never a keyboard. */
export function normalizeEventDate(value?: string): string | undefined {
  const raw = value?.trim() || '';
  const parts = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(raw);
  const long = /^(?:[A-Za-z]+,\s*)?(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/.exec(raw);
  const month = long ? ['january','february','march','april','may','june','july','august','september','october','november','december'].indexOf(long[2].toLowerCase()) + 1 : 0;
  const iso = long && month ? long[3] + '-' + String(month).padStart(2,'0') + '-' + long[1].padStart(2,'0') : parts ? `${parts[3]}-${parts[2].padStart(2, '0')}-${parts[1].padStart(2, '0')}` : raw;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return undefined;
  const d = new Date(iso + 'T12:00:00Z');
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === iso ? iso : undefined;
}
export function VellureDateField({ label = 'Event date', value, onChange, containerStyle, allowClear = false }: {
  label?: string; value?: string; onChange: (value: string) => void;
  containerStyle?: StyleProp<ViewStyle>; allowClear?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const iso = normalizeEventDate(value);
  const display = iso ? iso.split('-').reverse().join('/') : '';
  return <>
    <VellureInputField label={label} value={display} placeholder="Choose date"
      isReadOnly onPress={() => setOpen(true)} containerStyle={containerStyle}
      accessibilityLabel={label + (display ? ': ' + display : '')}
      rightAction={<CalendarDays size={16} color={atelierColors.accent} />} />
    <CalendarModal visible={open} currentDate={iso} onClose={() => setOpen(false)}
      onDateSelect={next => { onChange(next); setOpen(false); }}
      onClear={allowClear ? () => { onChange(''); setOpen(false); } : undefined} />
  </>;
}
