import type { TextInput as ComposerTextInput } from 'react-native';
import {useRef} from 'react';
import {
  VellureButton,
  VellureTextInput } from "@/components/ui/VellureControls";
import React,
  { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Alert,
  Modal,
} from 'react-native';
import { Sparkles, SlidersHorizontal, X } from 'lucide-react-native';
import { atelierColors as a, typography, theme } from '../../constants/theme';
import { CalendarModal } from './CalendarModal';
import { CityPickerModal } from './CityPickerModal';
import { VellureThemeGallery } from './VellureThemeField';
import { VenueChoices } from '../budget/VenueChoices';
import { PlannerServiceChoices } from '../budget/PlannerServiceChoices';
import {useCatalogue,useServiceRecommendations} from '../../services/catalogue';
import {parseStarterDraft} from '../../services/plannerStarter';
import type {QuickValidationValues} from '../budget/QuickValidationSheet';

export interface AiSuggestion {
  id: string;
  title: string;
  prompt: string;
  eventType: string;
  city: string;
  guestCount: number;
  budgetMin: number;
  budgetMax: number;
  services: string[];
  theme: string;
}

export const QUICK_SUGGESTIONS: AiSuggestion[] = [
  {
    id: 'sug-1',
    title: 'Outdoor Engagement with Live Music (₹4L)',
    prompt: 'Outdoor engagement in Patiala for 150 guests with catering, decor, photography, and live music. Budget ₹4 lakh.',
    eventType: 'Engagement',
    city: 'Patiala',
    guestCount: 150,
    budgetMin: 350000,
    budgetMax: 400000,
    services: ['Venue & Catering', 'Decor & Lighting', 'Photography', 'Entertainment'],
    theme: 'Rustic Floral & Garden',
  },
  {
    id: 'sug-2',
    title: 'Royal Wedding in Patiala (₹25L)',
    prompt: 'Royal Wedding in Patiala for 300 guests with luxury venue, catering, decor, cinematic photo and priest. Budget ₹25 lakh.',
    eventType: 'Wedding',
    city: 'Patiala',
    guestCount: 300,
    budgetMin: 2000000,
    budgetMax: 2500000,
    services: ['Venue & Catering', 'Decor & Lighting', 'Photography', 'Attire & Makeup', 'Miscellaneous'],
    theme: 'Grand & Royal',
  },
  {
    id: 'sug-3',
    title: 'Grand Sangeet & DJ Night (₹3.5L)',
    prompt: 'Grand Sangeet and Mehendi night for 200 guests with DJ, sound, thematic lighting, and catering under ₹3.5 Lakh.',
    eventType: 'Sangeet & Mehendi',
    city: 'Patiala',
    guestCount: 200,
    budgetMin: 300000,
    budgetMax: 350000,
    services: ['Venue & Catering', 'Decor & Lighting', 'Attire & Makeup'],
    theme: 'Vibrant Punjabi Folk',
  },
  {
    id: 'sug-4',
    title: 'Traditional Puja & Path (₹1.5L)',
    prompt: 'Traditional Vedic Puja & Path ceremony for 100 guests with Pandit Ji, floral mandap, and pure vegetarian feast. Budget ₹1.5 Lakh.',
    eventType: 'Puja / Path',
    city: 'Patiala',
    guestCount: 100,
    budgetMin: 100000,
    budgetMax: 150000,
    services: ['Decor & Lighting', 'Venue & Catering', 'Miscellaneous'],
    theme: 'Spiritual & Traditional',
  },
  {
    id: 'sug-5',
    title: 'Milestone Birthday Party (₹1.5L)',
    prompt: 'Themed birthday party for 80 guests with banquet hall, designer cake, photo booth and DJ under ₹1.5 Lakh.',
    eventType: 'Birthday',
    city: 'Patiala',
    guestCount: 80,
    budgetMin: 120000,
    budgetMax: 150000,
    services: ['Venue & Catering', 'Decor & Lighting', 'Photography'],
    theme: 'Contemporary Chic',
  },
  {
    id: 'sug-6',
    title: 'Corporate Dinner & Gala (₹3L)',
    prompt: 'Annual corporate summit dinner for 150 guests with AV setup, buffet catering and conference hall. Budget ₹3 Lakh.',
    eventType: 'Corporate Event',
    city: 'Patiala',
    guestCount: 150,
    budgetMin: 250000,
    budgetMax: 300000,
    services: ['Venue & Catering', 'Decor & Lighting', 'Miscellaneous'],
    theme: 'Executive Formal',
  },
];

