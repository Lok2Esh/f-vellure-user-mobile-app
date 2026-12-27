import React from 'react';
import {StyleSheet,Text,View} from 'react-native';
export type PillIcon = React.ElementType<{size:number;color:string;strokeWidth:number}>;
import {atelierColors as a,typography} from '../../constants/theme';
import {VellureButton} from './VellureControls';
/** Fit-content selectable icon pill; selection and accessibility are controlled by the caller. */
export function VellureIconPill({label,Icon,onPress,selected=false,accessibilityLabel,accessibilityHint,disabled=false}: {label:string;Icon:PillIcon;onPress:()=>void;selected?:boolean;accessibilityLabel?:string;accessibilityHint?:string;disabled?:boolean}) {
 return <VellureButton onPress={onPress} disabled={disabled} accessibilityLabel={accessibilityLabel||label} accessibilityHint={accessibilityHint} accessibilityState={{selected}} style={[st.pill,selected&&st.selected]}>
   <View style={st.iconFrame} accessible={false}><Icon size={16} color={a.accent} strokeWidth={1.6}/></View><Text style={st.label}>{label}</Text>
 </VellureButton>;
}
const st=StyleSheet.create({iconFrame:{width:18,height:18,alignItems:'center',justifyContent:'center',flexShrink:0},pill:{flexDirection:'row',alignItems:'center',justifyContent:'center',gap:7,minHeight:39,paddingHorizontal:11,paddingVertical:8,borderRadius:11,borderWidth:1,borderColor:a.line,backgroundColor:a.surface},selected:{backgroundColor:a.hero,borderColor:a.focusBorder},label:{fontFamily:typography.medium,fontSize:13,color:a.ink}});
