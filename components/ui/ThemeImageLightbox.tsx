import React,{useEffect,useLayoutEffect,useRef,useState} from 'react';
import {Animated,Easing,Image,PanResponder,Platform,StyleSheet,Text,View} from 'react-native';
import {ArrowLeft,ArrowRight,ImageOff,X} from 'lucide-react-native';
import {atelierColors as a,typography} from '../../constants/theme';
import {catalogueImage,StyleImage} from '../../services/catalogue';
import {VellureButton} from './VellureControls';

function FullImage({image}:{image:StyleImage}) {
 const [failed,setFailed]=useState(false); const uri=catalogueImage(image.url);
 useEffect(()=>setFailed(false),[uri]);
 return uri&&!failed?<Image source={{uri}} style={st.image} resizeMode="contain" accessibilityLabel={image.caption} onError={()=>setFailed(true)}/>:<View style={st.unavailable}><ImageOff size={28} color={a.accent}/><Text style={st.sub}>Image unavailable</Text></View>;
}
/** Secondary carousel is scoped to the open theme and never updates style selection. */
export function ThemeImageLightbox({themeName,images,initialIndex,onClose}:{themeName:string;images:readonly StyleImage[];initialIndex:number;onClose:()=>void}) {
 const [index,setIndex]=useState(Math.min(Math.max(0,initialIndex),images.length-1));
 const [width,setWidth]=useState(0);
 const [moving,setMoving]=useState(false);
 const offset=useRef(new Animated.Value(0)).current, locked=useRef(false), pending=useRef(false);
 const image=images[index];
 useLayoutEffect(()=>{if(pending.current){pending.current=false;offset.setValue(0);locked.current=false;setMoving(false);}},[index,offset]);
 useEffect(()=>()=>offset.stopAnimation(),[offset]);
 const move=(direction:number)=>{
  if(locked.current||images.length<2||!width)return;
  locked.current=true;setMoving(true);
  Animated.timing(offset,{toValue:-direction*width,duration:260,easing:Easing.out(Easing.cubic),useNativeDriver:Platform.OS!=='web'}).start(({finished})=>{if(finished){pending.current=true;setIndex(i=>(i+direction+images.length)%images.length);}});
 };
 const swipe=PanResponder.create({
  onMoveShouldSetPanResponder:(_e,g)=>!moving&&Math.abs(g.dx)>12&&Math.abs(g.dx)>Math.abs(g.dy)*1.35,
  onPanResponderMove:(_e,g)=>{if(!locked.current)offset.setValue(Math.max(-width,Math.min(width,g.dx)));},
  onPanResponderRelease:(_e,g)=>{if(Math.abs(g.dx)>40&&images.length>1)move(g.dx<0?1:-1);else Animated.timing(offset,{toValue:0,duration:130,useNativeDriver:Platform.OS!=='web'}).start();},
  onPanResponderTerminate:()=>offset.setValue(0)
 });
 if(!image)return null;
 return <View style={st.overlay} accessibilityViewIsModal>
  <View style={st.head}><View style={{flex:1,minWidth:0}}><Text style={st.kicker}>VELLURE / IMAGE STUDY</Text><Text style={st.title}>{themeName}</Text><Text style={st.sub}>Inspiration {index+1} of {images.length} · Swipe to explore</Text></View><VellureButton accessibilityLabel="Close image slider" onPress={onClose} style={st.circle}><X size={21} color={a.ink}/></VellureButton></View>
  <View style={st.viewport} onLayout={e=>setWidth(e.nativeEvent.layout.width)}>
   {width>0&&<Animated.View {...swipe.panHandlers} style={{flex:1,width:width*3,flexDirection:'row',transform:[{translateX:Animated.add(offset,-width)}]}}>
     {[-1,0,1].map((delta)=>{const item=images[(index+delta+images.length)%images.length];return <View key={images.length>2?item.url:item.url+delta} style={{width,height:'100%'}} aria-hidden={delta!==0}><FullImage image={item}/></View>;})}
   </Animated.View>}
  </View>
  <View style={st.footer}><Text style={st.caption}>{image.title}</Text><Text style={st.photoDetail}>{image.caption}</Text><View style={st.controls}><VellureButton accessibilityLabel="Previous image" disabled={moving||images.length<2} style={st.circle} onPress={()=>move(-1)}><ArrowLeft size={19} color={a.accent}/></VellureButton><View style={st.dots}>{images.map((img,i)=><View key={img.url} style={[st.dot,index===i&&st.selected]}/>)}</View><VellureButton accessibilityLabel="Next image" disabled={moving||images.length<2} style={st.circle} onPress={()=>move(1)}><ArrowRight size={19} color={a.accent}/></VellureButton></View><VellureButton style={st.back} accessibilityLabel="Back to style gallery" onPress={onClose}><Text style={st.backText}>Back to style gallery</Text></VellureButton></View>
 </View>;
}
const st=StyleSheet.create({
 overlay:{...StyleSheet.absoluteFillObject,backgroundColor:a.background,zIndex:10,padding:16,borderRadius:18},head:{flexDirection:'row',alignItems:'flex-start',gap:10,paddingBottom:10},kicker:{fontFamily:typography.medium,fontSize:10,color:a.accent,letterSpacing:1.1},title:{fontFamily:typography.serif,fontSize:23,color:a.ink,marginTop:4},sub:{fontFamily:typography.sans,fontSize:12,color:a.muted,lineHeight:17,marginTop:3},circle:{width:44,height:44,borderColor:a.line,borderWidth:1,borderRadius:22,backgroundColor:a.surface,alignItems:'center',justifyContent:'center'},viewport:{flex:1,minHeight:0,overflow:'hidden',borderRadius:12,backgroundColor:a.hero},image:{width:'100%',height:'100%'},unavailable:{flex:1,alignItems:'center',justifyContent:'center',gap:8},footer:{paddingTop:10,gap:12},caption:{fontFamily:typography.serif,fontSize:20,lineHeight:25,color:a.ink,textAlign:'center'},photoDetail:{fontFamily:typography.sans,fontSize:14,lineHeight:20,color:a.muted,textAlign:'center'},controls:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},dots:{flexDirection:'row',alignItems:'center',gap:6},dot:{width:6,height:6,borderRadius:3,backgroundColor:a.line},selected:{width:20,backgroundColor:a.accent},back:{minHeight:44,borderRadius:12,borderWidth:1,borderColor:a.line,alignItems:'center',justifyContent:'center',backgroundColor:a.surface},backText:{fontFamily:typography.medium,color:a.accent,fontSize:13}
});