export interface AiSubmitPayload {
  prompt: string;
  eventType?: string;
  city?: string;
  guestCount?: number;
  budget?: number;
  budgetMin?: number;
  budgetMax?: number;
  theme?: string;
  services?: string[];
  structured?: QuickValidationValues;
}

interface ConversationalAiInputProps { initialText?: string; currentCity?: string; templateCategoryId?:string; onSubmit: (payload: AiSubmitPayload) => void; onCustomize?: (draft?:Partial<QuickValidationValues>) => void; onClear?:()=>void; busy?: boolean; isReply?: boolean; }
export function ConversationalAiInput({initialText = "", currentCity = "Patiala", templateCategoryId, onSubmit, onCustomize, onClear, busy, isReply}: ConversationalAiInputProps) {
  const [prompt,setPrompt] = useState(initialText);
  const [focused,setFocused] = useState(false);
  const fieldRef=useRef<ComposerTextInput>(null);
  const [selection,setSelection]=useState<{start:number;end:number}|undefined>(undefined);
  const missingTokens=['[Your city]','[Guest count]','[Event date]','[Your budget]','[Your venue decision]'].filter(token=>prompt.includes(token));
  const [picker,setPicker]=useState<'date'|'city'|'venue'|'style'|'services'|null>(null);
  const [selectedServices,setSelectedServices]=useState<string[]>([]);
  const [serviceOverride,setServiceOverride]=useState<string[]|null>(null);
  const [chosenStyle,setChosenStyle]=useState({name:'',id:undefined as string|undefined});
  const templateName=initialText.match(/^Plan a (.+?) in /i)?.[1]||'';
  const templateDraft=templateCategoryId?parseStarterDraft(prompt,templateName):undefined;
  const catalogue=useCatalogue('services',Boolean(templateDraft)||picker==='services');
  const suggested=useServiceRecommendations(templateDraft?templateCategoryId:undefined,templateDraft?.city||undefined);
  const recommendations=(suggested.result?catalogue.items.filter(item=>item.key!=='venue'&&suggested.result?.services.some(recommendation=>recommendation.key===item.key)):catalogue.items.filter(item=>item.key!=='venue'&&item.recommendedFor.includes(templateCategoryId||''))).slice(0,9);
  const preferredServices=serviceOverride??recommendations.map(item=>item.name);
  const applicableServices=catalogue.items.filter(item=>preferredServices.includes(item.name)&&(item.key!=='venue'||templateDraft?.venueStatus==='needed'));
  const finalServices=templateDraft?.venueStatus==='needed'&&!applicableServices.some(item=>item.key==='venue')?[...applicableServices,...catalogue.items.filter(item=>item.key==='venue')]:applicableServices;
  const draftValues:Partial<QuickValidationValues>|undefined=templateDraft?{...templateDraft,categoryId:templateCategoryId,theme:chosenStyle.name,styleId:chosenStyle.id,requiredServices:finalServices.map(item=>item.name),requiredServiceKeys:finalServices.map(item=>item.key)}:undefined;
  const templateComplete=!!templateDraft&&Boolean(templateDraft.city&&templateDraft.date&&templateDraft.guestCount>0&&templateDraft.totalBudget>0&&templateDraft.venueStatus);
  const canSendTemplate=templateComplete&&finalServices.length>0&&finalServices.length<=10&&!catalogue.loading&&!catalogue.error&&(!suggested.loading||serviceOverride!==null);
  const replaceToken=(token:string,value:string)=>{setPrompt(previous=>previous.replace(token,value));setSelection(undefined);setPicker(null);};
  const closePicker=()=>setPicker(null);
  const clearPrompt=()=>{setPrompt('');setSelection(undefined);setPicker(null);setSelectedServices([]);setServiceOverride(null);setChosenStyle({name:'',id:undefined});onClear?.();};
  const chooseToken=(token:string)=>{
    const start=prompt.indexOf(token);if(start<0)return;
    if(token==='[Event date]'){setPicker('date');return;}
    if(token==='[Your city]'){setPicker('city');return;}
    if(token==='[Your venue decision]'){setPicker('venue');return;}
    fieldRef.current?.focus();
    requestAnimationFrame(()=>setSelection({start,end:start+token.length}));
  };
  useEffect(() => { setPrompt(initialText); }, [initialText]);
  const disabled = Boolean(busy) || !prompt.trim() || missingTokens.length>0 || (!!templateDraft&&!canSendTemplate);
  return <View style={[composer.wrap, focused && composer.focused]}>
    <View style={composer.labelRow}>
      <View style={composer.labelIcon}><Sparkles size={16} color={a.accent}/></View>
      <Text style={composer.label}>{isReply ? "A little more detail" : "What are we planning?"}</Text>{prompt.length>0?<VellureButton accessibilityLabel="Clear planning prompt" disabled={busy} style={composer.clear} onPress={clearPrompt}><X size={16} strokeWidth={1.7} color={a.accent}/><Text style={composer.clearText}>Clear</Text></VellureButton>:null}
    </View>
    <VellureTextInput ref={fieldRef} value={prompt} onChangeText={next=>{setSelection(undefined);setPrompt(next);}} selection={selection} onSelectionChange={e=>{if(selection&&(e.nativeEvent.selection.start!==selection.start||e.nativeEvent.selection.end!==selection.end))setSelection(undefined);}} accessibilityLabel="Message to planner" multiline
      maxLength={1000} textAlignVertical="top" placeholder={isReply ? "Type your answer here." : "Describe your celebration, city, guests and budget…"}
      placeholderTextColor={a.muted} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} style={[composer.input, isReply && composer.reply]} />
    {missingTokens.length>0&&<View style={composer.placeholders}><Text style={composer.placeholderHint}>Complete your brief:</Text><View style={composer.tokenRow}>{missingTokens.map(token=><VellureButton key={token} accessibilityLabel={'Enter '+token.slice(1,-1)} style={composer.token} onPress={()=>chooseToken(token)}><Text style={composer.tokenText}>{token.slice(1,-1)}</Text></VellureButton>)}</View></View>}
    {templateDraft&&<View style={composer.templateOptions}>
      <VellureButton accessibilityLabel="Choose optional event style" style={composer.optionalRow} onPress={()=>setPicker('style')}><View style={{flex:1,minWidth:0}}><Text style={composer.optionLabel}>Style or theme · Optional</Text><Text style={composer.optionValue}>{chosenStyle.name||'No preference'}</Text></View><Sparkles size={16} color={a.accent}/></VellureButton>
      <VellureButton accessibilityLabel="Customize suggested services" style={composer.optionalRow} onPress={()=>{setSelectedServices(preferredServices);setPicker('services');}}><View style={{flex:1,minWidth:0}}><Text style={composer.optionLabel}>{serviceOverride?'Your selected services':suggested.result?.source==='area'?'AI suggested · Local event patterns':'AI suggested services'}</Text><Text style={composer.optionValue}>{catalogue.loading||suggested.loading&&!serviceOverride?'Loading relevant services…':catalogue.error?'Tap to retry':preferredServices.length?preferredServices.join(', '):'Choose services for your event'}</Text></View><SlidersHorizontal size={16} color={a.accent}/></VellureButton>
      <Text style={composer.placeholderHint}>Tap suggested services to keep, remove or add services before planning.</Text>
      {!missingTokens.length&&!templateComplete?<Text style={composer.placeholderHint}>Check the date, guest count, budget and venue decision.</Text>:null}
    </View>}
    <View style={composer.actions}>
      {onCustomize ? <VellureButton accessibilityLabel="Customize your event" onPress={()=>onCustomize(draftValues)} disabled={Boolean(busy)} style={composer.customize}>
        <SlidersHorizontal size={15} color={a.accent}/><Text style={composer.link}>Customize</Text>
      </VellureButton> : <View/>}
      <VellureButton accessibilityLabel="Send to planner" disabled={disabled} onPress={() => onSubmit({prompt:prompt.trim(),...(templateDraft&&canSendTemplate?{structured:draftValues as QuickValidationValues}:{})})} style={composer.send}>
        <Sparkles size={15} color={a.onAccent}/><Text style={composer.sendText}>{busy ? "Planning..." : isReply ? "Send reply" : "Start planning"}</Text>
      </VellureButton>
    </View>
    <CalendarModal visible={picker==='date'} onClose={closePicker} onDateSelect={date=>replaceToken('[Event date]',date.split('-').reverse().join('/'))}/>
    <CityPickerModal visible={picker==='city'} selectedCity={currentCity} onClose={closePicker} onSelect={city=>replaceToken('[Your city]',city)}/>
    {templateCategoryId&&<VellureThemeGallery visible={picker==='style'} categoryId={templateCategoryId} value={chosenStyle.name} variant="contact" onClose={closePicker} onChange={(name,id)=>{setChosenStyle({name,id});closePicker();}}/>}
    <Modal visible={picker==='venue'||picker==='services'} transparent animationType="fade" onRequestClose={closePicker}>
      <View style={composer.modalOverlay}><View style={composer.modalCard}><View style={composer.modalHead}><Text style={composer.modalTitle}>{picker==='venue'?'Your venue decision':'Required services'}</Text><VellureButton onPress={closePicker} accessibilityLabel="Cancel prompt selection" style={composer.close}><X size={18} color={a.accent}/></VellureButton></View>
      {picker==='venue'?<VenueChoices variant="form" onSelect={status=>replaceToken('[Your venue decision]',status==='needed'?'Need a venue':status==='booked'?'Venue already booked':'No venue needed')}/>:<>
        <ScrollView style={{maxHeight:410}} showsVerticalScrollIndicator={false}><PlannerServiceChoices selected={selectedServices} options={catalogue.items} loading={catalogue.loading} error={catalogue.error} retry={catalogue.retry} onToggle={name=>setSelectedServices(current=>current.includes(name)?current.filter(item=>item!==name):current.length<10?[...current,name]:current)} onSuggest={()=>setSelectedServices(catalogue.items.filter(item=>item.key!=='venue'&&item.recommendedFor.includes(templateCategoryId||'')).map(item=>item.name).slice(0,10))}/></ScrollView>
        <Text style={composer.placeholderHint}>Choose up to 10 services.</Text><VellureButton disabled={!selectedServices.length} style={composer.send} onPress={()=>{setServiceOverride(selectedServices);closePicker();}}><Text style={composer.sendText}>Use selected services</Text></VellureButton>
      </>}
      </View></View>
    </Modal>
  </View>;
}
const composer = StyleSheet.create({
  wrap:{backgroundColor:a.surface,borderWidth:1,borderColor:a.line,borderRadius:22,padding:14,gap:9},
  focused:{borderColor:a.focusBorder},
  labelRow:{flexDirection:'row',alignItems:'center',gap:8},
  labelIcon:{width:28,height:28,borderRadius:8,backgroundColor:a.hero,alignItems:'center',justifyContent:'center'},
  label:{flex:1,fontFamily:typography.medium,fontSize:13,color:a.accent},clear:{flexDirection:'row',alignItems:'center',gap:4,minHeight:36,paddingHorizontal:8,borderRadius:8,borderWidth:1,borderColor:a.line,backgroundColor:a.hero},clearText:{fontFamily:typography.medium,fontSize:12,color:a.accent},
  input:{minHeight:104,paddingHorizontal:2,paddingVertical:3,fontFamily:typography.sans,fontSize:15,lineHeight:22,color:a.ink},
  reply:{minHeight:82},
  modalOverlay:{flex:1,alignItems:'center',justifyContent:'center',padding:14,backgroundColor:theme.colors.background.modalOverlay},modalCard:{width:'100%',maxWidth:460,maxHeight:'90%',backgroundColor:a.surface,borderRadius:19,padding:14,gap:10,borderWidth:1,borderColor:a.line},modalHead:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},modalTitle:{fontFamily:typography.serif,fontSize:21,color:a.ink},close:{width:40,height:40,alignItems:'center',justifyContent:'center'},
  templateOptions:{gap:6},optionalRow:{flexDirection:'row',alignItems:'center',gap:9,padding:9,borderRadius:9,borderWidth:1,borderColor:a.line,backgroundColor:a.background},optionLabel:{fontFamily:typography.medium,fontSize:12,color:a.ink},optionValue:{fontFamily:typography.sans,fontSize:12,lineHeight:17,color:a.muted,marginTop:3},
  placeholders:{gap:5},placeholderHint:{fontFamily:typography.sans,fontSize:11,color:a.muted},tokenRow:{flexDirection:'row',flexWrap:'wrap',gap:6},token:{borderWidth:1,borderColor:a.focusBorder,minHeight:33,paddingHorizontal:10,justifyContent:'center',borderRadius:8,backgroundColor:a.hero},tokenText:{fontFamily:typography.medium,fontSize:12,color:a.accent},
  actions:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:8,borderTopWidth:1,borderColor:a.line,paddingTop:10,flexWrap:'wrap'},
  customize:{backgroundColor:a.hero,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:6,minHeight:44,paddingHorizontal:10,borderRadius:9},
  link:{color:a.accent,fontFamily:typography.medium,fontSize:12},
  send:{backgroundColor:a.accent,minHeight:44,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:6,paddingHorizontal:12,borderRadius:9},
  sendText:{fontFamily:typography.medium,fontSize:12,color:a.onAccent}
});
