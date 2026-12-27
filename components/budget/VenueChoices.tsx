import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { VenueStatus } from '../../../vellure-backend/local-pilot/models';
import { atelierColors as a, colors, typography } from '../../constants/theme';
import { Building2, Check, CircleOff } from 'lucide-react-native';
import { VellureButton } from '../ui/VellureControls';

const options: readonly { key: VenueStatus; label: string }[] = [
  { key: 'needed', label: 'Find a venue' },
  { key: 'booked', label: 'Already booked' },
  { key: 'not-applicable', label: 'No venue needed' },
];

export function VenueChoices({ value, disabled, onSelect, variant = 'chat' }: {
  value?: VenueStatus;
  disabled?: boolean;
  variant?: 'chat' | 'form';
  onSelect: (value: VenueStatus, label: string) => void;
}) {
  if (variant === 'form') return <View style={styles.formGroup}>
    {options.map(({key,label}) => {
      const selected = key === value;
      const detail = key === 'needed' ? 'Include venue options in my plan' : key === 'booked' ? 'I have reserved a venue' : 'Do not include a venue';
      const Icon = key === 'needed' ? Building2 : key === 'booked' ? Check : CircleOff;
      return <VellureButton key={key} accessibilityLabel={label} accessibilityState={{selected}} disabled={disabled} onPress={()=>onSelect(key,label)}
        style={[styles.formOption,selected&&styles.formOptionSelected]}>
        <Icon size={16} color={a.accent}/><View style={{flex:1,minWidth:0}}><Text style={styles.formLabel}>{label}</Text><Text style={styles.formDetail}>{detail}</Text></View>
        <View style={[styles.radio,selected&&styles.radioSelected]}>{selected&&<Check size={11} color={a.onAccent} strokeWidth={2.5}/>}</View>
      </VellureButton>;
    })}
  </View>;
  return <View style={styles.group}>
    {options.map(({ key, label }) => <VellureButton key={key} variant={key === value ? 'solid' : 'outline'}
      style={styles.button} disabled={disabled} accessibilityState={value ? { selected: key === value } : undefined}
      onPress={() => onSelect(key, label)}>
      <Text style={[styles.label, key === value && styles.selected]}>{label}</Text>
    </VellureButton>)}
  </View>;
}

const styles = StyleSheet.create({
  group: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 5 },
  button: { minHeight: 44, paddingHorizontal: 12 },
  label: { color: colors.primary, fontFamily: typography.medium, fontSize: 14 },
  selected: { color: colors.textInverse },
  formGroup:{gap:6},
  formOption:{minHeight:45,flexDirection:'row',alignItems:'center',gap:9,paddingHorizontal:10,paddingVertical:7,borderWidth:1,borderColor:a.line,borderRadius:9,backgroundColor:a.surface},
  formOptionSelected:{backgroundColor:a.hero,borderColor:a.focusBorder},
  formLabel:{fontFamily:typography.medium,fontSize:13,color:a.ink},formDetail:{fontFamily:typography.sans,fontSize:11,color:a.muted},
  radio:{width:16,height:16,borderWidth:1,borderColor:a.line,borderRadius:8,alignItems:'center',justifyContent:'center'},radioSelected:{backgroundColor:a.sage,borderColor:a.sage},
});

