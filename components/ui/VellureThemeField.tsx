import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Modal, PanResponder, Platform, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { ArrowLeft, ArrowRight, Check, Sparkles, X } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { atelierColors as a, theme, typography } from '../../constants/theme';
import { useCatalogue, catalogueImage, StyleOption } from '../../services/catalogue';
import { VellureButton } from './VellureControls';
import { VellureInputField } from './VellureInputField';
import { CatalogueState } from './CatalogueState';
import { ThemeComposition, ThemeImageComposition } from './ThemeImageComposition';
import { ThemeImageLightbox } from './ThemeImageLightbox';

/** Backend styles, one full visual story at a time. Browse does not commit. */
export function VellureThemeField({ value, onChange, categoryId, label = 'Style or theme (optional)' }: {
  value: string; onChange: (value: string, styleId?:string) => void; categoryId?:string;label?: string;
}) {
  const [open,setOpen] = useState(false);
  return <>
    <VellureInputField label={label} value={value} placeholder={categoryId?"No preference · Explore styles":"Choose celebration first"} accessibilityLabel={label+': '+(value||'No preference')} isReadOnly onPress={categoryId?()=>setOpen(true):undefined} rightAction={<Sparkles size={16} color={a.accent}/>} />
    <VellureThemeGallery visible={open} value={value} onClose={()=>setOpen(false)} onChange={onChange} categoryId={categoryId} variant="contact" />
  </>;
}
export function VellureThemeGallery({visible:open,value,onChange,onClose,variant,categoryId}: {visible:boolean;value:string;onChange:(value:string,styleId?:string)=>void;onClose:()=>void;variant:ThemeComposition;categoryId?:string}) {
  const [index,setIndex] = useState(0);
  const [moving,setMoving] = useState(false);
  const [pageWidth,setPageWidth] = useState(0);
  const [photoIndex,setPhotoIndex] = useState<number|null>(null);
  const { items, loading, error, retry } = useCatalogue('styles', open, categoryId);
  const { width,height } = useWindowDimensions();
  const small = width < 600;
  const insets = useSafeAreaInsets();
  const offset = useRef(new Animated.Value(0)).current;
  const locked = useRef(false);
  const initialized = useRef(false);
  const slide = items[index];
  const currentWidth = pageWidth || (small ? width-32 : Math.min(460,width-36)-40);
  const pendingSnap = useRef(false);
  const prefetched = useRef(new Set<string>());
  useEffect(() => {
    if (!open) { setPhotoIndex(null); initialized.current=false; locked.current=false; offset.stopAnimation(); offset.setValue(0); setMoving(false); setIndex(0); return; }
    if (items.length && (!initialized.current || index >= items.length)) {
      const selected = items.findIndex(item => item.name === value);
      setIndex(Math.max(0,selected)); initialized.current=true;
    }
  }, [open, items, value, offset, index]);
  useEffect(() => { if (!open || !items.length) return; for (const item of items) for (const photo of item.images) { const uri = catalogueImage(photo.url); if (uri && !prefetched.current.has(uri)) { prefetched.current.add(uri); Image.prefetch(uri).catch(()=>prefetched.current.delete(uri)); } } },[open,items]);
  useLayoutEffect(()=>{ if(pendingSnap.current){pendingSnap.current=false;offset.setValue(0);locked.current=false;setMoving(false);} },[index,offset]);
  const animate = (toValue:number,duration:number,done?:()=>void) => {
    Animated.timing(offset,{toValue,duration,easing:Easing.out(Easing.cubic),useNativeDriver:Platform.OS!=='web'}).start(result=>{if(result.finished)done?.();});
  };
  const advance = (direction:number) => {
    if (locked.current || items.length < 2) { animate(0,130); return; }
    locked.current=true;setMoving(true);
    animate(-direction*currentWidth,280,()=>{
      pendingSnap.current=true;
      setIndex(i=>(i+direction+items.length)%items.length);
    });
  };
  const swipe = PanResponder.create({
    onMoveShouldSetPanResponder:(_e,g)=>!moving&&Math.abs(g.dx)>13&&Math.abs(g.dx)>Math.abs(g.dy)*1.4,
    onPanResponderMove:(_e,g)=>{if(!locked.current)offset.setValue(Math.max(-currentWidth,Math.min(currentWidth,g.dx)));},
    onPanResponderRelease:(_e,g)=>{if(Math.abs(g.dx)>43)advance(g.dx<0?1:-1);else animate(0,140);},
    onPanResponderTerminate:()=>animate(0,140),
  });
  const close = onClose;
  const select = (next:string, id?:string) => {onChange(next,id);close();};
  const renderSlide = (item:StyleOption, active:boolean, position:string) => (
    <View key={items.length>2?item.id:item.id+position} style={{width:currentWidth}} accessibilityElementsHidden={!active} importantForAccessibility={active?'auto':'no-hide-descendants'} aria-hidden={!active}>
      <View style={{position:'relative'}}>
        <ThemeImageComposition images={item.images} variant={variant} height={variant==="contact"?Math.max(420,Math.min(520,height*.58)):Math.max(210,Math.min(360,height*.43))} onImagePress={active&&!moving?setPhotoIndex:undefined}/>
        {variant!=="contact"&&<View style={styles.counter}><Text style={styles.counterText}>{String(items.indexOf(item)+1).padStart(2,'0')} / {String(items.length).padStart(2,'0')}</Text></View>}
      </View>
      <View style={styles.copy}>
        <Text style={styles.slideName}>{item.name}</Text>
        <Text style={styles.description}>{item.description}</Text>
        {item.details.length>0 && <><Text style={styles.eyebrow}>THE LOOK IN DETAILS</Text><View style={styles.detailList}>{item.details.map(detail=><View key={detail} style={styles.detail}><Check size={13} color={a.sage}/><Text style={styles.detailText}>{detail}</Text></View>)}</View></>}
        <Text style={styles.note}>Visual inspiration only. Final decor and price depend on vendor availability.</Text>
      </View>
    </View>
  );
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={()=>photoIndex!==null?setPhotoIndex(null):close()}>
      <View style={[styles.overlay,small&&styles.mobileOverlay]}>
        <View style={[styles.panel,small&&styles.mobilePanel,small&&{paddingTop:Math.max(16,insets.top),paddingBottom:Math.max(16,insets.bottom)}]}>
          <View style={{flex:1,minHeight:0}} aria-hidden={photoIndex!==null}>
          <View style={styles.header}>
            <View style={{flex:1,minWidth:0}}><Text style={styles.eyebrow}>VELLURE / STYLE ATELIER</Text><Text style={styles.title}>Explore your event style</Text><Text style={styles.sub}>Swipe to discover a look that feels like you.</Text></View>
            <VellureButton accessibilityLabel="Close style gallery" onPress={close} style={styles.icon}><X size={18} color={a.ink}/></VellureButton>
          </View>
          {loading||error||!slide ? <View style={styles.center}><CatalogueState loading={loading} error={error} empty="No styles are available for this celebration." retry={retry}/></View> :
            <>
              <ScrollView style={{flex:1,minHeight:0}} contentContainerStyle={{paddingBottom:12}} showsVerticalScrollIndicator={false}>
                <View style={{overflow:'hidden'}} onLayout={e=>{const w=e.nativeEvent.layout.width;if(w>0&&Math.abs(w-pageWidth)>0.5)setPageWidth(w);}}>
                  <Animated.View {...swipe.panHandlers} style={{width:currentWidth*3,flexDirection:'row',transform:[{translateX:Animated.add(offset,-currentWidth)}]}}>
                    {renderSlide(items[(index-1+items.length)%items.length],false,'previous')}
                    {renderSlide(slide,true,'current')}
                    {renderSlide(items[(index+1)%items.length],false,'next')}
                  </Animated.View>
                </View>
              </ScrollView>
              <View style={styles.navigation}>
                <VellureButton accessibilityLabel="Previous style" disabled={moving||items.length<2} style={styles.icon} onPress={()=>advance(-1)}><ArrowLeft size={19} color={a.accent}/></VellureButton>
                <View style={{alignItems:"center",gap:5}}><Text style={styles.counterText}>{String(index+1).padStart(2,"0")} / {String(items.length).padStart(2,"0")}</Text><View style={styles.dots}>{items.map((item,i)=><View key={item.id} style={[styles.dot,index===i&&styles.activeDot]}/>)}</View></View>
                <VellureButton accessibilityLabel="Next style" disabled={moving||items.length<2} style={styles.icon} onPress={()=>advance(1)}><ArrowRight size={19} color={a.accent}/></VellureButton>
              </View>
            </>}
          <View style={styles.footer}>
            <VellureButton accessibilityLabel="No preference" onPress={()=>select('')} style={styles.skip}><Text style={styles.skipText}>No preference</Text></VellureButton>
            <View style={styles.actions}>
              <VellureButton accessibilityLabel="Cancel style selection" onPress={close} style={styles.cancel}><Text style={styles.cancelText}>Cancel</Text></VellureButton>
              <VellureButton accessibilityLabel="Select this style" disabled={!slide||moving||loading||!!error} onPress={()=>slide&&select(slide.name,slide.id)} style={styles.confirm}><Text style={styles.confirmText}>Select this style</Text><ArrowRight size={16} color={a.onAccent}/></VellureButton>
            </View>
          </View>
          </View>
          {photoIndex!==null&&slide&&<ThemeImageLightbox key={slide.id} themeName={slide.name} images={slide.images} initialIndex={photoIndex} onClose={()=>setPhotoIndex(null)}/>}
        </View>
      </View>
    </Modal>
  );
}
const styles=StyleSheet.create({
 overlay:{flex:1,backgroundColor:theme.colors.background.modalOverlay,alignItems:'center',justifyContent:'center',padding:18},
 mobileOverlay:{padding:0},panel:{width:'100%',maxWidth:460,height:'96%',maxHeight:1000,borderRadius:24,backgroundColor:a.background,padding:20,overflow:'hidden'},
 mobilePanel:{height:'100%',maxHeight:undefined,borderRadius:0,padding:16},header:{flexDirection:'row',alignItems:'flex-start',gap:12,marginBottom:14},
 eyebrow:{fontFamily:typography.medium,fontSize:11,color:a.accent,letterSpacing:1.1},title:{fontFamily:typography.serif,fontSize:25,color:a.ink,marginTop:5},sub:{fontFamily:typography.sans,fontSize:13,color:a.muted,lineHeight:19,marginTop:4},
 icon:{width:44,height:44,alignItems:'center',justifyContent:'center',borderWidth:1,borderRadius:22,borderColor:a.line,backgroundColor:a.surface},
 center:{flex:1,minHeight:90,alignItems:'center',justifyContent:'center'},imageWrap:{borderRadius:16,overflow:'hidden',backgroundColor:a.hero},image:{width:'100%',height:'100%'},counter:{position:'absolute',right:10,top:10,backgroundColor:a.surface,borderRadius:14,paddingHorizontal:10,paddingVertical:6},counterText:{fontFamily:typography.medium,fontSize:11,color:a.ink},
 copy:{paddingTop:15,gap:8},slideName:{fontFamily:typography.serif,fontSize:28,color:a.ink,lineHeight:33},description:{fontFamily:typography.sans,fontSize:14,lineHeight:21,color:a.ink},detailList:{flexDirection:'row',flexWrap:'wrap',gap:6},detail:{borderRadius:8,backgroundColor:a.surface,borderColor:a.line,borderWidth:1,padding:7,flexDirection:'row',alignItems:'center',gap:5,maxWidth:'100%'},detailText:{fontFamily:typography.sans,fontSize:13,color:a.ink,flexShrink:1},note:{fontFamily:typography.sans,fontSize:12,lineHeight:17,marginTop:2,color:a.muted},
 navigation:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginVertical:8},dots:{flexDirection:'row',alignItems:'center',gap:5},dot:{height:6,width:6,borderRadius:3,backgroundColor:a.line},activeDot:{width:20,backgroundColor:a.accent},footer:{borderTopWidth:1,borderColor:a.line,paddingTop:8},skip:{alignSelf:'center',minHeight:32,justifyContent:'center'},skipText:{fontFamily:typography.medium,color:a.muted,fontSize:12},actions:{flexDirection:'row',gap:8},cancel:{flex:1,minHeight:46,borderRadius:12,borderColor:a.line,borderWidth:1,justifyContent:'center',alignItems:'center',backgroundColor:a.surface},cancelText:{fontFamily:typography.medium,color:a.ink,fontSize:14},confirm:{flex:1.65,minHeight:46,borderRadius:12,backgroundColor:a.accent,justifyContent:'center',alignItems:'center',flexDirection:'row',gap:6},confirmText:{fontFamily:typography.medium,color:a.onAccent,fontSize:14}
});
