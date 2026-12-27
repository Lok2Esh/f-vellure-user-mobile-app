import React, {useState} from 'react';
import {StyleProp,ViewStyle} from 'react-native';
import {getCelebrationIcon} from './celebrationIcons';
import {useCatalogue} from '../../services/catalogue';
import { atelierColors as a } from '../../constants/theme';
import { CelebrationTypePickerModal } from './CelebrationTypePickerModal';
import { VellureInputField } from './VellureInputField';
export function VellureCelebrationField({label='Celebration Type',value,onChange,containerStyle}: {label?:string;value?:string;onChange:(name:string,categoryId:string)=>void;containerStyle?:StyleProp<ViewStyle>}) {
 const [open,setOpen]=useState(false);
 const {items}=useCatalogue('celebrations',Boolean(value));
 const selected=items.find(item=>item.name===value);
 const Icon=getCelebrationIcon(selected?.iconKey,selected?.id);
 return <>
  <VellureInputField label={label} value={value} placeholder="Select celebration" isReadOnly onPress={()=>setOpen(true)} containerStyle={containerStyle}
   accessibilityLabel={label+(value?': '+value:'')} rightAction={<Icon size={16} color={a.accent} strokeWidth={1.6}/>} />
  <CelebrationTypePickerModal visible={open} selectedType={value} onClose={()=>setOpen(false)} onSelect={onChange} />
 </>;
}
