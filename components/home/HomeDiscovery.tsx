import React, { useState } from 'react';
import { Image, StyleSheet, Text, View, useWindowDimensions, type ImageSourcePropType } from 'react-native';
import { Sparkles, ChevronRight } from 'lucide-react-native';
import { atelierColors as a, typography } from '../../constants/theme';
import { VellureButton } from '../ui/VellureControls';
import { CelebrationTypePickerModal } from '../ui/CelebrationTypePickerModal';
import {CelebrationTraditionFilter} from '../ui/CelebrationTraditionFilter';
import {VellureCelebrationGroups} from '../ui/VellureCelebrationGroups';
import {useCatalogue} from '../../services/catalogue';
import {filterCelebrations,useCelebrationTradition} from '../../services/celebrationTraditions';
import {CatalogueState} from '../ui/CatalogueState';

type Occasion = {
  title: string;
  detail: string;
  prompt: string;
  photo: ImageSourcePropType;
};

const occasions = [
  { title: 'Wedding', detail: 'Mehndi to reception', prompt: 'I want to plan a wedding',
    photo: require('../../assets/images/atelier/wedding.jpg') },
  { title: 'Birthday', detail: 'Milestones & parties', prompt: 'I want to plan a birthday party',
    photo: require('../../assets/images/atelier/birthday.jpg') },
  { title: 'Religious events', detail: 'Havan & Ramayan Path', prompt: 'I want to plan a religious event',
    photo: require('../../assets/images/atelier/religious.jpg') },
  { title: 'Anniversary', detail: 'A celebration for two', prompt: 'I want to plan an anniversary celebration',
    photo: require('../../assets/images/atelier/anniversary.jpg') },
] satisfies Occasion[];

type HomeDiscoveryProps = { onPlan: (prompt?: string) => void };

/** Atelier: the approved editorial welcome, with separate photo and copy columns. */
export function HomePlanningHero({ onPlan }: HomeDiscoveryProps) {
  const { width } = useWindowDimensions();
  return (
    <View style={styles.hero}>
      <View style={styles.heroBody}>
        <Text style={styles.eyebrow}>YOUR CELEBRATION</Text>
        <Text accessibilityRole="header" style={[styles.heroTitle, width <= 340 && styles.heroTitleCompact]}>Make every moment yours.</Text>
        <Text style={styles.description}>Beautiful beginnings, thoughtfully planned.</Text>
        <VellureButton accessibilityLabel="Plan with AI" style={styles.cta}
          onPress={() => onPlan()}>
          <Sparkles size={16} strokeWidth={1.7} color={a.onAccent}/>
          <Text style={styles.ctaLabel}>Plan with AI</Text>
        </VellureButton>
      </View>
      <Image source={require('../../assets/images/atelier/venue.jpg')}
        resizeMode="cover" accessible={false} style={styles.heroPhoto} />
    </View>
  );
}

/** Routes keep the real editable planner prompt, not a preview or simulated data. */
export function HomeOccasions({ onPlan }: HomeDiscoveryProps) {
  const [showAll, setShowAll] = useState(false);
  const celebrations=useCatalogue('celebrations',true);
  const tradition=useCelebrationTradition();
  const relevant=filterCelebrations(celebrations.items,tradition);
  return (
    <View style={styles.section}>
      <View style={styles.sectionIntro}>
        <Text accessibilityRole="header" style={styles.sectionTitle}>Plan by celebration</Text>
        <VellureButton style={styles.seeAll} accessibilityLabel="See all celebration types" onPress={() => setShowAll(true)}>
          <Text style={styles.link}>See all</Text>
        </VellureButton>
      </View>
      <CelebrationTraditionFilter items={celebrations.items}/>
      {celebrations.loading||celebrations.error||!celebrations.items.length?<CatalogueState loading={celebrations.loading} error={celebrations.error} retry={celebrations.retry} empty="No supported celebrations available."/>:tradition?<View style={styles.filtered}>
       {relevant.length?<VellureCelebrationGroups items={relevant} onSelect={item=>onPlan('I want to plan a '+item.name)}/>:<Text style={styles.description}>No matching celebrations. Choose All traditions to expand your search.</Text>}
      </View>:<View style={styles.grid}>
        {occasions.filter(item=>item.title==='Religious events'?celebrations.items.some(c=>c.group.toLowerCase().startsWith('religious')):celebrations.items.some(c=>c.name.toLowerCase()===item.title.toLowerCase() || c.id===item.title.toLowerCase())).map(({title, detail, prompt, photo}) => (
          <VellureButton key={title} accessibilityLabel={title} accessibilityHint={detail}
            style={styles.occasion} onPress={()=>title==='Religious events'?setShowAll(true):onPlan(prompt)}>
            <Image source={photo} accessibilityIgnoresInvertColors accessible={false} resizeMode="cover" style={styles.photo}/>
            <View style={styles.occasionBody}><Text style={styles.occasionTitle}>{title}</Text><Text style={styles.occasionDetail}>{detail}</Text></View>
          </VellureButton>
        ))}
      </View>}
      <CelebrationTypePickerModal visible={showAll} onClose={() => setShowAll(false)}
        onSelect={(type) => { setShowAll(false); onPlan('I want to plan a ' + type.toLowerCase()); }} />
    </View>
  );
}

