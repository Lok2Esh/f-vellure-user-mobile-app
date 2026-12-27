import React, { useState } from 'react';
import { Image, StyleSheet, Text, useWindowDimensions, View, type ImageSourcePropType } from 'react-native';
import { ArrowLeft, ArrowRight, Bookmark, CalendarDays, ChevronRight, ClipboardList, CreditCard, MessageCircle, SlidersHorizontal } from 'lucide-react-native';
import type { Category, Listing } from '../../../vellure-backend/local-pilot/models';
import { colors, typography } from '../../constants/theme';
import { FormDropdown } from '../ui/FormDropdown';
import { VellureInputField } from '../ui/VellureInputField';
import { ListingCard } from './PilotCatalog';
import { VellureButton } from '../ui/VellureControls';
import { Note, PanelTitle, PilotButton, st } from './PilotControls';

const art: Record<string, ImageSourcePropType> = {
  wedding: require('../../assets/images/celebrations/wedding.jpg'),
  birthday: require('../../assets/images/celebrations/birthday.jpg'),
  religious: require('../../assets/images/celebrations/puja-path.jpg'),
  hindu: require('../../assets/images/celebrations/puja-path.jpg'),
  havan: require('../../assets/images/celebrations/puja-path.jpg'),
  'ramayan-path': require('../../assets/images/celebrations/ramayan-path-kirtan.jpg'),
  anniversary: require('../../assets/images/celebrations/anniversary.jpg'),
  'baby-shower': require('../../assets/images/celebrations/baby-shower.jpg'),
  corporate: require('../../assets/images/celebrations/corporate-event.jpg'),
};
const heroArt = require('../../assets/images/celebrations/reception.jpg');
const fallbackArt = require('../../assets/images/celebrations/festival-celebration.jpg');


const leadIds = ['wedding', 'birthday', 'religious'];
const editorialCopy: Record<string, string> = {
  wedding: 'Venues, catering, decor and photography for every function.',
  birthday: 'Spaces, party decor and more.',
  religious: 'Find services for Havan and Ramayan Path.',
  hindu: 'Explore Havan and Ramayan Path.',
  havan: 'Browse services for your Havan.',
  'ramayan-path': 'Browse services for your Ramayan Path.',
};
type OpenCategory = (category: Category) => void;

export type RequestView = 'all' | 'messages' | 'bookings' | 'payments' | 'updates';

