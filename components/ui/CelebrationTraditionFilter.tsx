import React from 'react';
import {ScrollView,StyleSheet,Text,View} from 'react-native';
import {Globe,MoonStar,SlidersHorizontal} from 'lucide-react-native';
import {atelierColors as a,typography} from '../../constants/theme';
import {catalogueTraditions,setCelebrationTradition,useCelebrationTradition} from '../../services/celebrationTraditions';
import type {CelebrationOption} from '../../services/catalogue';
import {VellureIconPill,type PillIcon} from './VellureIconPill';
import {ChristianCross} from './celebrationIcons';

/** Use the actual sacred glyphs rather than an approximate or decorative drawing. */
const glyphFrame={width:22,height:22,textAlign:'center' as const,includeFontPadding:false,lineHeight:22};
function Om({size,color}:{size:number;color:string}){return <Text accessible={false} allowFontScaling={false} style={{...glyphFrame,fontSize:size+2,color}}>{'\u0950'}</Text>;}
function Khanda({size,color}:{size:number;color:string}){return <Text accessible={false} allowFontScaling={false} style={{...glyphFrame,fontSize:size+5,color,transform:[{translateY:-2}]}}>{'\u262C'}</Text>;}
function LatinCrossIcon({size,color}:{size:number;color:string}){return <ChristianCross size={size+2} color={color} strokeWidth={1.8}/>;}
function CrescentStarIcon({size,color}:{size:number;color:string}){return <MoonStar size={size+1} color={color} strokeWidth={1.7}/>;}
const traditionIcons:Record<string,PillIcon>={hindu:Om,sikh:Khanda,muslim:CrescentStarIcon,christian:LatinCrossIcon};
/** An optional catalogue discovery filter, never a personal religious-identity question. Controlled in drafts, shared on Home/picker. */
export function CelebrationTraditionFilter({items,compact=false,value,onChange}:{items:CelebrationOption[];compact?:boolean;value?:string;onChange?:(value:string)=>void}){
 const shared=useCelebrationTradition();const selected=value??shared;const choose=onChange??setCelebrationTradition;const choices=catalogueTraditions(items);
 if(!choices.length)return null;
 return <View style={st.wrap}>
  {!compact?<><Text style={st.title}>Religious &amp; Cultural traditions</Text><Text style={st.copy}>Explore celebrations by tradition. All events are shown by default.</Text></>:<Text style={st.title}>Religious &amp; Cultural traditions</Text>}
  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={st.row}>
   <VellureIconPill label={compact?'All':'All traditions'} Icon={Globe} selected={!selected} onPress={()=>choose('')}/>
   {choices.map(choice=><VellureIconPill key={choice.id} label={choice.name} Icon={traditionIcons[choice.id]||SlidersHorizontal} selected={selected===choice.id} onPress={()=>choose(choice.id)}/>)}
  </ScrollView>
 </View>;
}
const st=StyleSheet.create({wrap:{gap:6},title:{fontFamily:typography.medium,fontSize:13,color:a.ink},copy:{fontFamily:typography.sans,fontSize:12,lineHeight:17,color:a.muted},row:{flexDirection:'row',gap:7,paddingVertical:2}});
