import React, { useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { colors } from '../../constants/theme';
import { VellureButton } from '../ui/VellureControls';
import { PilotPhoto } from './PilotControls';

export function ListingCarousel({ photos, title }: { photos: string[]; title: string }) {
  const scroll = useRef<ScrollView>(null);
  const [width, setWidth] = useState(0);
  const [index, setIndex] = useState(0);
  // Keep a selected page when a viewport resize changes the snap interval.
  const chosen = Math.min(index, Math.max(0, photos.length - 1));
  const move = (next: number) => {
    const page = Math.min(Math.max(0, next), photos.length - 1);
    if (page < 0 || !width) return;
    setIndex(page);
    scroll.current?.scrollTo({ x: page * width, animated: false });
  };
  const height = width > 0 ? Math.max(174, Math.min(280, Math.round(width * .60))) : 200;
  return <View style={[style.frame, { height }]} onLayout={({ nativeEvent }) => {
    const measured = Math.round(nativeEvent.layout.width);
    if (width === measured) return;
    setWidth(measured);
    if (chosen && measured) requestAnimationFrame(() => scroll.current?.scrollTo({ x: chosen * measured, animated: false }));
  }}>
    {photos.length && width ? <ScrollView ref={scroll} horizontal pagingEnabled snapToInterval={width}
      decelerationRate="fast" nestedScrollEnabled showsHorizontalScrollIndicator={false} style={{ width }}
      accessibilityLabel={title + ' photo carousel'} scrollEventThrottle={32}
      onScroll={({ nativeEvent }) => {
        const page = Math.round(nativeEvent.contentOffset.x / width);
        setIndex(Math.min(Math.max(0, page), photos.length - 1));
      }}>
      {photos.map((photo, i) => <View key={i} style={{ width, height }}>
        <PilotPhoto path={photo} size={height} label={title + (i === 0 ? '' : ' photo ' + (i + 1))} />
      </View>)}
    </ScrollView> : <PilotPhoto path={photos[0]} label={title} size={height} />}
    {photos.length > 1 ? <>
      <VellureButton accessibilityLabel={'Previous photo: ' + title} disabled={chosen === 0}
        style={[style.arrow, style.left, chosen === 0 && style.disabled]} onPress={() => move(chosen - 1)}>
        <ChevronLeft size={20} color={colors.wineDark} />
      </VellureButton>
      <VellureButton accessibilityLabel={'Next photo: ' + title} disabled={chosen === photos.length - 1}
        style={[style.arrow, style.right, chosen === photos.length - 1 && style.disabled]} onPress={() => move(chosen + 1)}>
        <ChevronRight size={20} color={colors.wineDark} />
      </VellureButton>
      <View style={style.count} pointerEvents="none"><Text style={style.counterText}
        accessibilityLiveRegion="polite">{chosen + 1} / {photos.length}</Text></View>
    </> : null}
  </View>;
}
const style = StyleSheet.create({
  frame: { width: '100%', overflow: 'hidden', borderRadius: 13, backgroundColor: colors.surfaceMuted },
  arrow: { position: 'absolute', top: '50%', transform: [{ translateY: -22 }], width: 44, height: 44,
    borderRadius: 22, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.surfaceCard },
  left: { left: 10 }, right: { right: 10 }, disabled: { opacity: .42 },
  count: { position: 'absolute', bottom: 10, right: 10, backgroundColor: colors.wineDark, paddingHorizontal: 11,
    paddingVertical: 5, borderRadius: 20 },
  counterText: { fontSize: 12, fontWeight: '700', letterSpacing: .35, color: colors.textInverse },
});
