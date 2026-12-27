import React,{useState} from 'react';
import { View, Text, ScrollView, StyleSheet, useWindowDimensions } from 'react-native';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react-native';
import { atelierColors as a, typography } from '../constants/theme';
import { useCatalogue } from '../services/catalogue';
import { CatalogueState } from '../components/ui/CatalogueState';
import { VellureButton } from '../components/ui/VellureControls';
import { ThemeComposition, THEME_COMPOSITIONS, ThemeImageComposition } from '../components/ui/ThemeImageComposition';
import { VellureThemeGallery } from '../components/ui/VellureThemeField';
import { Redirect } from 'expo-router';
export default function ThemeGalleryPreview(){
 const catalogue=useCatalogue('styles',true);
 const {width}=useWindowDimensions();
 const [index,setIndex]=useState(0);
 const [variant,setVariant]=useState<ThemeComposition|null>(null);
 const [value,setValue]=useState('');
 const style=catalogue.items[index];
 if(!__DEV__)return <Redirect href="/"/>;
 return <ScrollView style={st.page} contentContainerStyle={st.content}>
  <View style={st.header}><Text style={st.kicker}>VELLURE · ATELIER DESIGN STUDIO</Text><Text style={st.title}>An event, five perspectives.</Text>
  <Text style={st.description}>Compare the same backend-supplied theme across five photo compositions. Open any direction to try the looping style experience. This is a design review, not a selection applied to the customer app.</Text></View>
  {catalogue.loading||catalogue.error||!style?<CatalogueState loading={catalogue.loading} error={catalogue.error} empty="No styles available" retry={catalogue.retry}/>:<>
    <View style={st.controls}>
      <VellureButton style={st.circle} accessibilityLabel="Previous comparison theme" onPress={()=>setIndex(i=>(i-1+catalogue.items.length)%catalogue.items.length)}><ChevronLeft size={18} color={a.accent}/></VellureButton>
      <View style={{flex:1,minWidth:0,alignItems:'center'}}><Text style={st.kicker}>COMPARE ONE THEME / {index+1} OF {catalogue.items.length}</Text><Text style={st.theme}>{style.name}</Text></View>
      <VellureButton style={st.circle} accessibilityLabel="Next comparison theme" onPress={()=>setIndex(i=>(i+1)%catalogue.items.length)}><ChevronRight size={18} color={a.accent}/></VellureButton>
    </View>
    <View style={st.grid}>{THEME_COMPOSITIONS.map(item=><View key={item.id} style={[st.card,{width:width>=1220?'31.9%':width>=760?'48.8%':'100%'}]}>
       <ThemeImageComposition key={style.id} images={style.images} variant={item.id} height={350}/>
       <Text style={st.cardTitle}>{item.title}</Text><Text style={st.cardDescription}>{item.description}</Text>
       <VellureButton style={st.open} onPress={()=>{setValue(style.name);setVariant(item.id);}} accessibilityLabel={'Open '+item.title+' gallery'}><Text style={st.openText}>Open interactive preview</Text><ArrowRight size={15} color={a.accent}/></VellureButton>
    </View>)}</View>
    <Text style={st.disclaimer}>Inspiration only · Selected style is applied only within the demo. Five layouts share one component and one catalogue.</Text>
    {variant&&<VellureThemeGallery visible={true} onClose={()=>setVariant(null)} value={value} onChange={setValue} variant={variant}/>}
  </>}
 </ScrollView>;
}
const st=StyleSheet.create({
 page:{flex:1,backgroundColor:a.background},content:{maxWidth:1320,width:'100%',alignSelf:'center',padding:18,gap:18,paddingBottom:50},header:{paddingVertical:14,maxWidth:850,gap:7},kicker:{fontFamily:typography.medium,fontSize:10,letterSpacing:1.5,color:a.accent},title:{fontFamily:typography.serif,fontSize:34,lineHeight:40,color:a.ink},description:{fontFamily:typography.sans,fontSize:14,lineHeight:21,color:a.muted},controls:{padding:12,borderRadius:15,borderColor:a.line,borderWidth:1,backgroundColor:a.surface,flexDirection:'row',gap:8,alignItems:'center'},circle:{height:42,width:42,borderRadius:21,borderWidth:1,borderColor:a.line,alignItems:'center',justifyContent:'center'},theme:{fontFamily:typography.serif,fontSize:20,color:a.ink,textAlign:'center'},grid:{flexDirection:'row',flexWrap:'wrap',gap:14},card:{borderWidth:1,borderColor:a.line,borderRadius:17,backgroundColor:a.surface,padding:11,gap:9},cardTitle:{fontFamily:typography.serif,fontSize:20,color:a.ink},cardDescription:{fontFamily:typography.sans,fontSize:12,lineHeight:17,minHeight:34,color:a.muted},open:{borderWidth:1,borderColor:a.line,borderRadius:10,minHeight:43,flexDirection:'row',justifyContent:'space-between',alignItems:'center',paddingHorizontal:12,backgroundColor:a.background},openText:{fontFamily:typography.medium,fontSize:12,color:a.accent},disclaimer:{fontFamily:typography.sans,fontSize:11,color:a.muted,textAlign:'center'}
});