export function HomeWeddingSpotlight({ onPlan }: HomeDiscoveryProps) {
  const tradition=useCelebrationTradition();
  if(tradition)return null;
  return (
    <VellureButton accessibilityLabel="Plan Mehndi and Sangeet" style={styles.feature}
      onPress={() => onPlan('I want to plan a wedding with a mehndi and ladies sangeet')}>
      <Image source={require('../../assets/images/atelier/decor.jpg')} accessible={false}
        resizeMode="cover" style={styles.featurePhoto} />
      <View style={styles.featureCopy}>
        <Text style={styles.eyebrow}>WEDDING SPOTLIGHT</Text>
        <Text style={styles.occasionTitle}>Mehndi &amp; Sangeet</Text>
        <Text style={styles.occasionDetail}>Plan both functions in one place.</Text>
      </View>
      <ChevronRight size={18} strokeWidth={1.6} color={a.accent} />
    </VellureButton>
  );
}

const styles = StyleSheet.create({
  hero: { borderWidth: 1, borderColor: a.line, borderRadius: 17, overflow: 'hidden', backgroundColor: a.hero,
    minHeight: 192, flexDirection: 'row', alignItems: 'stretch' },
  heroBody: { width: '56%', alignItems: 'flex-start', justifyContent: 'center', paddingHorizontal: 12, paddingVertical: 17, gap: 7 },
  heroPhoto: { position: 'absolute', right: 0, top: 0, bottom: 0, width: '44%', height: '100%', backgroundColor: a.hero },
  eyebrow: { fontFamily: typography.medium, fontSize: 10, lineHeight: 14, letterSpacing: 1.3, color: a.accent },
  heroTitle: { fontFamily: typography.serif, fontSize: 24, lineHeight: 29, letterSpacing: -0.5, color: a.ink },
  heroTitleCompact: { fontSize: 21, lineHeight: 26 },
  description: { fontFamily: typography.sans, fontSize: 13, lineHeight: 18, color: a.muted },
  cta: { flexDirection: 'row', gap: 6, paddingHorizontal: 10, paddingVertical: 9, marginTop: 4, minHeight: 44,
    borderRadius: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: a.accent, maxWidth: '100%' },
  ctaLabel: { fontFamily: typography.medium, fontSize: 12, lineHeight: 16, flexShrink: 1, color: a.onAccent },
  section: { gap: 10 }, filtered:{gap:12},filteredGroup:{gap:6},groupTitle:{fontFamily:typography.medium,fontSize:12,color:a.accent},pills:{flexDirection:"row",flexWrap:"wrap",gap:7},
  sectionIntro: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  sectionTitle: { flex: 1, fontFamily: typography.medium, fontSize: 16, lineHeight: 21, color: a.ink },
  seeAll: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 4 },
  link: { fontFamily: typography.medium, color: a.accent, fontSize: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 },
  occasion: { width: '49%', alignSelf: 'stretch', borderRadius: 12, borderWidth: 1, borderColor: a.line,
    overflow: 'hidden', backgroundColor: a.surface },
  photo: { width: '100%', height: 94, backgroundColor: a.hero },
  occasionBody: { minHeight: 53, paddingHorizontal: 9, paddingVertical: 7, gap: 2 },
  occasionTitle: { fontFamily: typography.medium, fontSize: 14, lineHeight: 18, color: a.ink },
  occasionDetail: { fontFamily: typography.sans, fontSize: 12, lineHeight: 16, color: a.muted },
  feature: { flexDirection: 'row', gap: 11, alignItems: 'center', minHeight: 96, borderRadius: 13,
    padding: 9, backgroundColor: a.surface, borderWidth: 1, borderColor: a.line },
  featurePhoto: { width: 75, height: 75, borderRadius: 9, backgroundColor: a.hero },
  featureCopy: { flex: 1, minWidth: 0, gap: 3 },
});
