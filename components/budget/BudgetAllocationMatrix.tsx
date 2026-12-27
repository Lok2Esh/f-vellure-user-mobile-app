import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Svg, { Circle, G, Line, Text as SvgText } from 'react-native-svg';
import { CalendarDays, Camera, ChevronDown, Flower2, IndianRupee, Mail, MapPin, Music, ShieldCheck, Utensils } from 'lucide-react-native';
import { atelierColors as a, typography } from '../../constants/theme';
import { VellureButton } from '../ui/VellureControls';

export interface BudgetCategoryItem {
  id: string; name: string; amount: number; color: string; service?: string;
  percentage?: number; lowEstimate?: number; highEstimate?: number; basis?: string;
}
export interface BudgetAllocationMatrixProps {
  totalBudget: number; guestCount: number; categories: BudgetCategoryItem[]; reasoning?: string;
  aiGenerated?: boolean; provider?: 'ollama' | 'local-planner'; model?: string;
}
const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2, minimumFractionDigits: 0 });
const CX=180, CY=150;
const point = (angle: number, radius: number) => ({ x: CX + Math.cos(angle)*radius, y: CY + Math.sin(angle)*radius });
const OTHER = '__other__';
const shortName = (name: string) => {
  const compact = name.replace(/Decor & Lighting/i,'Décor').replace(/Sound & Lighting/i,'Sound').replace(/Attire & Makeup/i,'Attire').replace(/Live Music/i,'Music').replace(/Guest Transport/i,'Transport');
  return compact.length > 11 ? compact.slice(0,10).trimEnd() + '…' : compact;
};
const iconFor = (service?: string) => {
  switch(service){
    case 'venue': return MapPin;
    case 'catering': case 'cake': return Utensils;
    case 'decor': return Flower2;
    case 'photography': case 'videography': return Camera;
    case 'live_music': case 'music': case 'entertainment': case 'sound_lighting': return Music;
    case 'invitations': return Mail;
    case 'buffer': case 'security': return ShieldCheck;
    case 'planning': return CalendarDays;
    default:return IndianRupee;
  }
};