export function MarketplaceHome({ categories, listings, group, homeCity, onCategory, onBack, onPlan, onCreate, onRequests, onOpen }: {
  categories: Category[]; listings: Listing[]; group: string | null; homeCity: string; onCategory: OpenCategory;
  onBack: () => void; onPlan: () => void; onCreate: () => void; onRequests: (view: RequestView) => void; onOpen: (listing: Listing) => void;
}) {
  const { width } = useWindowDimensions();
  const wide = width >= 850;
  const tablet = width >= 600 && width < 850;
  const [city, setCity] = useState(homeCity || 'All cities');
  const [keyword, setKeyword] = useState('');
  const available = categories.filter((item) => item.parentId === group && item.status === 'active');
  const leads = group ? [] : leadIds.flatMap(id => available.filter(item => item.id === id));
  const secondary = available.filter(item => !leads.includes(item));
  const countServices = (id: string) => listings.filter(item => {
    let category = categories.find(entry => entry.id === item.categoryId);
    const seen = new Set<string>();
    while (category && !seen.has(category.id)) {
      if (category.id === id) return item.status === 'approved';
      seen.add(category.id);
      category = categories.find(entry => entry.id === category?.parentId);
    }
    return false;
  }).length;
  const future = categories.filter((item) => (group === null || item.parentId === group) && item.status === 'coming-soon');
  const parent = categories.find((item) => item.id === group);
  const cities = [...new Set(listings.map((item) => item.city))].sort((a, b) => a.localeCompare(b));
  const shown = listings.filter((item) => (city === 'All cities' || city === item.city) &&
    (item.title + ' ' + item.vendorName + ' ' + item.city + ' ' + item.description).toLowerCase().includes(keyword.trim().toLowerCase())).slice(0, 3);

  return <View style={[styles.page, wide && styles.pageWide]}>
    {!group ? <>
      <View style={[styles.hero, wide && styles.heroWide]}>
        <View style={[styles.heroMedia, tablet && styles.heroMediaTablet, wide && styles.heroMediaWide]}>
          <Image source={heroArt} resizeMode="cover" style={styles.fillImage} accessibilityIgnoresInvertColors />
        </View>
        <View style={[styles.heroCopy, wide && styles.heroCopyWide]}>
          <Text style={styles.kicker}>PLAN YOUR NEXT CELEBRATION</Text>
          <Text style={[styles.headline, wide && styles.headlineWide]}>Make the occasion yours.</Text>
          <Text style={styles.intro}>Build a plan around your budget, or go straight to local vendors with prices you can see upfront.</Text>
          <View style={styles.actionRow}>
            <PilotButton label="Plan with AI" onPress={onPlan} />
            <VellureButton accessibilityLabel="Create event" style={styles.inlineAction} onPress={onCreate}>
              <Text style={styles.inlineLabel}>Choose details myself</Text><ArrowRight size={15} color={colors.primary} />
            </VellureButton>
          </View>
        </View>
      </View>
    </> : <VellureButton accessibilityLabel="All celebrations" onPress={onBack} style={styles.inlineAction}>
      <ArrowLeft size={20} color={colors.primary} /><Text style={styles.inlineLabel}>All celebrations</Text>
    </VellureButton>}
    <View style={styles.section}>
      <PanelTitle title={parent?.name || 'Explore celebrations'} subtitle={group ? editorialCopy[group] : 'See what you can book for each occasion.'} />
      {leads.length ? <View style={[styles.leadGrid, width >= 650 && styles.leadGridWide]}>
        {leads.map((category, index) => {
          const lead = index === 0;
          const count = countServices(category.id);
          return <VellureButton key={category.id} accessibilityLabel={category.name}
            style={[styles.celebration, width >= 650 ? (lead ? styles.heroTileWide : styles.smallTileWide) : (lead ? styles.heroTile : styles.smallTile)]}
            onPress={() => onCategory(category)}>
            <View style={[styles.celebrationMedia, lead && styles.leadMedia, width >= 650 && styles.alignedMedia]}>
              <Image source={art[category.id] || fallbackArt} resizeMode="cover" style={styles.fillImage} accessibilityIgnoresInvertColors />
            </View>
            <View style={styles.celebrationCopy}>
              <View style={styles.celebrationTitle}>
                <Text style={[styles.celebrationName, lead && styles.leadName]}>{category.name}</Text>
                <ArrowRight size={16} color={colors.primary} />
              </View>
              <Text style={styles.celebrationSummary}>{editorialCopy[category.id]}</Text>
              <Text style={styles.serviceCount}>{count ? count + (count === 1 ? ' service' : ' services') : 'No listings yet'}</Text>
            </View>
          </VellureButton>;
        })}
      </View> : null}
      {secondary.length ? <View style={styles.occasionList}>
        {!group && leads.length ? <Text style={styles.occasionListTitle}>More occasions</Text> : null}
        {secondary.map(category => {
          const count = countServices(category.id);
          return <VellureButton key={category.id} accessibilityLabel={category.name} onPress={() => onCategory(category)} style={styles.occasionRow}>
            <View style={styles.occasionThumb}><Image source={art[category.id] || fallbackArt} resizeMode="cover" style={styles.fillImage} accessibilityIgnoresInvertColors /></View>
            <View style={styles.occasionCopy}>
              <Text style={styles.occasionName}>{category.name}</Text>
              <Text style={styles.celebrationSummary}>{count ? count + (count === 1 ? ' service' : ' services') : editorialCopy[category.id] || 'Browse this occasion'}</Text>
            </View>
            <ChevronRight size={17} color={colors.primary} />
          </VellureButton>;
        })}
      </View> : null}
      {!available.length ? <Text style={st.noteBody}>No celebrations to show here yet.</Text> : null}
    </View>
    {!group ? <View style={styles.activityBlock}>
      <Text style={styles.occasionListTitle}>Your activity</Text>
      <View style={styles.shortcuts}>
        {([
          ['Requests', 'all', ClipboardList], ['Messages', 'messages', MessageCircle],
          ['Bookings', 'bookings', CalendarDays], ['Payments', 'payments', CreditCard],
        ] as const).map(([label, view, Icon]) => <VellureButton key={label} accessibilityLabel={label}
          style={[styles.shortcut, wide && styles.shortcutWide]} onPress={() => onRequests(view)}>
          <Icon size={18} color={colors.primary} strokeWidth={1.7} /><Text style={styles.shortcutText}>{label}</Text>
        </VellureButton>)}
      </View>
    </View> : null}
    {!group ? <View style={styles.section}>
      <PanelTitle title="Featured services" subtitle="Browse approved services and their current prices." />
      <View style={[styles.search, wide && styles.searchWide]}>
        <View style={[styles.searchField, wide && styles.formColumn]}>
          <VellureInputField label="Search services" accessibilityLabel="Search services" value={keyword} onChangeText={setKeyword} placeholder="Try venue or catering" />
        </View>
        <View style={[styles.cityField, wide && styles.cityFieldWide]}>
          <FormDropdown label="Vendor city" value={city} options={['All cities', ...new Set([...cities, ...(homeCity ? [homeCity] : [])])]} onChange={setCity} />
        </View>
      </View>
      {shown.length ? <View style={styles.grid}>{shown.map((item) =>
        <View key={item.id} style={wide ? styles.featureWide : styles.featureNarrow}>
          <ListingCard listing={item} onOpen={() => onOpen(item)} />
        </View>)}</View> : <Note title="No services matched">Try a different city or search term.</Note>}
    </View> : null}
    {future.length ? <View style={styles.future}>
      <PanelTitle title="Coming Soon" subtitle="Not yet available for requests." />
      <View style={st.row}>{future.map((category) => <Text style={styles.futureTag} key={category.id}>{category.name}</Text>)}</View>
    </View> : null}
  </View>;
}

