import React, {useState} from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { ChevronDown } from 'lucide-react-native';
import { atelierColors as a, typography } from '../../constants/theme';
import { useCatalogue } from '../../services/catalogue';
import { VellureIconPill } from '../ui/VellureIconPill';
import { CatalogueState } from '../ui/CatalogueState';
import { CelebrationTypePickerModal } from '../ui/CelebrationTypePickerModal';

import { VellureCelebrationPill } from '../ui/VellureCelebrationPill';
import {CelebrationScopePreview} from './CelebrationScopePreview';
import {filterCelebrations,useCelebrationTradition} from '../../services/celebrationTraditions';
const steps = [
 {number:'01',label:'Describe',copy:'Share your event details'},
 {number:'02',label:'Review',copy:'Confirm what matters'},
 {number:'03',label:'Plan',copy:'See your budget and matches'}
];

/** A useful untouched-planner state. Selecting an example edits the composer; it never submits. */
export function PlannerStarterIdeas({city,onChoose}: {city:string;onChoose:(prompt:string,categoryId:string)=>void}) {
 const celebrations=useCatalogue('celebrations',true);
 const cities=useCatalogue('cities',true);
 const [showMore,setShowMore]=useState(false);
 const [scope,setScope]=useState<{name?:string;id?:string}|null>(null);
 const preferred=['wedding','birthday','corporate'];
 const tradition=useCelebrationTradition();
 const items=filterCelebrations(celebrations.items,tradition).filter(item=>preferred.includes(item.id)).sort((l,r)=>preferred.indexOf(l.id)-preferred.indexOf(r.id));
 const location=cities.items.find(item=>item.city===city)?.city;
 const fill=(name:string,id:string)=>onChoose('Plan a '+name+(location?' in '+location:' in [Your city]')+' for [Guest count] guests on [Event date]. Budget: ₹[Your budget]. [Your venue decision].',id);
 const choose=(name:string,id:string)=>setScope({name,id});
 return <View style={st.container}>
   <View style={st.heading}>
     <Text style={st.eyebrow}>A LITTLE INSPIRATION</Text>
     <Text style={st.title}>Every celebration starts somewhere.</Text>
     <Text style={st.subtitle}>Choose your celebration and make the brief yours.</Text>
   </View>
   {celebrations.loading||cities.loading||celebrations.error||cities.error||!celebrations.items.length?<CatalogueState loading={celebrations.loading||cities.loading} error={celebrations.error||cities.error} empty="No planning examples available right now." retry={()=>{celebrations.retry();cities.retry();}}/>:
     <View style={st.cards}><View style={st.chipRow}><ScrollView horizontal showsHorizontalScrollIndicator={false} style={{flex:1,minWidth:0}} contentContainerStyle={st.chips}>{items.map(item=>
       <VellureCelebrationPill key={item.id} item={item} label={item.id==='corporate'&&item.name==='Corporate Event'?'Corporate':item.name} accessibilityLabel={'Use '+item.name+' prompt'} accessibilityHint="Fills an editable complete event brief" onPress={()=>choose(item.name,item.id)}/>
     )}</ScrollView><VellureIconPill label="More" Icon={ChevronDown} accessibilityLabel="More celebrations" onPress={()=>setScope({})}/></View>
     <Text style={st.note}>{location?'Using '+location+' as your city. ':''}Complete the highlighted event details in your brief.</Text>
     </View>}
   <CelebrationTypePickerModal visible={showMore} onClose={()=>setShowMore(false)} onSelect={fill}/>
   <CelebrationScopePreview visible={!!scope} initialCategoryId={scope?.id} initialCity={location||""} onClose={()=>setScope(null)} onSingle={()=>{if(scope?.name&&scope.id)fill(scope.name,scope.id);else setShowMore(true);}}/>
   <View style={st.guide}>
     <View style={st.guideHeader}><Text style={st.guideTitle}>How it works</Text><Text style={st.guideKicker}>3 SIMPLE STEPS</Text></View>
     <View style={st.steps}><View pointerEvents="none" style={st.railLine}/>{steps.map(step=><View key={step.number} style={st.step}>
       <View style={st.stepNumber}><Text style={st.numberText}>{step.number}</Text></View>
       <Text style={st.stepLabel}>{step.label}</Text><Text style={st.stepText}>{step.copy}</Text>
     </View>)}</View>
   </View>
 </View>;
}
const st=StyleSheet.create({
 container:{marginHorizontal:16,marginTop:8,gap:14,paddingBottom:9},
 heading:{gap:5,paddingHorizontal:2},eyebrow:{color:a.accent,fontFamily:typography.medium,fontSize:10,letterSpacing:1.4},
 title:{fontFamily:typography.serif,fontSize:23,lineHeight:29,color:a.ink},subtitle:{fontFamily:typography.sans,color:a.muted,fontSize:13,lineHeight:19},
 cards:{gap:8},chipRow:{flexDirection:'row',alignItems:'center',gap:6},chips:{flexDirection:'row',alignItems:'center',gap:6,paddingRight:1},note:{fontFamily:typography.sans,fontSize:11,lineHeight:16,color:a.muted,paddingHorizontal:2},
 guide:{borderWidth:1,borderColor:a.line,borderRadius:15,backgroundColor:a.surface,padding:14,gap:13},guideHeader:{alignItems:'center',gap:3},guideTitle:{fontFamily:typography.serif,fontSize:18,color:a.ink},guideKicker:{fontFamily:typography.medium,fontSize:9,letterSpacing:1,color:a.accent},
 steps:{position:'relative',flexDirection:'row',gap:0},step:{flex:1,minWidth:0,gap:6,paddingHorizontal:4,alignItems:'center'},stepNumber:{height:30,width:30,backgroundColor:a.hero,borderRadius:15,borderWidth:1,borderColor:a.line,alignItems:'center',justifyContent:'center',marginBottom:2},numberText:{fontFamily:typography.medium,fontSize:11,color:a.accent},railLine:{position:'absolute',left:'16.67%',right:'16.67%',top:15,height:1,backgroundColor:a.line},stepLabel:{fontFamily:typography.medium,fontSize:14,color:a.ink,textAlign:'center'},stepText:{fontFamily:typography.sans,fontSize:12,lineHeight:17,color:a.muted,textAlign:'center'}
});
