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
import { ArrowRight, SlidersHorizontal } from 'lucide-react-native';
import { colors, typography } from '../../constants/theme';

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
  useEffect(() => { setPrompt(initialText); }, [initialText]);
  const disabled = Boolean(busy) || !prompt.trim();
  return <View style={composer.wrap}>
    {onCustomize ? <VellureButton accessibilityLabel="Customize your event" onPress={onCustomize} variant="text" style={composer.customize} leadingIcon={<SlidersHorizontal size={16} color={colors.primary}/>}>
      <Text style={composer.link}>Customize</Text>
    </VellureButton> : null}
    <VellureTextInput value={prompt} onChangeText={setPrompt} accessibilityLabel="Message to planner" multiline
      maxLength={1000} textAlignVertical="top" placeholder={isReply ? "Type your answer here…" : "e.g. A wedding in " + currentCity + " for 150 guests"}
      placeholderTextColor={colors.textSecondary} style={[composer.input, isReply && composer.reply]}/>
    <VellureButton accessibilityLabel="Send to planner" variant="solid" disabled={disabled} onPress={() => onSubmit({ prompt: prompt.trim() })}
      style={composer.send} trailingIcon={<ArrowRight size={16} color={colors.textInverse}/>}>
      <Text style={composer.sendText}>{busy ? "Planning..." : "Send to planner"}</Text>
    </VellureButton>
  </View>;
}
const composer = StyleSheet.create({
  wrap:{gap:11},customize:{alignSelf:"flex-end",flexDirection:"row",gap:7,paddingHorizontal:8},
  link:{color:colors.primary,fontFamily:typography.medium,fontSize:13},
  input:{minHeight:184,padding:15,backgroundColor:colors.surfaceCard,borderWidth:1,borderColor:colors.borderLight,borderRadius:14,fontFamily:typography.sans,fontSize:16,lineHeight:23,color:colors.textPrimary},
  reply:{minHeight:105}, send:{minHeight:47,flexDirection:"row",gap:8},sendText:{fontFamily:typography.medium,fontSize:14,color:colors.textInverse},
});