export type MarketplacePreferences = { name: string; city: string; motion: boolean };
export const initialPreferences: MarketplacePreferences = { name: '', city: '', motion: true };

export function MarketplaceProfile({ value, onSave, onRequests, onSaved, onEvent }: {
  value: MarketplacePreferences; onSave: (value: MarketplacePreferences) => void; onRequests: () => void; onSaved: () => void; onEvent: () => void;
}) {
  const [draft, setDraft] = useState(value);
  const [saved, setSaved] = useState(false);
  const change = (patch: Partial<MarketplacePreferences>) => { setDraft((old) => ({ ...old, ...patch })); setSaved(false); };
  const { width } = useWindowDimensions();
  const wide = width >= 850;
  return <View style={styles.page}>
    <View style={styles.section}><Text style={styles.kicker}>ACCOUNT</Text>
      <PanelTitle title="Your profile" subtitle={value.name ? 'Welcome, ' + value.name + '.' : 'Manage your preferences and plans.'} /></View>
    <View style={[styles.profileGrid, wide && styles.searchWide]}>
      <View style={[styles.profilePanel, wide && styles.profileMain]}>
        <View style={styles.profileTitle}><SlidersHorizontal size={18} color={colors.primary} /><Text style={st.label}>Preferences</Text></View>
        <View style={[styles.profileFields, wide && styles.searchWide]}>
          <View style={[styles.profileField, wide && styles.formColumn]}><VellureInputField label="Display name" accessibilityLabel="Display name" value={draft.name} maxLength={70}
            onChangeText={(name) => change({ name })} /></View>
          <View style={[styles.profileField, wide && styles.formColumn]}><VellureInputField label="Home city" accessibilityLabel="Home city" value={draft.city} maxLength={80}
            onChangeText={(city) => change({ city })} /></View>
        </View>
        <View style={styles.preferenceRow}>
          <View style={styles.preferenceText}><Text style={st.label}>Screen animations</Text><Text style={st.noteBody}>{draft.motion ? 'On' : 'Off'}</Text></View>
          <VellureButton accessibilityLabel={draft.motion ? 'Turn off screen animations' : 'Turn on screen animations'}
            accessibilityRole="switch" accessibilityState={{ checked: draft.motion }}
            onPress={() => change({ motion: !draft.motion })} style={[styles.switchTrack, draft.motion && styles.switchOn]}>
            <View style={[styles.switchThumb, draft.motion && styles.switchThumbOn]} />
          </VellureButton>
        </View>
        <View style={styles.actionRow}><PilotButton label="Save profile preferences" onPress={() => { onSave({ ...draft, name: draft.name.trim(), city: draft.city.trim() }); setSaved(true); }} /></View>
        {saved ? <Text accessibilityLiveRegion="polite" style={styles.saved}>Preferences saved</Text> : null}
      </View>
      <View style={[styles.profilePanel, wide && styles.profileAside]}>
        <View style={styles.profileTitle}><CalendarDays size={18} color={colors.primary} /><Text style={st.label}>Your activity</Text></View>
        {([
          ['Requests', ClipboardList, onRequests], ['Open event tools', CalendarDays, onEvent], ['Saved services', Bookmark, onSaved],
        ] as const).map(([label, Icon, action]) => <VellureButton key={label} accessibilityLabel={label} style={styles.activityRow} onPress={action}>
          <Icon size={17} strokeWidth={1.65} color={colors.primary} /><Text style={styles.activityText}>{label}</Text>
          <ArrowRight size={16} strokeWidth={1.55} color={colors.textSecondary} />
        </VellureButton>)}
      </View>
    </View>
    <Text style={st.noteBody}>Local profile. Bookings and payments are simulated.</Text>
  </View>;
}

