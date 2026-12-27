import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Stack, useFocusEffect } from 'expo-router';
import { SafeAreaView, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { ArrowLeft, Bell, Bookmark, House, Sparkles, Store, UserRound } from 'lucide-react-native';
import type { Category, Listing, PlannerBrief, ServiceRequest, WeddingFunctionId } from '../../../vellure-backend/local-pilot/models';
import { colors, typography } from '../../constants/theme';
import { customerPilot, errorText } from '../../services/marketplacePilot';
import { ScreenHeader } from '../ui/LuxuryLayout';
import { ListingCard, ListingDetail } from './PilotCatalog';
import { MotionPanel, Note, PanelTitle, PilotButton, st } from './PilotControls';
import { Planner } from './PilotPlanner';
import { RequestForm, RequestsInbox, RequestWorkspace } from './PilotRequests';

import { functionNames, startWedding, type WeddingItinerary } from './WeddingJourney';

import { initialPreferences, MarketplaceHome, MarketplaceProfile, type MarketplacePreferences, type RequestView } from './MarketplaceHome';
import { RelatedVendorListings, VendorDirectory } from './VendorDirectory';
import { EventWorkspace } from './EventWorkspace';
import { VellureButton } from '../ui/VellureControls';

type MainTab = 'explore' | 'planner' | 'vendors' | 'profile';
type ReturnPage = 'explore' | 'planner' | 'vendors' | 'saved';
type Page = MainTab | 'listing' | 'inbox' | 'request' | 'saved' | 'event-tools';

const tabs = [
  { page: 'explore', label: 'Home', Icon: House }, { page: 'planner', label: 'AI', Icon: Sparkles },
  { page: 'vendors', label: 'Vendors', Icon: Store }, { page: 'profile', label: 'Profile', Icon: UserRound },
] as const;
const PREF_KEY = 'vellure-local-marketplace-preferences';
const SAVE_KEY = 'vellure-local-marketplace-saved-listings';

function StaticPanel({ children }: { children: React.ReactNode }) { return <View style={styles.body}>{children}</View>; }

function readSettings(): { profile: MarketplacePreferences; saved: string[] } {
  try {
    if (typeof window === 'undefined') return { profile: initialPreferences, saved: [] };
    const profile: unknown = JSON.parse(window.localStorage.getItem(PREF_KEY) ?? 'null');
    const saved: unknown = JSON.parse(window.localStorage.getItem(SAVE_KEY) ?? '[]');
    return {
      profile: profile && typeof profile === 'object' && 'name' in profile && typeof profile.name === 'string' &&
        'city' in profile && typeof profile.city === 'string' && 'motion' in profile && typeof profile.motion === 'boolean'
        ? { name: profile.name.slice(0, 70), city: profile.city.slice(0, 80), motion: profile.motion } : initialPreferences,
      saved: Array.isArray(saved) ? saved.filter((id): id is string => typeof id === 'string') : [],
    };
  } catch { return { profile: initialPreferences, saved: [] }; }
}
const storeSetting = (key: string, value: unknown) => {
  try { if (typeof window !== 'undefined') window.localStorage.setItem(key, JSON.stringify(value)); } catch { /* Local draft stays usable in memory. */ }
};

export function CustomerMarketplace() {
  const [page, setPage] = useState<Page>('explore');
  const [returnTo, setReturnTo] = useState<ReturnPage>('explore');
  const [requestView, setRequestView] = useState<RequestView>('all');
  const [inboxReturn, setInboxReturn] = useState<'explore' | 'profile'>('explore');
  const [profile, setProfile] = useState(initialPreferences);
  const [saved, setSaved] = useState<string[]>([]);
  const [vendorVisited, setVendorVisited] = useState(false);
  const [guidedEntry, setGuidedEntry] = useState(0);
  const [plannerVisited, setPlannerVisited] = useState(false);
  const [eventReturn, setEventReturn] = useState<'explore' | 'profile'>('profile');
  const scrollRef = useRef<ScrollView>(null);
  const [token, setToken] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [listings, setListings] = useState<Listing[]>([]);
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [group, setGroup] = useState<string | null>(null);
  const [chosenCategory, setChosenCategory] = useState<string | null>(null);
  const [wedding, setWedding] = useState<WeddingItinerary>(startWedding);
  const [browseFunction, setBrowseFunction] = useState<WeddingFunctionId | null>(null);
  const [listing, setListing] = useState<Listing | null>(null);
  const [activeRequest, setActiveRequest] = useState<string | null>(null);
  const [brief, setBrief] = useState<PlannerBrief>({});
  const [problem, setProblem] = useState<string | null>(null);
  const [activity, setActivity] = useState(false);
  const inflight = useRef(false);
  const pollRevision = useRef(0);
  const request = requests.find((item) => item.id === activeRequest);

  const run = useCallback((task: () => Promise<void>) => {
    if (inflight.current) return;
    inflight.current = true;
    setActivity(true);
    setProblem(null);
    void task().catch((error: unknown) => setProblem(errorText(error))).finally(() => {
      inflight.current = false;
      setActivity(false);
    });
  }, []);

  const reloadCatalog = useCallback(async () => {
    const [newCategories, newListings] = await Promise.all([
      customerPilot.categories(), customerPilot.listings(),
    ]);
    setCategories(newCategories);
    setListings(newListings);
  }, []);

  const connect = useCallback(() => {
    run(async () => {
      await reloadCatalog();
      if (!token) setToken((await customerPilot.session()).token);
    });
  }, [run, reloadCatalog, token]);

  useEffect(() => {
    const { profile: prefs, saved: favorites } = readSettings();
    setProfile(prefs);
    setSaved(favorites);
    run(async () => {
      await reloadCatalog();
      const session = await customerPilot.session();
      setToken(session.token);
    });
  }, [run, reloadCatalog]);

  useFocusEffect(useCallback(() => {
    if (token && (page === 'explore' || page === 'vendors' || page === 'saved')) {
      void reloadCatalog().catch((error: unknown) => setProblem(errorText(error)));
    }
  }, [token, page, reloadCatalog]));

  useEffect(() => {
    if (!token || (page !== 'inbox' && page !== 'request')) return;
    let alive = true;
    let loading = false;
    const refresh = async () => {
      if (loading || inflight.current) return;
      loading = true;
      const revision = pollRevision.current;
      try {
        const current = await customerPilot.requests(token);
        if (alive && revision === pollRevision.current) setRequests(current);
      } catch (error) { if (alive) setProblem(errorText(error)); }
      finally { loading = false; }
    };
    void refresh();
    const timer = setInterval(() => { void refresh(); }, 2000);
    return () => { alive = false; clearInterval(timer); };
  }, [token, page]);

  const updateRequest = (next: ServiceRequest) => {
    pollRevision.current += 1;
    setRequests((old) => [next, ...old.filter((item) => item.id !== next.id)]);
  };
  const openListing = (item: Listing, from: ReturnPage) => {
    setReturnTo(from);
    setListing(item);
    setPage('listing');
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };
  const showCategory = (id: string) => {
    setChosenCategory(id);
    setBrowseFunction(null);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };
  const go = (next: Page) => {
    setProblem(null);
    if (next === 'vendors') setVendorVisited(true);
    if (next === 'planner') setPlannerVisited(true);
    setPage(next);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };
  const openInbox = (from: 'explore' | 'profile', view: RequestView = 'all') => {
    setInboxReturn(from); setRequestView(view); go('inbox');
  };
  const shownRequests = requests.filter((item) => requestView === 'all' ||
    (requestView === 'messages' && (item.status === 'accepted' || item.status === 'booked')) ||
    (requestView === 'bookings' && item.status === 'booked') ||
    (requestView === 'updates' && item.status !== 'pending') ||
    (requestView === 'payments' && item.payment !== null && item.payment !== undefined));
  const requestHeadings: Record<RequestView, string> = {
    all: '', messages: 'Vendor conversations', bookings: 'Confirmed bookings', payments: 'Simulated payments', updates: 'Vendor updates',
  };
  const openEventTools = (from: 'explore' | 'profile') => { setEventReturn(from); go('event-tools'); };
  const activeTab: MainTab = page === 'listing' ? (returnTo === 'saved' ? 'profile' : returnTo)
    : page === 'inbox' || page === 'request' ? inboxReturn
      : page === 'event-tools' ? eventReturn : page === 'saved' ? 'profile' : page;
  const selectTab = (tab: MainTab) => {
    if (tab === 'explore') { setChosenCategory(null); setGroup(null); setBrowseFunction(null); }
    go(tab);
  };
  const toggleSaved = (id: string) => {
    const next = saved.includes(id) ? saved.filter((item) => item !== id) : [...saved, id];
    setSaved(next);
    storeSetting(SAVE_KEY, next);
  };
  const chosen = categories.find((item) => item.id === chosenCategory);
  const occasionListings = chosen ? listings.filter(item => item.categoryId === chosen.id && item.status === 'approved') : [];
  const shownOccasionListings = occasionListings.filter(item => !browseFunction || item.functionIds?.includes(browseFunction));


  const { width } = useWindowDimensions();
  const wide = width >= 850;
  const Motion = profile.motion && page !== 'profile' ? MotionPanel : StaticPanel;
  const nav = (desktop: boolean) => <View style={desktop ? styles.desktopNav : styles.navigation}>
    {tabs.map(({ page: tab, label, Icon }) => {
      const active = activeTab === tab;
      return <VellureButton key={tab} style={[styles.tab, desktop && styles.desktopTab, active && styles.activeTab]}
        accessibilityRole="tab" accessibilityState={{ selected: active }} accessibilityLabel={label}
        onPress={() => selectTab(tab)}>
        <Icon size={desktop ? 16 : 19} strokeWidth={active ? 2.1 : 1.65} color={active ? colors.primary : colors.textSecondary} />
        <Text style={[styles.tabLabel, active && styles.activeLabel]}>{label}</Text>
      </VellureButton>;
    })}
  </View>;
  const back = (label: string, action: () => void, title?: string) => <View style={styles.backRow}>
    <VellureButton accessibilityLabel={label} style={styles.backButton} onPress={action}>
      <ArrowLeft size={20} strokeWidth={1.8} color={colors.primary} />
    </VellureButton>
    {title ? <Text style={styles.backLabel}>{title}</Text> : null}
  </View>;
  return <SafeAreaView style={styles.shell}>
    <Stack.Screen options={{ headerShown: false }} />
    <View style={styles.masthead}>
      <View style={[styles.mastheadInner, wide && styles.wideGutters]}>
        <VellureButton accessibilityLabel="Vellure home" onPress={() => selectTab('explore')} style={styles.brandButton}>
          <Text style={styles.brand}>Vellure<Text style={styles.wordmarkDot}>.</Text></Text>
        </VellureButton>
        {wide ? nav(true) : null}
        <VellureButton accessibilityLabel="Notifications" style={styles.bell} onPress={() => openInbox(activeTab === 'profile' ? 'profile' : 'explore', 'updates')}>
          <Bell size={20} strokeWidth={1.75} color={colors.primary} />
        </VellureButton>
      </View>
    </View>
    <ScrollView ref={scrollRef} style={styles.scroll} contentContainerStyle={styles.scrollContent}
      keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
    <View style={[styles.content, wide && styles.wideGutters, (page === 'listing' || page === 'request' || page === 'event-tools') && styles.reading]}>
    <View style={styles.body}>
      {problem ? <Note title="Local marketplace notice" tone="error">{problem}</Note> : null}
      {activity ? <Text style={st.noteBody} accessibilityLiveRegion="polite">Working with the local server…</Text> : null}
      {!token && !activity ? <PilotButton label="Connect to local server" onPress={connect} /> : null}
      {plannerVisited ? <View style={page === 'planner' ? undefined : styles.hidden}>
        <Planner categories={categories} token={token} busy={activity} run={run} onBrief={setBrief} wedding={wedding} onWedding={setWedding}
          onOpen={(item) => openListing(item, 'planner')}
          guidedEntry={guidedEntry}
          onNavigate={() => scrollRef.current?.scrollTo({ y: 0, animated: profile.motion })}
          onScrollToEnd={() => scrollRef.current?.scrollToEnd({ animated: profile.motion })} />
      </View> : null}
      {vendorVisited ? <View style={page === 'vendors' ? undefined : styles.hidden}>
        <VendorDirectory categories={categories} listings={listings} busy={activity} onRefresh={connect}
          onOpen={(item) => openListing(item, 'vendors')} />
      </View> : null}
      {page !== 'planner' && page !== 'vendors' ? <Motion key={page}>
        {page === 'explore' ? <>
          {!chosen ? <MarketplaceHome key={group ?? 'home'} categories={categories} listings={listings} group={group} homeCity={profile.city}
            onCategory={(item) => { if (item.selectable) showCategory(item.id); else { setGroup(item.id); scrollRef.current?.scrollTo({ y: 0, animated: false }); } }}
            onBack={() => { setGroup(categories.find((item) => item.id === group)?.parentId ?? null); scrollRef.current?.scrollTo({ y: 0, animated: false }); }}
            onPlan={() => go('planner')} onCreate={() => { setGuidedEntry((value) => value + 1); go('planner'); }} onRequests={(view) => openInbox('explore', view)}
            onOpen={(item) => openListing(item, 'explore')} /> :
            <View style={st.stack}>
              {back('Back to celebrations', () => { setChosenCategory(null); scrollRef.current?.scrollTo({ y: 0, animated: false }); })}
              <PanelTitle title={chosen.name} subtitle="Browse approved services with prices listed upfront." />
              {chosen.id === 'wedding' ? <View style={st.group}>
                <Text style={st.label}>Browse by wedding function</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator contentContainerStyle={styles.functionFilters}>
                  {([null, 'mehndi', 'ladies-sangeet', 'wedding', 'reception', 'engagement'] as const).map(id => {
                    const count = id ? occasionListings.filter(item => item.functionIds?.includes(id)).length : occasionListings.length;
                    const label = id ? functionNames[id] : 'All functions';
                    return <VellureButton key={id ?? 'all'} accessibilityLabel={label}
                      accessibilityRole="radio" accessibilityState={{ checked: browseFunction === id }} aria-checked={browseFunction === id} onPress={() => setBrowseFunction(id)}
                      style={[styles.functionFilter, browseFunction === id && styles.functionFilterOn]}>
                      <Text style={[styles.functionLabel, browseFunction === id && styles.functionLabelOn]}>{label}</Text>
                      <Text style={[styles.functionCount, browseFunction === id && styles.functionLabelOn]}>{count}</Text>
                    </VellureButton>;
                  })}
                </ScrollView>
              </View> : null}
              <Text style={st.noteBody} accessibilityLiveRegion="polite">{shownOccasionListings.length} {shownOccasionListings.length === 1 ? 'service' : 'services'}</Text>
              {!shownOccasionListings.length && !activity ? <Note title="No services listed yet">{browseFunction ? 'Try another function or browse all wedding services.' : 'No vendor has an approved listing for this occasion yet.'}</Note> : null}
              <View style={styles.occasionResults}>{shownOccasionListings.map((item) =>
                <View key={item.id} style={wide ? styles.occasionResultWide : styles.occasionResult}>
                  <ListingCard listing={item} onOpen={() => openListing(item, 'explore')} />
                </View>)}</View>
            </View>}
        </> : null}
        {page === 'listing' && listing ? <>
          {back('Back to results', () => go(returnTo), 'Service details')}
          <ListingDetail listing={listing} />
          <VellureButton accessibilityLabel={saved.includes(listing.id) ? 'Remove from saved services' : 'Save this service'}
            style={styles.saveAction} onPress={() => toggleSaved(listing.id)}>
            <Bookmark size={16} strokeWidth={1.65} color={colors.primary}
              fill={saved.includes(listing.id) ? colors.primary : 'none'} />
            <Text style={styles.backLabel}>{saved.includes(listing.id) ? 'Saved service' : 'Save this service'}</Text>
          </VellureButton>
          <RequestForm key={listing.id} listing={listing} token={token} busy={activity} run={run} brief={brief} wedding={listing.categoryId === 'wedding' ? wedding : undefined}
            initialFunction={returnTo === 'explore' ? browseFunction : null}
            onRequested={(next) => {
              updateRequest(next);
              setInboxReturn(returnTo === 'saved' ? 'profile' : 'explore');
              setRequestView('all');
              setActiveRequest(next.id);
              go('request');
            }} />
          <RelatedVendorListings listing={listing} listings={listings} onOpen={(item) => openListing(item, returnTo)} />
        </> : null}
        {page === 'profile' ? <>
          <MarketplaceProfile value={profile} onSave={(next) => { setProfile(next); storeSetting(PREF_KEY, next); }}
            onRequests={() => openInbox('profile')} onSaved={() => go('saved')} onEvent={() => openEventTools('profile')} />
        </> : null}
        {page === 'saved' ? <>
          {back('Back to profile', () => go('profile'))}
          <PanelTitle title="Saved services" />
          {listings.filter((item) => saved.includes(item.id)).map((item) =>
            <ListingCard key={item.id} listing={item} onOpen={() => openListing(item, 'saved')} />)}
          {!listings.some((item) => saved.includes(item.id)) ? <Note title="No saved services">Save an approved listing to find it here.</Note> : null}
        </> : null}
        {page === 'event-tools' ? <>
          {back(eventReturn === 'profile' ? 'Back to profile' : 'Back to home', () => go(eventReturn))}
          <EventWorkspace city={profile.city} />
        </> : null}
        {page === 'inbox' ? <>
          {back(inboxReturn === 'profile' ? 'Back to profile' : 'Back to home', () => go(inboxReturn))}
          {requestHeadings[requestView] ? <PanelTitle title={requestHeadings[requestView]} /> : null}
          <RequestsInbox requests={shownRequests} onOpen={(id) => { setActiveRequest(id); go('request'); }} />
        </> : null}
        {page === 'request' && request && token ? <>
          {back('Back to requests', () => go('inbox'), 'Request details')}
          <RequestWorkspace key={request.id} request={request} token={token} busy={activity} run={run} onUpdate={updateRequest} />
        </> : null}
      </Motion> : null}
    </View>
    </View>
    </ScrollView>
    {!wide ? <View style={styles.rail}>{nav(false)}</View> : null}
  </SafeAreaView>;
}
const styles = StyleSheet.create({
  functionFilters: { flexDirection: 'row', gap: 8, paddingBottom: 6, paddingRight: 3 },
  functionFilter: { minHeight: 44, paddingHorizontal: 13, gap: 7, flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.surfaceCard, borderColor: colors.borderMedium, borderWidth: 1, borderRadius: 22 },
  functionFilterOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  functionLabel: { color: colors.wineDark, fontSize: 13, fontWeight: '700' },
  functionCount: { color: colors.textSecondary, fontSize: 11, fontVariant: ['tabular-nums'] },
  functionLabelOn: { color: colors.textInverse },
  occasionResults: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  occasionResult: { width: '100%' },
  occasionResultWide: { width: '32%' },
  shell: { flex: 1, backgroundColor: colors.cream },
  masthead: { borderBottomColor: colors.borderLight, borderBottomWidth: 1, backgroundColor: colors.surfaceCard },
  mastheadInner: { maxWidth: 1220, width: '100%', alignSelf: 'center', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18, minHeight: 65, gap: 10 },
  wideGutters: { paddingHorizontal: 36 },
  brandButton: { minHeight: 44, justifyContent: 'center', alignItems: 'flex-start', paddingRight: 12 },
  brand: { color: colors.wineDark, fontFamily: typography.serif, fontSize: 33, lineHeight: 41, letterSpacing: -1.45 },
  wordmarkDot: { color: colors.goldDark },
  scroll: { flex: 1 },
  scrollContent: { flexGrow: 1, paddingBottom: 40 },
  content: { width: '100%', maxWidth: 1220, alignSelf: 'center', paddingHorizontal: 18, paddingTop: 22 },
  reading: { maxWidth: 880 },
  bell: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.blushLight, alignItems: 'center', justifyContent: 'center' },
  rail: { borderTopColor: colors.borderLight, borderTopWidth: 1, backgroundColor: colors.surfaceCard },
  navigation: { width: '100%', maxWidth: 620, alignSelf: 'center', flexDirection: 'row', paddingHorizontal: 10, paddingVertical: 5, gap: 4 },
  desktopNav: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  tab: { flex: 1, minHeight: 49, gap: 4, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  desktopTab: { flex: undefined, flexGrow: 0, flexShrink: 0, flexBasis: 'auto', width: 94, flexDirection: 'row', minHeight: 40, paddingHorizontal: 8, gap: 7 },
  activeTab: { backgroundColor: colors.blushLight },
  tabLabel: { color: colors.textSecondary, fontSize: 12, fontWeight: '600' },
  activeLabel: { color: colors.primary, fontWeight: '800' },
  body: { gap: 14 },
  hidden: { display: 'none' },
  backRow: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 11 },
  backButton: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.borderMedium, backgroundColor: colors.surfaceCard },
  saveAction: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 11, gap: 7, minHeight: 44 },
  backLabel: { color: colors.textSecondary, fontSize: 13, fontWeight: '600' },
});
