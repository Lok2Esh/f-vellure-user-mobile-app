import React, { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { ImageOff } from 'lucide-react-native';
import { atelierColors as a, typography } from '../../constants/theme';
import { catalogueImage, StyleImage } from '../../services/catalogue';
import { VellureButton } from './VellureControls';

/** Five review-only compositions sharing the same image content and visual tokens. */
export type ThemeComposition = 'editorial'|'triptych'|'filmstrip'|'mosaic'|'contact';
export const THEME_COMPOSITIONS: ReadonlyArray<{id:ThemeComposition;title:string;description:string}> = [
 {id:'editorial',title:'01 · Editorial',description:'One cinematic landscape, two aligned detail studies.'},
 {id:'triptych',title:'02 · Triptych',description:'Three equal vertical panels. Calm, architectural symmetry.'},
 {id:'filmstrip',title:'03 · Lookbook',description:'A focused photograph with selectable thumbnail studies.'},
 {id:'mosaic',title:'04 · Gallery split',description:'Large portrait on one side, two carefully balanced details.'},
 {id:'contact',title:'05 · Storyboard',description:'Four equal horizontal chapters with readable captions.'},
];
function Photo({image,caption=true,onPress}: {image:StyleImage;caption?:boolean;onPress?:()=>void}) {
 const [failed,setFailed] = useState(false);
 const uri=catalogueImage(image.url);
 useEffect(()=>setFailed(false),[uri]);
 const content = <>
  <View style={st.imageArea}>{uri&&!failed ? <Image source={{uri}} resizeMode="cover" accessibilityLabel={image.caption} onError={()=>setFailed(true)} style={st.fill}/> : <View style={st.empty}><ImageOff size={20} color={a.muted}/><Text style={st.caption}>Image unavailable</Text></View>}</View>
  {caption&&<View style={st.label}><Text numberOfLines={2} style={st.caption}>{image.caption}</Text></View>}
 </>;
 return onPress ? <VellureButton onPress={onPress} accessibilityLabel={"Enlarge "+image.caption} style={st.photo}>{content}</VellureButton> : <View style={st.photo}>{content}</View>;
}
export function ThemeImageComposition({images,variant,height=300,onImagePress}: {images:readonly StyleImage[];variant:ThemeComposition;height?:number;onImagePress?:(index:number)=>void}) {
 const [active,setActive]=useState(0);
 const signature=images.map(i=>i.url).join('|');
 useEffect(()=>setActive(0),[signature]);
 if (!images.length) return <View style={[st.empty,{height}]}><Text style={st.caption}>No inspiration images available</Text></View>;
 const first=images[0], others=images.slice(1,3);
 const three=images.slice(0,3);
 const photoPress=(img:StyleImage)=>onImagePress ? ()=>onImagePress(images.indexOf(img)) : undefined;
 if(variant==='filmstrip')return <View style={{height,gap:6}}>
  <View style={{flex:1,minHeight:0}}><Photo image={images[active]||first} onPress={photoPress(images[active]||first)}/></View>
  <View style={st.film}>{images.map((img,i)=><VellureButton key={img.url} accessibilityLabel={'Preview '+img.caption} accessibilityState={{selected:i===active}} onPress={()=>onImagePress?onImagePress(i):setActive(i)} style={[st.thumb,i===active&&st.thumbActive]}><Photo image={img} caption={false}/></VellureButton>)}</View>
 </View>;
 if(variant==='triptych')return <View style={[st.row,{height}]}>{three.map(img=><View key={img.url} style={st.equal}><Photo image={img} onPress={photoPress(img)}/></View>)}</View>;
 if(variant==='mosaic')return <View style={[st.row,{height}]}><View style={{flex:1.18,minWidth:0}}><Photo image={first} onPress={photoPress(first)}/></View>
  <View style={{flex:1,gap:6,minWidth:0}}>{others.map(img=><View key={img.url} style={st.equal}><Photo image={img} onPress={photoPress(img)}/></View>)}</View></View>;
 if(variant==='contact')return <View style={{height,gap:8}}>{images.slice(0,4).map((img,i)=><View key={img.url} style={st.chapter}>
  <View style={{flex:1.3,minWidth:0}}><Photo image={img} caption={false} onPress={photoPress(img)}/></View>
  <View style={st.chapterText}><Text numberOfLines={2} style={st.story}><Text style={st.number}>{String(i+1).padStart(2, "0")} · </Text>{img.title}</Text><Text numberOfLines={3} style={st.storyDetail}>{img.caption}</Text></View>
 </View>)}</View>;
 return <View style={{height,gap:6}}><View style={{flex:1.35,minHeight:0}}><Photo image={first} onPress={photoPress(first)}/></View>
  <View style={[st.row,{flex:1,minHeight:0}]}>{others.map(img=><View key={img.url} style={st.equal}><Photo image={img} onPress={photoPress(img)}/></View>)}</View></View>;
}
const st=StyleSheet.create({
 row:{flexDirection:'row',gap:6},equal:{flex:1,minWidth:0,minHeight:0},photo:{flex:1,minHeight:0,minWidth:0,borderRadius:10,overflow:'hidden',backgroundColor:a.hero,position:'relative',padding:0,alignItems:'stretch',justifyContent:'flex-start'},imageArea:{flex:1,minHeight:0,minWidth:0,overflow:'hidden'},fill:{width:'100%',height:'100%'},empty:{flex:1,alignItems:'center',justifyContent:'center',backgroundColor:a.hero,gap:4},label:{height:35,justifyContent:'center',backgroundColor:a.surface,paddingHorizontal:7,overflow:'hidden'},caption:{fontFamily:typography.medium,fontSize:10,lineHeight:13,color:a.ink},film:{height:60,flexDirection:'row',gap:5},thumb:{flex:1,minWidth:0,minHeight:0,borderWidth:1,borderColor:a.line,padding:2,borderRadius:10},thumbActive:{borderColor:a.accent,backgroundColor:a.hero},chapter:{flex:1,minHeight:0,borderRadius:12,borderWidth:1,borderColor:a.line,backgroundColor:a.surface,padding:5,flexDirection:'row',gap:10},chapterText:{flex:1,minWidth:0,justifyContent:'center',paddingRight:5,gap:4},number:{fontFamily:typography.medium,color:a.accent,fontSize:11,letterSpacing:0.7},story:{fontFamily:typography.medium,fontSize:15,color:a.ink,lineHeight:20},storyDetail:{fontFamily:typography.sans,fontSize:13,color:a.muted,lineHeight:17}
});
