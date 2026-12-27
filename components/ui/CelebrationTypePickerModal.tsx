import React, {useMemo, useState} from 'react';
import {KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import {Sparkles,X} from 'lucide-react-native';
import {atelierColors as a, typography} from '../../constants/theme';
import {legacyColorValues} from '../../design-system/colors.generated';
import {VellureButton} from './VellureControls';
import {VellureSearchInput} from './VellureInputField';
import {useCatalogue, type CelebrationOption} from '../../services/catalogue';
import {CatalogueState} from './CatalogueState';
import {VellureCelebrationPill} from './VellureCelebrationPill';
import {VellureCelebrationGroups} from './VellureCelebrationGroups';
import {CelebrationTraditionFilter} from './CelebrationTraditionFilter';
import {filterCelebrations,useCelebrationTradition} from '../../services/celebrationTraditions';

export interface CelebrationTypePickerModalProps {
 visible:boolean; onClose:()=>void; onSelect:(celebrationType:string,categoryId:string)=>void; selectedType?:string;
}
/** One catalogue-backed, searchable, icon-pill picker for every celebration field. */
export function CelebrationTypePickerModal({visible,onClose,onSelect,selectedType=''}:CelebrationTypePickerModalProps) {
 const [searchQuery,setSearchQuery]=useState('');
 const {items,loading,error,retry}=useCatalogue('celebrations',visible);
 const query=searchQuery.trim().toLocaleLowerCase();
 const tradition=useCelebrationTradition();
 const filtered=useMemo(()=>{const relevant=filterCelebrations(items,tradition);return query?relevant.filter(item=>[item.name,item.group].some(value=>value.toLocaleLowerCase().includes(query))):relevant;},[items,query,tradition]);
 const close=()=>{setSearchQuery('');onClose();};
 const choose=(item:CelebrationOption)=>{onSelect(item.name,item.id);close();};
 const renderPills=(options:CelebrationOption[])=><View style={st.pills}>{options.map(item=><VellureCelebrationPill key={item.id} item={item} selected={item.name.toLowerCase()===selectedType.toLowerCase()} onPress={()=>choose(item)}/>)}</View>;
 return <Modal visible={visible} transparent animationType="slide" onRequestClose={close}>
  <KeyboardAvoidingView behavior={Platform.OS==='ios'?'padding':undefined} style={st.overlay}>
   <Pressable style={StyleSheet.absoluteFillObject} onPress={close} accessibilityLabel="Dismiss celebration picker"/>
   <View style={st.sheet}>
    <View style={st.handle}/>
    <View style={st.header}>
     <View style={st.badge}><Sparkles size={18} color={a.accent} strokeWidth={1.65}/></View>
     <View style={st.headerCopy}><Text style={st.title}>Select Celebration Type</Text><Text style={st.subtitle}>Choose or search for your event type</Text></View>
     <VellureButton style={st.close} onPress={close} accessibilityLabel="Close celebration type picker"><X size={19} color={a.accent}/></VellureButton>
    </View>
    <View style={st.search}><VellureSearchInput value={searchQuery} onChangeText={setSearchQuery} onClear={()=>setSearchQuery('')} placeholder="Search celebration type..."/></View>
    <View style={st.tradition}><CelebrationTraditionFilter items={items} compact/></View>
    <ScrollView style={st.list} contentContainerStyle={st.listContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
     {loading||error||!items.length?<CatalogueState loading={loading} error={error} retry={retry} empty="No supported celebrations available."/>:
      query?<View style={st.group}><Text style={st.sectionTitle}>Matching celebrations ({filtered.length})</Text>{filtered.length?renderPills(filtered):<View style={st.empty}><Text style={st.emptyTitle}>No record found</Text><Text style={st.subtitle}>Try another search or choose a supported celebration.</Text></View>}</View>:
      !filtered.length?<View style={st.empty}><Text style={st.emptyTitle}>No matching celebrations</Text><Text style={st.subtitle}>Choose All traditions to see every option.</Text></View>:<VellureCelebrationGroups items={filtered} onSelect={choose} selected={[selectedType]}/>}
    </ScrollView>
   </View>
  </KeyboardAvoidingView>
 </Modal>;
}
const st=StyleSheet.create({
 overlay:{flex:1,justifyContent:'flex-end',backgroundColor:legacyColorValues['palette-legacy-a8f7ed0781']},
 sheet:{backgroundColor:a.surface,borderTopLeftRadius:26,borderTopRightRadius:26,borderTopWidth:1,borderColor:a.line,height:'85%',paddingBottom:Platform.OS==='ios'?30:18},
 handle:{width:38,height:4,borderRadius:4,alignSelf:'center',backgroundColor:a.line,marginTop:10,marginBottom:6},
 header:{flexDirection:'row',alignItems:'center',gap:10,paddingHorizontal:18,paddingVertical:10,borderBottomWidth:1,borderBottomColor:a.line},
 badge:{width:38,height:38,borderRadius:12,backgroundColor:a.hero,borderWidth:1,borderColor:a.line,alignItems:'center',justifyContent:'center'},
 headerCopy:{flex:1,minWidth:0,gap:3},title:{fontFamily:typography.medium,fontSize:16,color:a.ink},subtitle:{fontFamily:typography.sans,fontSize:12,lineHeight:17,color:a.muted},
 close:{width:38,height:38,borderRadius:12,backgroundColor:a.hero,alignItems:'center',justifyContent:'center'},
 tradition:{paddingHorizontal:18,paddingVertical:5},search:{paddingHorizontal:18,paddingTop:12,paddingBottom:6},list:{flex:1,paddingHorizontal:18},listContent:{paddingTop:8,paddingBottom:24,gap:16},
 group:{gap:8},sectionTitle:{fontFamily:typography.medium,fontSize:11,lineHeight:16,textTransform:'uppercase',letterSpacing:1,color:a.accent},
 pills:{flexDirection:'row',flexWrap:'wrap',gap:7,alignItems:'center'},empty:{alignItems:'center',paddingVertical:20,gap:5},emptyTitle:{fontFamily:typography.medium,fontSize:14,color:a.ink},
});
