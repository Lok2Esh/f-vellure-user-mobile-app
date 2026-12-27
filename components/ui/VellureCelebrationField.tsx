import React, {useState} from 'react';
import {StyleProp,ViewStyle} from 'react-native';
import {Sparkles} from 'lucide-react-native';
import { atelierColors as a } from '../../constants/theme';
import { CelebrationTypePickerModal } from './CelebrationTypePickerModal';
import { VellureInputField } from './VellureInputField';
export function VellureCelebrationField({label='Celebration Type',value,onChange,containerStyle}: {label?:string;value?:string;onChange:(name:string,categoryId:string)=>void;containerStyle?:StyleProp<ViewStyle>}) {
 const [open,setOpen]=useState(false);
 return <>
  <VellureInputField label={label} value={value} placeholder="Select celebration" isReadOnly onPress={()=>setOpen(true)} containerStyle={containerStyle}
   accessibilityLabel={label+(value?': '+value:'')} rightAction={<Sparkles size={16} color={a.accent}/>} />
  <CelebrationTypePickerModal visible={open} selectedType={value} onClose={()=>setOpen(false)} onSelect={onChange} />
 </>;
}
