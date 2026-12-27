import React, { useState } from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import { MapPin } from 'lucide-react-native';
import { CityPickerModal } from './CityPickerModal';
import { VellureInputField } from './VellureInputField';
import { atelierColors } from '../../constants/theme';

/** A controlled city selector sharing Home's canonical searchable city list.
 * Selection is local to the parent until it explicitly saves its form.
 */
export function VellureCityField({ label = 'City', value, onChange, containerStyle }: {
  label?: string; value?: string; onChange: (city: string, state: string) => void;
  containerStyle?: StyleProp<ViewStyle>;
}) {
  const [open, setOpen] = useState(false);
  return <>
    <VellureInputField label={label} value={value} placeholder="Select city"
      isReadOnly onPress={() => setOpen(true)} containerStyle={containerStyle}
      accessibilityLabel={label + (value ? ': ' + value : '')}
      rightAction={<MapPin size={16} color={atelierColors.accent} />} />
    <CityPickerModal visible={open} selectedCity={value?.split(',')[0].trim()} onClose={() => setOpen(false)}
      onSelect={(city, state) => {
        onChange(city, state);
        setOpen(false);
      }} />
  </>;
}