export function BudgetAllocationMatrix({totalBudget, guestCount, categories, reasoning}: BudgetAllocationMatrixProps) {
  const [expanded,setExpanded] = useState<string | null>(null);
  const {fontScale} = useWindowDimensions();
  useEffect(()=>{setExpanded(null)},[categories]);
  const clean=categories.filter(x=>Number.isFinite(x.amount)&&x.amount>0);
  const sum=clean.reduce((acc,x)=>acc+x.amount,0);
  if(!clean.length || !Number.isFinite(sum)) return null;
  const exact=clean.map((x,i)=>({i,percent:Math.floor(x.amount/sum*100), remainder:x.amount/sum*100%1}));
  const extra=100-exact.reduce((n,x)=>n+x.percent,0);
  [...exact].sort((x,y)=>y.remainder-x.remainder||x.i-y.i).slice(0,extra).forEach(x=>{x.percent+=1});
  const data=clean.map((x,i)=>({...x,percent:exact[i].percent,key:x.id+'-'+i})).sort((x,y)=>y.amount-x.amount);
  const chartRows = data.length > 8 ? [...data.slice(0,7), {
    ...data[7],name:'Other services',key:OTHER,amount:data.slice(7).reduce((n,x)=>n+x.amount,0),
    percent:data.slice(7).reduce((n,x)=>n+x.percent,0)
  }] : data;
  const maxAmount=Math.max(...chartRows.map(x=>x.amount),1);
  const selected=data.find(x=>x.key===expanded);
  const difference=Math.round((totalBudget-sum)*100)/100;
  const percentLabel=(pct:number)=>pct ? pct+'%' : '<1%';
  const toggle=(key:string)=>setExpanded(current=>current===key?null:key);
  return <View style={styles.wrapper}>
    <View style={styles.panel}>
      <View style={styles.panelHead}>
        <View style={styles.headingGroup}>
          <Text accessibilityRole="header" style={styles.title}>Budget map</Text>
          <Text style={styles.note}>Explore where your planned budget goes.</Text>
        </View>
        <View style={styles.totalPill}><Text style={styles.pillText}>{rupees.format(totalBudget)}</Text></View>
      </View>
      <View accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" testID="budget-radial-wheel" style={styles.wheel}>
        <Svg width="100%" height="100%" viewBox="0 0 360 300">
          {[53,76,99].map(r=><Circle key={r} cx={CX} cy={CY} r={r} fill="none" stroke={a.line} strokeWidth={1} strokeDasharray="2 5"/>)}
          {chartRows.map((row,i)=>{
            const angle=i/chartRows.length*Math.PI*2-Math.PI/2;
            const left=Math.cos(angle)<-.1, center=Math.abs(Math.cos(angle))<.1;
            const label=point(angle,118), x=center?CX:left?39:321;
            const y=label.y-4;
            const active=Math.max(1,Math.round(row.amount/maxAmount*9));
            const color=i===0?a.accent:a.muted;
            return <G key={row.key} onPress={()=>toggle(row.key)}>
              {Array.from({length:9},(_,j)=>{const p1=point(angle,49+j*5.8),p2=point(angle,52.4+j*5.8);return <Line key={j} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke={j<active?color:a.line} strokeWidth={expanded===row.key?11:8} strokeLinecap="butt"/>})}
              {fontScale<1.5 && <>
                <SvgText x={x} y={y} fill={a.ink} fontFamily={typography.medium} fontSize={12} textAnchor="middle">{shortName(row.name)}</SvgText>
                <SvgText x={x} y={y+14} fill={a.accent} fontFamily={typography.medium} fontSize={14} textAnchor="middle">{percentLabel(row.percent)}</SvgText>
              </>}
            </G>
          })}
          <Circle cx={CX} cy={CY} r={43} fill={a.surface} stroke={a.line} strokeWidth={1}/>
          <SvgText x={CX} y={CY-12} fill={a.muted} fontSize={8} textAnchor="middle" fontFamily={typography.medium}>PLANNED TOTAL</SvgText>
          <SvgText x={CX} y={CY+5} fill={a.accent} fontSize={rupees.format(sum).length>10?10:13} textAnchor="middle" fontFamily={typography.medium}>{rupees.format(sum)}</SvgText>
          <SvgText x={CX} y={CY+18} fill={a.muted} fontSize={8} textAnchor="middle">100% allocated</SvgText>
        </Svg>
      </View>
      <View style={styles.insight}><IndianRupee size={16} color={a.accent}/><Text style={styles.insightText}>{data[0].name} has the largest planned share at {percentLabel(data[0].percent)}.</Text></View>
      {chartRows.some(x=>x.key===OTHER) ? <Text style={styles.note}>The smallest allocations are grouped as Other services on the map. Every category is listed below.</Text>:null}
      {expanded===OTHER ? <Text style={styles.note}>Other services: {data.slice(7).map(x=>x.name).join(', ')}</Text>:null}
      {selected ? <Text style={styles.selected}>{selected.name} · {rupees.format(selected.amount)} · {percentLabel(selected.percent)}</Text>:null}
      {difference!==0 ? <Text style={styles.note}>{rupees.format(Math.abs(difference))}{difference>0?' under budget':' over budget'}</Text>:null}
      {!!guestCount && <Text style={styles.note}>{rupees.format(sum/guestCount)} per guest · Estimates, not vendor quotes.</Text>}
    </View>
    <View style={styles.listHeader}>
      <Text accessibilityRole="header" style={styles.title}>Category breakdown</Text><Text style={styles.note}>Tap for details</Text>
    </View>
    {data.map((row,i)=><View style={[styles.category,expanded===row.key&&styles.categoryOpen]} key={row.key}>
      <VellureButton accessibilityLabel={row.name+', '+rupees.format(row.amount)+', '+percentLabel(row.percent)} accessibilityState={{expanded:expanded===row.key}}
        onPress={()=>toggle(row.key)} style={styles.row}>
        <View style={[styles.iconBox,{backgroundColor:i===0?a.hero:a.background}]}>{React.createElement(iconFor(row.service),{size:15,color:a.accent})}</View>
        <View style={styles.rowText}><Text style={styles.name}>{row.name}</Text><Text numberOfLines={1} style={styles.note}>{row.basis || 'Estimated service allocation'}</Text></View>
        <View style={styles.price}><Text style={styles.amount}>{rupees.format(row.amount)}</Text><Text style={styles.note}>{percentLabel(row.percent)} of total</Text></View>
        <ChevronDown size={15} color={a.muted} style={{transform:[{rotate:expanded===row.key?'180deg':'0deg'}]}}/>
      </VellureButton>
      {expanded===row.key && <View style={styles.detail}>
        <Text style={styles.eyebrow}>Indicative service scope</Text>
        <Text style={styles.detailText}>{row.basis || 'Specific inclusions and availability need a vendor quote.'}</Text>
        {Number.isFinite(row.lowEstimate) && Number.isFinite(row.highEstimate) && <Text style={styles.note}>Indicative market range: {rupees.format(row.lowEstimate!)} – {rupees.format(row.highEstimate!)}</Text>}
        <View style={styles.progress}><View style={[styles.bar,{width:(row.amount/sum*100)+'%' as `${number}%`}]} /></View>
        <Text style={styles.note}>Final inclusions and prices depend on confirmed vendor quotes.</Text>
      </View>}
    </View>)}
    {reasoning ? <Text style={styles.note}>{reasoning}</Text>:null}
  </View>;
}
const styles=StyleSheet.create({
  wrapper:{marginHorizontal:16,marginBottom:16,gap:8},
  panel:{borderRadius:17,borderColor:a.line,borderWidth:1,backgroundColor:a.background,padding:13,gap:7},
  panelHead:{flexDirection:'row',alignItems:'flex-start',justifyContent:'space-between',gap:8},
  headingGroup:{flex:1,minWidth:0,gap:3},
  title:{fontFamily:typography.medium,fontSize:17,lineHeight:23,color:a.ink},
  note:{fontFamily:typography.sans,fontSize:11,lineHeight:16,color:a.muted},
  totalPill:{backgroundColor:a.hero,paddingHorizontal:9,paddingVertical:6,borderRadius:9},
  pillText:{fontFamily:typography.medium,fontSize:12,color:a.accent,fontVariant:['tabular-nums']},
  wheel:{width:'100%',maxWidth:420,aspectRatio:360/300,alignSelf:'center'},
  insight:{flexDirection:'row',alignItems:'center',gap:7,borderRadius:9,backgroundColor:a.hero,padding:10},
  insightText:{flex:1,fontFamily:typography.medium,fontSize:12,lineHeight:17,color:a.accent},
  selected:{fontFamily:typography.medium,fontSize:12,color:a.accent},
  listHeader:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:6,marginTop:13,marginBottom:3},
  category:{borderRadius:12,borderColor:a.line,borderWidth:1,borderLeftWidth:3,borderLeftColor:a.accent,backgroundColor:a.surface,overflow:'hidden'},
  categoryOpen:{borderColor:a.accent},
  row:{minHeight:58,padding:9,flexDirection:'row',alignItems:'center',gap:7},
  iconBox:{width:30,height:30,borderRadius:15,alignItems:'center',justifyContent:'center'},
  rowText:{flex:1,minWidth:0,gap:2},
  name:{fontFamily:typography.medium,fontSize:13,lineHeight:18,color:a.ink},
  price:{alignItems:'flex-end',gap:2,maxWidth:'41%'},
  amount:{fontFamily:typography.medium,fontSize:13,lineHeight:18,color:a.accent,fontVariant:['tabular-nums']},
  detail:{borderTopWidth:1,borderColor:a.line,padding:12,gap:7},
  eyebrow:{fontFamily:typography.medium,fontSize:11,color:a.accent,textTransform:'uppercase',letterSpacing:0.5},
  detailText:{fontFamily:typography.sans,fontSize:13,lineHeight:19,color:a.ink},
  progress:{height:4,borderRadius:2,backgroundColor:a.line,overflow:'hidden'},
  bar:{height:4,backgroundColor:a.accent,borderRadius:2}
});
