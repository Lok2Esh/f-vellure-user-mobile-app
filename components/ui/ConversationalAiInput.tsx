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
} from 'react-native';
import { Sparkles, SlidersHorizontal } from 'lucide-react-native';
import { atelierColors as a, typography } from '../../constants/theme';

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
}

interface ConversationalAiInputProps { initialText?: string; currentCity?: string; onSubmit: (payload: AiSubmitPayload) => void; onCustomize?: () => void; busy?: boolean; isReply?: boolean; }
export function ConversationalAiInput({initialText = "", currentCity = "Patiala", onSubmit, onCustomize, busy, isReply}: ConversationalAiInputProps) {
  const [prompt,setPrompt] = useState(initialText);
  const [focused,setFocused] = useState(false);
  useEffect(() => { setPrompt(initialText); }, [initialText]);
  const disabled = Boolean(busy) || !prompt.trim();
  return <View style={[composer.wrap, focused && composer.focused]}>
    <View style={composer.labelRow}>
      <View style={composer.labelIcon}><Sparkles size={16} color={a.accent}/></View>
      <Text style={composer.label}>{isReply ? "A little more detail" : "What are we planning?"}</Text>
    </View>
    <VellureTextInput value={prompt} onChangeText={setPrompt} accessibilityLabel="Message to planner" multiline
      maxLength={1000} textAlignVertical="top" placeholder={isReply ? "Type your answer here." : "Describe your celebration, city, guests and budget…"}
      placeholderTextColor={a.muted} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} style={[composer.input, isReply && composer.reply]} />
    <View style={composer.actions}>
      {onCustomize ? <VellureButton accessibilityLabel="Customize your event" onPress={onCustomize} disabled={Boolean(busy)} style={composer.customize}>
        <SlidersHorizontal size={15} color={a.accent}/><Text style={composer.link}>Customize</Text>
      </VellureButton> : <View/>}
      <VellureButton accessibilityLabel="Send to planner" disabled={disabled} onPress={() => onSubmit({ prompt: prompt.trim() })} style={composer.send}>
        <Sparkles size={15} color={a.onAccent}/><Text style={composer.sendText}>{busy ? "Planning..." : isReply ? "Send reply" : "Start planning"}</Text>
      </VellureButton>
    </View>
  </View>;
}
const composer = StyleSheet.create({
  wrap:{backgroundColor:a.surface,borderWidth:1,borderColor:a.line,borderRadius:22,padding:14,gap:9},
  focused:{borderColor:a.focusBorder},
  labelRow:{flexDirection:'row',alignItems:'center',gap:8},
  labelIcon:{width:28,height:28,borderRadius:8,backgroundColor:a.hero,alignItems:'center',justifyContent:'center'},
  label:{fontFamily:typography.medium,fontSize:13,color:a.accent},
  input:{minHeight:104,paddingHorizontal:2,paddingVertical:3,fontFamily:typography.sans,fontSize:15,lineHeight:22,color:a.ink},
  reply:{minHeight:82},
  actions:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:8,borderTopWidth:1,borderColor:a.line,paddingTop:10,flexWrap:'wrap'},
  customize:{backgroundColor:a.hero,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:6,minHeight:44,paddingHorizontal:10,borderRadius:9},
  link:{color:a.accent,fontFamily:typography.medium,fontSize:12},
  send:{backgroundColor:a.accent,minHeight:44,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:6,paddingHorizontal:12,borderRadius:9},
  sendText:{fontFamily:typography.medium,fontSize:12,color:a.onAccent}
});
