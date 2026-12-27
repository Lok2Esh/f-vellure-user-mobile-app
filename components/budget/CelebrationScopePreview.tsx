import React,{useState} from 'react';
import {Modal,ScrollView,StyleSheet,Text,View} from 'react-native';
import {ArrowLeft,CalendarHeart,ChevronDown,ChevronRight,Layers,Check,X} from 'lucide-react-native';
import {atelierColors as a,typography} from '../../constants/theme';
import {legacyColorValues} from '../../design-system/colors.generated';
import {useCatalogue,type CelebrationOption} from '../../services/catalogue';
import {filterCelebrations,useCelebrationTradition,celebrationRoot,matchingCelebrations,retainMatchingDrafts} from '../../services/celebrationTraditions';
import {VellureButton} from '../ui/VellureControls';
import {VellureCelebrationGroups} from '../ui/VellureCelebrationGroups';
import {CelebrationTraditionFilter} from '../ui/CelebrationTraditionFilter';
import {VellureIconPill} from '../ui/VellureIconPill';
import {VellureCityField} from '../ui/VellureCityField';
import {VellureDateField} from '../ui/VellureDateField';
import {VellureInputField} from '../ui/VellureInputField';
import {VellureThemeField} from '../ui/VellureThemeField';
import {CatalogueState} from '../ui/CatalogueState';
import {FloralCanvas} from '../ui/FloralCanvas';
import {VenueChoices} from './VenueChoices';
import {PlannerServiceChoices} from './PlannerServiceChoices';

type EventDraft={id:string;date:string;guests:string;venue?:'needed'|'booked'|'not-applicable';services:string[];theme:string;styleId?:string};
const fresh=(id:string):EventDraft=>({id,date:'',guests:'',services:[],theme:''});
const positive=(input:string)=>/^\d+$/.test(input.replace(/[,\s]/g,''))&&Number.isSafeInteger(Number(input.replace(/[,\s]/g,'')))&&Number(input.replace(/[,\s]/g,''))>0;
const formatAmount=(value:string)=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(Number(value.replace(/[,\s]/g,'')));

