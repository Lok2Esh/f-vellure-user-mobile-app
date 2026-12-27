import React from 'react';
import {StyleSheet,Text,View} from 'react-native';
import {atelierColors as a,typography} from '../../constants/theme';
import type {CelebrationOption} from '../../services/catalogue';
import {VellureCelebrationPill} from './VellureCelebrationPill';
import {groupCelebrations} from '../../services/celebrationTraditions';

/** Shared hierarchy and same primary heading for every group, including Religious & Spiritual. */
export function VellureCelebrationGroups({items,onSelect,selected=[]}:{items:CelebrationOption[];onSelect:(item:CelebrationOption)=>void;selected?:string[]}){
 const renderPills=(options:CelebrationOption[])=><View style={st.pills}>{options.map(item=><VellureCelebrationPill key={item.id} item={item} selected={selected.some(name=>name.toLowerCase()===item.name.toLowerCase())} onPress={()=>onSelect(item)}/>)}</View>;
 return <View style={st.groups}>{groupCelebrations(items).map(group=><View key={group.title} style={st.group}>
   <Text accessibilityRole="header" style={st.heading}>{group.title}</Text>
   {group.items.length?renderPills(group.items):null}
   {group.children.length?<View style={st.children}>{group.children.map(child=><View key={child.title} style={st.subgroup}><Text accessibilityRole="header" style={st.subheading}>{child.title}</Text>{renderPills(child.items)}</View>)}</View>:null}
 </View>)}</View>;
}
const st=StyleSheet.create({groups:{gap:17},group:{gap:8},heading:{fontFamily:typography.medium,fontSize:11,lineHeight:16,textTransform:'uppercase',letterSpacing:1,color:a.accent},children:{borderLeftWidth:1,borderLeftColor:a.line,paddingLeft:10,gap:12},subgroup:{gap:7},subheading:{fontFamily:typography.medium,fontSize:12,lineHeight:17,color:a.muted},pills:{flexDirection:'row',flexWrap:'wrap',gap:7,alignItems:'center'}});
