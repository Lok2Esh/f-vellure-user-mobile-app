import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CalendarDays, MapPin, Users, SlidersHorizontal } from 'lucide-react-native';
import { atelierColors as a, typography } from '../../constants/theme';
import { VellureButton } from '../ui/VellureControls';
import type { ParsedEventPlan } from '../../services/aiParser';

export interface AiInterpretationCardProps { plan: ParsedEventPlan; onEditPress: () => void; }
const money=new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0});
const number=new Intl.NumberFormat('en-IN');
const date=new Intl.DateTimeFormat('en-IN',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
export function AiInterpretationCard({plan,onEditPress}:AiInterpretationCardProps){
  const eventDate=plan.eventDate?Date.parse(plan.eventDate):NaN;
  return <View style={styles.card}>
    <View style={styles.top}>
      <View style={styles.heading}>
        <Text style={styles.kicker}>Planning results</Text>
        <Text accessibilityRole="header" style={styles.title}>{plan.eventType}</Text>
      </View>
      <VellureButton accessibilityLabel="Change event details" onPress={onEditPress} style={styles.edit}><Text style={styles.editLabel}>Edit details</Text></VellureButton>
    </View>
    <View style={styles.facts}>
      <View style={styles.fact}><MapPin size={13} color={a.muted}/><Text style={styles.value}>{plan.city}</Text></View>
      <View style={styles.fact}><Users size={13} color={a.muted}/><Text style={styles.value}>{number.format(plan.guestCount)} guests</Text></View>
      <View style={styles.fact}><CalendarDays size={13} color={a.muted}/><Text style={styles.value}>{Number.isFinite(eventDate)?date.format(eventDate):'Date not set'}</Text></View>
    </View>
    {!!plan.requiredServices.length&&<View style={styles.services}>
      <View style={styles.top}><Text style={styles.serviceHeading}>Services in this plan</Text><VellureButton accessibilityLabel="Review and edit selected services" onPress={onEditPress} style={styles.serviceEdit}><SlidersHorizontal size={14} color={a.accent}/><Text style={styles.editLabel}>Edit services</Text></VellureButton></View>
      <View style={styles.facts}>{plan.requiredServices.map(name=><View key={name} style={styles.fact}><Text style={styles.value}>{name}</Text></View>)}</View>
      <Text style={styles.serviceHint}>Keep, add or remove services before saving or contacting vendors.</Text>
    </View>}
  </View>;
}
const styles=StyleSheet.create({
  card:{marginHorizontal:16,marginBottom:11,borderRadius:17,padding:13,gap:9,backgroundColor:a.surface,borderColor:a.line,borderWidth:1},
  top:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:8},
  heading:{flex:1,minWidth:0,gap:4},
  kicker:{fontFamily:typography.medium,fontSize:10,color:a.accent,letterSpacing:1,textTransform:'uppercase'},
  title:{color:a.ink,fontFamily:typography.medium,fontSize:23,lineHeight:28},
  facts:{flexDirection:'row',flexWrap:'wrap',gap:6},
  fact:{flexDirection:'row',alignItems:'center',gap:5,paddingHorizontal:8,paddingVertical:6,borderRadius:7,borderWidth:1,borderColor:a.line,backgroundColor:a.background},
  value:{color:a.muted,fontFamily:typography.sans,fontSize:12,lineHeight:16},
  services:{borderTopWidth:1,borderColor:a.line,paddingTop:8,gap:6},serviceHeading:{fontFamily:typography.medium,fontSize:13,color:a.ink},serviceEdit:{minHeight:38,flexDirection:'row',gap:5,alignItems:'center',paddingHorizontal:6},serviceHint:{fontFamily:typography.sans,fontSize:11,lineHeight:15,color:a.muted},
  edit:{minHeight:44,paddingHorizontal:8,justifyContent:'center'},
  editLabel:{color:a.accent,fontFamily:typography.medium,fontSize:12}
});
