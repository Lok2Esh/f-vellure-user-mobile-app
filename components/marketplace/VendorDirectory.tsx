import { legacyColorValues } from '../../design-system/colors.generated';
import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { Category, Listing, ServiceType } from '../../../vellure-backend/local-pilot/models';
import { colors, typography } from '../../constants/theme';
import { VellureButton, VellureTextInput } from '../ui/VellureControls';
import { VellureChoiceList } from '../ui/VellureChoiceList';
import { ChevronDown, RefreshCw, Search, X } from 'lucide-react-native';
import { ListingCard } from './PilotCatalog';
import { Note, PanelTitle, st } from './PilotControls';

const serviceLabels: Record<ServiceType, string> = {
  venue: 'Venue', catering: 'Catering', decor: 'Decor', photography: 'Photography',
  transport: 'Transport', mehndi: 'Mehndi artist', music: 'Music',
};
const occasionOrder = ['wedding', 'birthday', 'havan', 'ramayan-path'];
const occasionRank = (id: string) => { const i = occasionOrder.indexOf(id); return i < 0 ? occasionOrder.length : i; };
const normalize = (value: string) => value.trim().toLocaleLowerCase('en-IN').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
type Filters = { query: string; category: string; city: string; service: string };
type Facet = Exclude<keyof Filters, 'query'>;
type Option = { id: string; label: string };
const defaults: Filters = { query: '', category: '', city: '', service: '' };
function categoryName(id: string, categories: Category[]): string {
  return categories.find(category => category.id === id)?.name || id;
}
function matches(listing: Listing, filters: Filters, categories: Category[]): boolean {
  if (filters.category && listing.categoryId !== filters.category) return false;
  if (filters.city && normalize(listing.city) !== filters.city) return false;
  if (filters.service && listing.serviceType !== filters.service) return false;
  const term = normalize(filters.query);
  if (!term) return true;
  const content = normalize([
    listing.title, listing.vendorName, listing.description, listing.city,
    categoryName(listing.categoryId, categories), listing.serviceType && serviceLabels[listing.serviceType],
  ].filter(Boolean).join(' '));
  return term.split(/\s+/).every(token => content.includes(token));
}
function optionsFrom(values: Option[]): Option[] {
  return [...new Map(values.map(value => [value.id, value])).values()]
    .sort((a, b) => a.label.localeCompare(b.label, 'en-IN'));
}
export function VendorDirectory({ categories, listings, onOpen, onRefresh, busy }: {
  categories: Category[]; listings: Listing[]; onOpen: (listing: Listing) => void; onRefresh: () => void; busy?: boolean;
}) {
  const [filters, setFilters] = useState<Filters>(defaults);
  const [open, setOpen] = useState<Facet | null>(null);
  const [width, setWidth] = useState(0);
  const catalogue = useMemo(() => listings.filter(listing => listing.status === 'approved')
    .sort((a, b) => a.vendorName.localeCompare(b.vendorName, 'en-IN') || a.title.localeCompare(b.title, 'en-IN')), [listings]);
  const facets = useMemo(() => ({
    category: optionsFrom(catalogue.map(item => ({id: item.categoryId, label: categoryName(item.categoryId, categories)})))
      .sort((a, b) => occasionRank(a.id) - occasionRank(b.id)),
    city: optionsFrom(catalogue.map(item => ({id: normalize(item.city), label: item.city}))),
    service: optionsFrom(catalogue.flatMap(item => item.serviceType ? [{id: item.serviceType, label: serviceLabels[item.serviceType]}] : [])),
  }), [catalogue, categories]);
  const active = filters.query.trim() || filters.city || filters.category || filters.service;
  const results = useMemo(() => catalogue.filter(listing => matches(listing, filters, categories)), [catalogue, filters, categories]);
  const profiles = new Set(results.map(listing => listing.vendorId || normalize(listing.vendorName))).size;
  const labels: Record<Facet, [string, string]> = {category: ['Category', 'All categories'], city: ['City', 'All cities'], service: ['Service', 'All services']};
  const options = open ? [{ id: '', label: labels[open][1] }, ...facets[open]].map(option => {
    const count = catalogue.filter(item => matches(item, { ...filters, [open]: option.id }, categories)).length;
    return { ...option, detail: count + (count === 1 ? ' service' : ' services') };
  }) : [];
  const columns = width >= 900 ? 3 : width >= 590 ? 2 : 1;
  const cardWidth = columns === 1 ? styles.single : { width: (width - 14 * (columns - 1)) / columns };
  return <View style={styles.container} onLayout={({ nativeEvent }) => setWidth(Math.floor(nativeEvent.layout.width))}>
    <View style={styles.header}>
      <Text style={styles.eyebrow}>THE VELLURE DIRECTORY</Text>
      <PanelTitle title="Discover vendors" subtitle="Browse services, compare prices, and see the work before you decide." />
    </View>
    <View style={[width >= 800 ? styles.desktopToolbar : styles.mobileToolbar, width >= 800 && open && styles.raisedToolbar]}>
    <View style={[styles.searchBox, width >= 800 && styles.desktopSearch]}>
      <Search color={colors.primary} size={18} />
      <VellureTextInput style={styles.input} accessibilityLabel="Search vendors" placeholder="Search vendors, services or cities"
        value={filters.query} onChangeText={query => setFilters(current => ({ ...current, query }))} />
      {filters.query ? <VellureButton accessibilityLabel="Clear vendor search" style={styles.icon}
        onPress={() => setFilters(current => ({ ...current, query: '' }))}><X size={18} color={colors.primary} /></VellureButton> : null}
    </View>
    <View style={[styles.filters, width >= 800 && styles.desktopFilters]}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}
        contentContainerStyle={styles.filterContent} accessibilityLabel="Vendor filters">
        {(Object.keys(labels) as Facet[]).map(key => {
          const value = facets[key].find(option => option.id === filters[key])?.label || labels[key][1];
          const selected = Boolean(filters[key]) || open === key;
          return <VellureButton key={key} accessibilityLabel={labels[key][0] + ': ' + value}
            accessibilityState={{ expanded: open === key }} aria-expanded={open === key}
            style={[styles.pill, selected && styles.pillSelected]} onPress={() => setOpen(previous => previous === key ? null : key)}>
            <Text style={styles.pillText}>{open === key || filters[key] ? value : labels[key][0]}</Text>
            <ChevronDown size={14} color={colors.primary} />
          </VellureButton>;
        })}
      </ScrollView>
      <VellureButton accessibilityLabel="Refresh vendors" style={styles.icon} onPress={onRefresh} disabled={busy}>
        <RefreshCw size={17} color={colors.primary} />
      </VellureButton>
    </View>
    {open ? <View style={[styles.choicePanel, width >= 800 && styles.choicePopover]} onAccessibilityEscape={() => setOpen(null)}>
      <View style={styles.choiceHeader}>
        <View style={styles.choiceHeading}>
          <Text style={styles.choiceTitle}>{open === 'category' ? 'What are you planning?' : open === 'city' ? 'Where is your event?' : 'Which service do you need?'}</Text>
          <Text style={st.noteBody}>See how many services match each option.</Text>
        </View>
        <VellureButton accessibilityLabel="Close filter options" onPress={() => setOpen(null)} style={styles.icon}><X size={18} color={colors.primary} /></VellureButton>
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" style={styles.choiceScroll} accessibilityLabel={labels[open][0] + ' choices'}>
        <VellureChoiceList options={options} selected={filters[open]}
          onSelect={id => { setFilters(current => ({ ...current, [open]: id })); setOpen(null); }} />
      </ScrollView>
    </View> : null}
    </View>
    <View style={styles.resultsLine}>
      <Text style={st.label} accessibilityLiveRegion="polite">
        {results.length} {results.length === 1 ? 'service' : 'services'} from {profiles} {profiles === 1 ? 'vendor' : 'vendors'}
      </Text>
      {active ? <VellureButton accessibilityLabel="Clear vendor filters" style={styles.reset}
        onPress={() => { setFilters(defaults); setOpen(null); }}><Text style={styles.resetText}>Clear filters</Text></VellureButton> : null}
    </View>
    {results.length ? <View style={styles.grid}>
      {results.map(listing => <View style={cardWidth} key={listing.id}>
        <ListingCard listing={listing} category={categoryName(listing.categoryId, categories)} onOpen={() => onOpen(listing)} />
      </View>)}
    </View> : busy ? <Note title="Updating vendor directory">Loading approved local listings.</Note> :
      <Note title={active ? 'No vendors match these filters' : 'No approved vendors yet'}>
        {active ? 'Clear a filter or try another search.' : 'Services appear here once an admin approves them.'}
      </Note>}
  </View>;
}
export function RelatedVendorListings({ listing, listings, onOpen }: {
  listing: Listing; listings: Listing[]; onOpen: (listing: Listing) => void;
}) {
  const score = (other: Listing) => Number(other.categoryId === listing.categoryId) * 2 +
    Number(!!listing.serviceType && listing.serviceType === other.serviceType) * 4;
  const related = listings.filter(other => other.id !== listing.id && other.status === 'approved' && score(other) > 0)
    .sort((a, b) => score(b) - score(a) || Number(normalize(b.city) === normalize(listing.city)) -
      Number(normalize(a.city) === normalize(listing.city))).slice(0, 3);
  if (!related.length) return null;
  return <View style={st.stack}>
    <PanelTitle title="Related services" subtitle="More approved services in a similar category." />
    {related.map(other => <ListingCard key={other.id} listing={other} onOpen={() => onOpen(other)} />)}
  </View>;
}
const styles = StyleSheet.create({
  container: { gap: 12, minWidth: 0 },
  header: { paddingTop: 4, gap: 8 },
  eyebrow: { color: colors.goldDark, fontSize: 11, letterSpacing: 1.45, fontWeight: '800' },
  desktopToolbar: { flexDirection: 'row', alignItems: 'center', gap: 17, minWidth: 0 },
  raisedToolbar: { position: 'relative', zIndex: 4 },
  mobileToolbar: { gap: 12 },
  desktopSearch: { flex: 4, minWidth: 280 },
  desktopFilters: { flex: 5 },
  searchBox: { borderWidth: 1, borderColor: colors.borderMedium, backgroundColor: colors.surfaceCard, borderRadius: 12,
    minHeight: 50, flexDirection: 'row', alignItems: 'center', paddingLeft: 14, paddingRight: 4, gap: 9 },
  input: { flex: 1, minWidth: 0, height: 46, fontSize: 14, color: colors.textPrimary },
  filters: { flexDirection: 'row', alignItems: 'center', gap: 8, minWidth: 0 },
  filterScroll: { flex: 1, minWidth: 0, flexGrow: 1 },
  filterContent: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 2, paddingRight: 4 },
  choicePanel: { maxWidth: 510, width: '100%', alignSelf: 'flex-end', borderWidth: 1, borderColor: colors.borderMedium,
    borderRadius: 15, overflow: 'hidden', backgroundColor: colors.surfaceCard },
  choicePopover: { position: 'absolute', top: '100%', right: 48, marginTop: 8, width: 365, alignSelf: 'auto',
    elevation: 5, shadowColor: legacyColorValues["palette-legacy-9d46466d1d"], shadowOffset: {width: 0, height: 10}, shadowOpacity: 0.13, shadowRadius: 16 },
  choiceHeader: { paddingLeft: 12, paddingRight: 7, paddingVertical: 7, flexDirection: 'row', alignItems: 'center',
    borderBottomWidth: 1, borderColor: colors.borderMedium },
  choiceHeading: { flex: 1, minWidth: 0, gap: 2 },
  choiceTitle: { fontFamily: typography.serif, fontSize: 20, color: colors.wineDark },
  choiceScroll: { maxHeight: 246 },
  pill: { minHeight: 44, borderRadius: 24, borderWidth: 1, borderColor: colors.borderMedium, paddingHorizontal: 14,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, backgroundColor: colors.surfaceCard },
  pillSelected: { borderColor: colors.primary, backgroundColor: colors.blushLight },
  pillText: { fontSize: 12, color: colors.wineDark, fontWeight: '700' },
  icon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  resultsLine: { minHeight: 31, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  reset: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 5 },
  resetText: { fontSize: 12, color: colors.primary, fontWeight: '700', textDecorationLine: 'underline' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  single: { width: '100%' },
});