const styles = StyleSheet.create({
  page: { gap: 23, paddingBottom: 8 },
  pageWide: { gap: 34 },
  hero: { borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: colors.borderLight, backgroundColor: colors.surfaceCard },
  heroWide: { flexDirection: 'row-reverse', minHeight: 340 },
  heroMedia: { position: 'relative', height: 150, width: '100%', overflow: 'hidden', backgroundColor: colors.surfaceMuted },
  heroMediaTablet: { height: 230 },
  heroMediaWide: { width: '53%', height: 'auto', minHeight: 340 },
  fillImage: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  heroCopy: { gap: 9, paddingHorizontal: 18, paddingVertical: 17 },
  heroCopyWide: { flex: 1, justifyContent: 'center', paddingHorizontal: 35, paddingVertical: 30 },
  kicker: { fontSize: 10, letterSpacing: 1.55, color: colors.goldDark, fontWeight: '800' },
  headline: { color: colors.wineDark, fontSize: 37, lineHeight: 39, letterSpacing: -1.15, fontFamily: typography.serif },
  headlineWide: { fontSize: 61, lineHeight: 61, letterSpacing: -2.5, maxWidth: 520 },
  intro: { color: colors.textSecondary, fontSize: 14, lineHeight: 21, maxWidth: 400 },
  actionRow: { marginTop: 4, flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center', alignSelf: 'flex-start' },
  inlineAction: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', alignSelf: 'flex-start', gap: 7, minHeight: 44, paddingHorizontal: 8 },
  inlineLabel: { color: colors.primary, fontSize: 13, fontWeight: '700' },
  shortcuts: { flexDirection: 'row', alignItems: 'stretch', borderRadius: 15, borderWidth: 1, borderColor: colors.borderLight, backgroundColor: colors.surfaceCard },
  shortcut: { flex: 1, minWidth: 0, minHeight: 62, gap: 6, alignItems: 'center', justifyContent: 'center' },
  shortcutWide: { flexDirection: 'row', gap: 9 },
  shortcutText: { color: colors.textPrimary, fontSize: 11, fontWeight: '700' },
  section: { gap: 13 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10 },
  leadGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10 },
  leadGridWide: { flexWrap: 'nowrap', justifyContent: 'flex-start', gap: 14, alignItems: 'stretch' },
  celebration: { minWidth: 0, overflow: 'hidden', backgroundColor: colors.surfaceCard, borderRadius: 16, borderWidth: 1, borderColor: colors.borderLight },
  heroTile: { width: '100%' },
  smallTile: { width: '48%' },
  heroTileWide: { flex: 1.7 },
  smallTileWide: { flex: 1 },
  celebrationMedia: { height: 107, width: '100%', position: 'relative', overflow: 'hidden', backgroundColor: colors.surfaceMuted },
  leadMedia: { height: 138 },
  alignedMedia: { height: 175 },
  celebrationCopy: { gap: 5, padding: 11 },
  celebrationTitle: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 5 },
  celebrationName: { flex: 1, color: colors.wineDark, fontFamily: typography.serif, fontSize: 18, lineHeight: 22 },
  leadName: { fontSize: 24, lineHeight: 28 },
  celebrationSummary: { color: colors.textSecondary, fontSize: 12, lineHeight: 17 },
  serviceCount: { color: colors.wineDark, fontSize: 11, fontWeight: '700', marginTop: 2 },
  occasionList: { marginTop: 4 },
  occasionListTitle: { color: colors.textPrimary, fontSize: 13, fontWeight: '700', marginBottom: 7 },
  occasionRow: { minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 11, paddingVertical: 7, borderBottomWidth: 1, borderColor: colors.borderLight },
  occasionCopy: { flex: 1, minWidth: 0, gap: 1 },
  occasionName: { color: colors.wineDark, fontWeight: '700', fontSize: 14 },
  occasionThumb: { height: 46, width: 56, borderRadius: 8, overflow: 'hidden', position: 'relative', backgroundColor: colors.surfaceMuted },
  activityBlock: { gap: 2 },
  search: { gap: 9 },
  searchWide: { flexDirection: 'row', alignItems: 'flex-start', gap: 16 },
  searchField: { minWidth: 0 },
  cityField: { minWidth: 0 },
  cityFieldWide: { width: '30%', marginTop: 1 },
  featureWide: { width: '32%' },
  featureNarrow: { width: '100%' },
  future: { gap: 10, borderTopColor: colors.borderMedium, borderTopWidth: 1, paddingTop: 17 },
  futureTag: { color: colors.textSecondary, backgroundColor: colors.surfaceMuted, paddingHorizontal: 11, paddingVertical: 7, borderRadius: 20, overflow: 'hidden', fontSize: 12 },
  profileGrid: { gap: 13 },
  profilePanel: { gap: 14, padding: 16, borderRadius: 16, backgroundColor: colors.surfaceCard, borderWidth: 1, borderColor: colors.borderLight },
  profileTitle: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  profileFields: { gap: 10 },
  profileField: { minWidth: 0 },
  formColumn: { flexGrow: 1, flexBasis: 0 },
  profileMain: { flex: 1.35 },
  profileAside: { flex: 0.85 },
  preferenceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: colors.borderLight, paddingTop: 8 },
  preferenceText: { gap: 1 },
  switchTrack: { width: 48, height: 44, borderRadius: 15, borderWidth: 1, borderColor: colors.borderMedium, paddingHorizontal: 5, alignItems: 'flex-start', justifyContent: 'center', backgroundColor: colors.surfaceMuted },
  switchOn: { borderColor: colors.primary, backgroundColor: colors.primary },
  switchThumb: { width: 18, height: 18, borderRadius: 9, backgroundColor: colors.surfaceCard },
  switchThumbOn: { alignSelf: 'flex-end' },
  activityRow: { minHeight: 45, borderTopColor: colors.borderLight, borderTopWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  activityText: { flex: 1, color: colors.wineDark, fontSize: 13, fontWeight: '600' },
  saved: { color: colors.success, fontSize: 13, fontWeight: '700' },
});