/** Interactive concept for approval, not an order or quote. Uses the same structured fields and live catalogues as Customize. */
export function CelebrationScopePreview({visible,initialCity,initialCategoryId,onClose,onSingle}:{visible:boolean;initialCity:string;initialCategoryId?:string;onClose:()=>void;onSingle:()=>void}){
 const [stage,setStage]=useState<'scope'|'package'|'review'>('scope');
 const [activeGroup,setActiveGroup]=useState('');
 const [city,setCity]=useState(initialCity);const [budget,setBudget]=useState('');const [drafts,setDrafts]=useState<EventDraft[]>([]);const [expanded,setExpanded]=useState('');const [error,setError]=useState('');
 const celebrations=useCatalogue('celebrations',visible);const cities=useCatalogue('cities',visible);const services=useCatalogue('services',visible&&stage==='package');const tradition=useCelebrationTradition();
 const [draftTradition,setDraftTradition]=useState(tradition);
 const functions=matchingCelebrations(celebrations.items,activeGroup,draftTradition);
 const roots=Array.from(new Set(celebrations.items.map(celebrationRoot)));
 const displayed=functions;
 const religious=celebrations.items.filter(item=>celebrationRoot(item).toLowerCase()==='religious');
 const changeScope=(group:string,nextTradition:string)=>{setActiveGroup(group);setDraftTradition(nextTradition);setDrafts(current=>retainMatchingDrafts(current,celebrations.items,group,nextTradition));setExpanded('');setError('');};
 // The entry pill opens a category view, not a selected event. Only explicit taps add draft cards.
 const beginPackage=()=>{setCity(initialCity);const selected=celebrations.items.find(item=>item.id===initialCategoryId);setActiveGroup(selected?celebrationRoot(selected):'');setDraftTradition(tradition);setDrafts([]);setExpanded('');setStage('package');};
 const byId=(id:string)=>celebrations.items.find(item=>item.id===id);
 const apply=(id:string,patch:Partial<EventDraft>)=>setDrafts(current=>current.map(item=>item.id===id?{...item,...patch}:item));
 const choose=(item:CelebrationOption)=>{setError('');if(drafts.some(d=>d.id===item.id)){setDrafts(old=>old.filter(d=>d.id!==item.id));if(expanded===item.id)setExpanded('');}else{setDrafts(old=>[...old,fresh(item.id)]);setExpanded(item.id);}};
 const close=()=>{setStage('scope');setActiveGroup('');setDraftTradition(tradition);setDrafts([]);setBudget('');setCity(initialCity);setExpanded('');setError('');onClose();};
 const startSingle=()=>{close();onSingle();};
 const review=()=>{if(drafts.length<2){setError('Choose at least two celebrations for a multi-event plan.');return;}if(!cities.items.some(item=>item.city===city)||!positive(budget)){setError('Choose a supported city and enter your total budget.');return;}const incomplete=drafts.find(item=>!functions.some(option=>option.id===item.id)||!item.date||!positive(item.guests)||!item.venue||!item.services.length||item.services.length>10||item.services.some(name=>!services.items.some(s=>s.name===name)));if(incomplete){setExpanded(incomplete.id);setError('Complete date, guests, venue and services for '+(byId(incomplete.id)?.name||'each function')+'.');return;}setError('');setStage('review');};
 return <Modal visible={visible} transparent animationType="slide" onRequestClose={close}>
  <View style={st.overlay}><FloralCanvas style={st.sheet} coverage="page">
   <View style={st.header}>
    {stage!=='scope'?<VellureButton style={st.iconBtn} accessibilityLabel="Back" onPress={()=>{setError('');setStage(stage==='review'?'package':'scope');}}><ArrowLeft size={19} color={a.accent}/></VellureButton>:null}
    <View style={st.headerCopy}><Text style={st.kicker}>CELEBRATION PLANNING</Text><Text style={st.title}>{stage==='scope'?'Make it yours':stage==='package'?'Your multi-event plan':'Review your celebration'}</Text></View>
    <VellureButton style={st.iconBtn} onPress={close} accessibilityLabel="Close celebration scope preview"><X size={19} color={a.accent}/></VellureButton>
   </View>
   <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={st.content} keyboardShouldPersistTaps="handled">
    {stage==='scope'?<>
     <Text style={st.lead}>What would you like to plan?</Text><Text style={st.copy}>Choose the scope that fits your celebration. You can customize every detail next.</Text>
     {[{title:'Single celebration',detail:'Plan one celebration with its own date, budget and services.',Icon:CalendarHeart,action:startSingle},{title:'Multi-event plan',detail:'Plan multiple celebrations together, with one shared budget.',Icon:Layers,action:beginPackage}].map(option=><VellureButton key={option.title} style={st.scopeCard} accessibilityLabel={option.title} onPress={option.action}>
       <View style={st.scopeIcon}><option.Icon size={24} color={a.accent} strokeWidth={1.55}/></View><View style={st.fill}><Text style={st.cardTitle}>{option.title}</Text><Text style={st.copy}>{option.detail}</Text></View><ChevronRight size={19} color={a.muted}/>
     </VellureButton>)}
     <Text style={st.note}>No booking is made until you review and confirm later.</Text>
    </>:stage==='package'?<>
     <Text style={st.lead}>Select your celebrations</Text><Text style={st.copy}>Choose two or more celebrations. Use All groups to combine events from different categories.</Text>
     {celebrations.loading||celebrations.error||!celebrations.items.length?<CatalogueState loading={celebrations.loading} error={celebrations.error} retry={celebrations.retry} empty="No celebrations available."/>:<><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={st.pills}><VellureIconPill label="All groups" Icon={Layers} selected={!activeGroup} onPress={()=>changeScope("",draftTradition)}/>{roots.map(root=><VellureIconPill key={root} label={root==="Religious"?"Religious & Spiritual":root} Icon={Layers} selected={activeGroup===root} onPress={()=>changeScope(root,draftTradition)}/>)}</ScrollView>{activeGroup.toLowerCase()==="religious"?<CelebrationTraditionFilter items={religious} value={draftTradition} onChange={value=>changeScope(activeGroup,value)} compact/>:null}{displayed.length?<VellureCelebrationGroups items={displayed} selected={drafts.map(d=>byId(d.id)?.name||"")} onSelect={choose}/>:<Text style={st.copy}>No matching celebrations. Change the tradition or choose All groups.</Text>}</>}
     {drafts.length>0?<><View style={st.group}><Text style={st.section}>SHARED DETAILS</Text><VellureCityField label="Event city" value={city} onChange={next=>setCity(next)}/><VellureInputField label="Total event budget (INR)" value={budget} onChangeText={setBudget} keyboardType="numeric" placeholder="e.g. 8,00,000"/></View>
      <Text style={st.section}>YOUR CELEBRATIONS · {drafts.length}</Text>
      {drafts.map((item,index)=>{const option=byId(item.id);if(!option)return null;const active=expanded===item.id;const selectVenue=(venue:NonNullable<EventDraft['venue']>)=>apply(item.id,{venue,services:venue==='needed'?[...new Set([...item.services,'Venue'])]:item.services.filter(s=>s!=='Venue')});return <View key={item.id} style={st.group}>
       <View style={st.functionRow}><VellureButton style={st.functionHeader} onPress={()=>setExpanded(active?'':item.id)} accessibilityLabel={'Edit '+option.name} accessibilityState={{expanded:active}}><View style={st.number}><Text style={st.numberText}>{String(index+1).padStart(2,'0')}</Text></View><View style={st.fill}><Text style={st.cardTitle}>{option.name}</Text><Text style={st.note}>{item.date||'Date not selected'} · {item.guests||'Guest count'} · {item.services.length} services</Text></View><ChevronDown size={17} strokeWidth={1.6} color={a.accent} style={{transform:[{rotate:active?'180deg':'0deg'}]}}/></VellureButton><VellureButton accessibilityLabel={'Remove '+option.name} style={st.remove} onPress={()=>choose(option)}><X size={16} color={a.accent}/></VellureButton></View>
       {active?<View style={st.fieldGroup}><VellureDateField label={option.name+' date'} value={item.date} onChange={date=>apply(item.id,{date})}/><VellureInputField label="Guests" value={item.guests} onChangeText={guests=>apply(item.id,{guests})} keyboardType="numeric" placeholder="e.g. 150"/><VellureThemeField value={item.theme} categoryId={item.id} onChange={(theme,styleId)=>apply(item.id,{theme,styleId})}/><Text style={st.section}>VENUE PREFERENCE</Text><VenueChoices value={item.venue} variant="form" onSelect={selectVenue}/><PlannerServiceChoices selected={item.services} options={services.items} loading={services.loading} error={services.error} retry={services.retry} onSuggest={()=>apply(item.id,{services:services.items.filter(s=>s.key!=='venue'&&s.recommendedFor.includes(item.id)).map(s=>s.name).concat(item.venue==='needed'?['Venue']:[])})} onToggle={name=>{if(name==='Venue'){if(item.services.includes(name))apply(item.id,{venue:undefined,services:item.services.filter(s=>s!==name)});else selectVenue('needed');return;}apply(item.id,{services:item.services.includes(name)?item.services.filter(s=>s!==name):[...item.services,name]});}}/></View>:null}
      </View>})}
      {error?<Text accessibilityRole="alert" style={st.error}>{error}</Text>:null}
      <VellureButton style={st.primary} onPress={review}><Text style={st.primaryText}>Review multi-event brief</Text><ChevronRight size={16} color={a.onAccent}/></VellureButton>
     </>:null}
    </>:<>
      <View style={st.group}><Text style={st.section}>COMBINED BUDGET</Text><Text style={st.budget}>{formatAmount(budget)}</Text><Text style={st.copy}>{city} · {drafts.length} celebrations · your budget, not a confirmed quote</Text></View>
      {drafts.map(item=><View key={item.id} style={st.group}><Text style={st.cardTitle}>{byId(item.id)?.name}</Text><Text style={st.copy}>{item.date} · {item.guests} guests · {item.venue==='needed'?'Venue needed':item.venue==='booked'?'Venue booked':'No venue needed'}</Text>{item.theme?<Text style={st.copy}>{item.theme}</Text>:null}<Text style={st.copy}>{item.services.join(' · ')}</Text></View>)}
      <View style={st.info}><Check size={16} color={a.accent}/><Text style={st.copy}>Preview only. Package pricing, vendor availability and booking are not submitted.</Text></View>
      <VellureButton style={st.primary} onPress={()=>setStage('package')}><Text style={st.primaryText}>Edit celebration details</Text></VellureButton>
    </>}
   </ScrollView>
  </FloralCanvas></View>
 </Modal>;
}
const st=StyleSheet.create({overlay:{flex:1,justifyContent:'flex-end',backgroundColor:legacyColorValues['palette-legacy-a8f7ed0781']},sheet:{maxHeight:'92%',width:'100%',maxWidth:520,alignSelf:'center',borderTopLeftRadius:25,borderTopRightRadius:25,paddingBottom:18},header:{flexDirection:'row',alignItems:'center',gap:10,padding:16,borderBottomWidth:1,borderBottomColor:a.line},headerCopy:{flex:1,gap:3},kicker:{fontFamily:typography.medium,fontSize:10,letterSpacing:1.2,color:a.accent},title:{fontFamily:typography.serif,fontSize:24,lineHeight:29,color:a.ink},iconBtn:{minHeight:40,minWidth:40,borderRadius:12,borderWidth:1,borderColor:a.line,backgroundColor:a.surface,alignItems:'center',justifyContent:'center'},content:{padding:16,gap:12},lead:{fontFamily:typography.serif,fontSize:21,color:a.ink},copy:{fontFamily:typography.sans,fontSize:13,lineHeight:19,color:a.muted},note:{fontFamily:typography.sans,fontSize:11,lineHeight:16,color:a.muted},scopeCard:{flexDirection:'row',alignItems:'center',gap:12,borderRadius:15,borderColor:a.line,borderWidth:1,backgroundColor:a.surface,padding:13,minHeight:86},scopeIcon:{width:46,height:46,borderRadius:12,borderWidth:1,borderColor:a.line,backgroundColor:a.hero,alignItems:'center',justifyContent:'center'},cardTitle:{fontFamily:typography.medium,fontSize:15,lineHeight:20,color:a.ink},fill:{flex:1,minWidth:0,gap:3},pills:{flexDirection:'row',alignItems:'center',gap:7},section:{fontFamily:typography.medium,fontSize:11,letterSpacing:1,color:a.accent},group:{padding:12,gap:10,borderWidth:1,borderColor:a.line,backgroundColor:a.surface,borderRadius:14},functionRow:{flexDirection:'row',alignItems:'center',gap:5},remove:{height:36,width:36,alignItems:'center',justifyContent:'center'},functionHeader:{flex:1,flexDirection:'row',alignItems:'center',gap:8,minHeight:44},number:{width:31,height:31,backgroundColor:a.hero,borderRadius:10,alignItems:'center',justifyContent:'center'},numberText:{fontFamily:typography.medium,fontSize:12,color:a.accent},fieldGroup:{gap:8},primary:{minHeight:45,borderRadius:12,backgroundColor:a.accent,alignItems:'center',justifyContent:'center',flexDirection:'row',gap:8},primaryText:{fontFamily:typography.medium,fontSize:14,color:a.onAccent},error:{fontFamily:typography.medium,color:a.accent,fontSize:12},budget:{fontFamily:typography.serif,fontSize:28,color:a.ink},info:{flexDirection:'row',gap:7,alignItems:'center'}});
