import React from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Svg, { Circle, Path, Text as SvgText } from 'react-native-svg';
import { colors, designColors, typography } from '../../constants/theme';

export interface BudgetCategoryItem {
  id: string; name: string; amount: number; color: string; service?: string;
  percentage?: number; lowEstimate?: number; highEstimate?: number; basis?: string;
}
export interface BudgetAllocationMatrixProps {
  totalBudget: number; guestCount: number; categories: BudgetCategoryItem[]; reasoning?: string;
  aiGenerated?: boolean; provider?: 'ollama' | 'local-planner'; model?: string;
}
const rupees = new Intl.NumberFormat('en-IN', { style:'currency', currency:'INR', maximumFractionDigits:2, minimumFractionDigits:0 });
const palette = [designColors['chart-venue'], designColors['chart-catering'], designColors['chart-decor'], colors.blush, colors.goldLight, colors.surfaceMuted];
const TAU = 2 * Math.PI;
const CX = 160, CY = 119, RADIUS = 99;
const point = (angle: number, radius: number) => [CX + Math.cos(angle) * radius, CY + Math.sin(angle) * radius] as const;
function wedge(start: number, end: number): string {
  const [x,y] = point(start,RADIUS);
  if (end-start >= TAU-1e-8) {
    const [mx,my] = point(start+Math.PI,RADIUS);
    return "M"+x+","+y+" A99,99 0 1 1 "+mx+","+my+" A99,99 0 1 1 "+x+","+y+" Z";
  }
  const [ex,ey]=point(end,RADIUS);
  return "M160,119 L"+x+","+y+" A99,99 0 "+(end-start>Math.PI?1:0)+" 1 "+ex+","+ey+" Z";
}
export function BudgetAllocationMatrix({totalBudget, guestCount, categories, reasoning}: BudgetAllocationMatrixProps) {
  const { fontScale } = useWindowDimensions();
  const clean=categories.filter(x=>Number.isFinite(x.amount)&&x.amount>0);
  const sum=clean.reduce((acc,x)=>acc+x.amount,0);
  if (!clean.length || !Number.isFinite(sum)) return null;
  const exact=clean.map((x,i)=>({i,percent:Math.floor(x.amount/sum*100), remainder:x.amount/sum*100%1}));
  const extra=100-exact.reduce((n,x)=>n+x.percent,0);
  [...exact].sort((a,b)=>b.remainder-a.remainder||a.i-b.i).slice(0,extra).forEach(x=>{x.percent+=1});
  let start=-Math.PI/2;
  const data=clean.map((x,i)=>{
    const span=x.amount/sum*TAU, end=start+span;
    const path=wedge(start,end);
    const [px,py]=point(start+span/2,RADIUS-1);
    start=end;
    return {...x,path,x:px,y:py,pct:exact[i].percent ? exact[i].percent+'%' : '<1%',left:px<CX,fill:/venue|hall|palace/i.test(x.name) ? palette[0] : /cater|food|cake/i.test(x.name) ? palette[1] : /decor|floral/i.test(x.name) ? palette[2] : /photo|video/i.test(x.name) ? palette[3] : palette[4+(i%2)]};
  });
  // Keep every percentage visible; use side callouts so narrow slices need no minimum width.
  const callouts = [true,false].flatMap(left => {
    const rows = data.filter(row=>row.left===left).sort((a,b)=>a.y-b.y);
    const lower=16, upper=222, spacing=Math.min(18,(upper-lower)/Math.max(rows.length-1,1));
    let previous=lower-spacing;
    return rows.map((row,i)=>{
      const y=Math.min(upper-spacing*(rows.length-i-1),Math.max(previous+spacing,row.y));
      previous=y;
      return {...row,labelY:y};
    });
  });
  const difference = Math.round((totalBudget-sum)*100)/100;
  return <View style={styles.panel}>
    <Text style={styles.kicker}>PLANNING ESTIMATE</Text>
    <Text accessibilityRole="header" style={styles.title}>Budget at a glance</Text>
    <Text style={styles.note}>See where your money could go. Percentages are shares of the estimated total, not vendor quotes.</Text>
    <View accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.wheel} testID="budget-radial-wheel">
      <Svg width="100%" height="100%" viewBox="0 0 320 238">
        {data.map((row,i)=><Path key={row.id+'-w-'+i} d={row.path} fill={row.fill} stroke={colors.cream} strokeWidth={1.5}/>)}
        {fontScale < 1.5 && callouts.map((row,i)=><React.Fragment key={row.id+'-l-'+i}>
          <Path d={'M'+row.x+','+row.y+' L'+(row.left?52:268)+','+row.labelY+' H'+(row.left?43:277)} stroke={colors.textSecondary} strokeWidth={0.8} fill={designColors.clear}/>
          <Circle cx={row.x} cy={row.y} r={2} fill={colors.textSecondary}/>
          <SvgText x={row.left?39:281} y={row.labelY+4} fill={colors.textPrimary} fontFamily={typography.medium} fontSize={12} textAnchor={row.left?'end':'start'}>{row.pct}</SvgText>
        </React.Fragment>)}
        <Circle cx={CX} cy={CY} r={17} fill={colors.cream}/>
        <Path d="M160 129v-21m0 9q-10 0-10-9 9 0 10 9m0 6q9 0 10-9-9 1-10 9" stroke={colors.primary} strokeWidth={1.3} fill={designColors.clear}/>
      </Svg>
    </View>
    {data.map((row,i)=><View key={row.id+'-r-'+i} style={styles.line}>
      <View style={[styles.dot,{backgroundColor:row.fill}]}/>
      <Text style={styles.name}>{row.name}</Text>
      <Text style={styles.share}>{row.pct}</Text>
      <Text style={styles.amount}>{rupees.format(row.amount)}</Text>
    </View>)}
    <View style={styles.summary}><Text style={styles.amount}>{rupees.format(sum)} estimated total</Text>
      {difference !== 0 ? <Text style={styles.note}>{rupees.format(Math.abs(difference))}{difference>0?' under budget':' over budget'}</Text> : null}
      {guestCount>0 ? <Text style={styles.note}>{rupees.format(sum/guestCount)} per guest</Text> : null}
    </View>
    {reasoning?<Text style={styles.note}>{reasoning}</Text>:null}
  </View>;
}
const styles=StyleSheet.create({
 panel:{marginHorizontal:20,marginBottom:16,gap:7,borderRadius:15,borderColor:colors.borderLight,borderWidth:1,backgroundColor:colors.surfaceCard,padding:15},
 kicker:{fontFamily:typography.medium,fontSize:10,letterSpacing:1.05,color:colors.primary},
 title:{fontFamily:typography.serif,fontSize:24,lineHeight:30,color:colors.primary},
 note:{fontFamily:typography.sans,fontSize:12,lineHeight:17,color:colors.textSecondary},
 wheel:{width:'100%',maxWidth:330,aspectRatio:320/238,alignSelf:'center'},
 line:{flexDirection:'row',gap:8,alignItems:'center',minHeight:37,paddingVertical:5,borderBottomWidth:1,borderColor:colors.borderLight},
 dot:{width:11,height:11,borderRadius:6},name:{flex:1,minWidth:0,fontFamily:typography.medium,fontSize:14,color:colors.textPrimary},
 share:{fontFamily:typography.medium,fontSize:13,color:colors.textSecondary,fontVariant:['tabular-nums']},
 amount:{fontFamily:typography.medium,fontSize:14,color:colors.primary,fontVariant:['tabular-nums']},
 summary:{gap:3,padding:10,marginTop:4,borderRadius:9,backgroundColor:colors.blushLight},
});

