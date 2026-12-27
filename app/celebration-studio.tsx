import { VellureCityField } from '../components/ui/VellureCityField';
import { VellureDateField } from '../components/ui/VellureDateField';
import { legacyColorValues } from '../design-system/colors.generated';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Image,
  ImageSourcePropType,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  Compass,
  Flower2,
  Heart,
  House,
  Info,
  MapPin,
  Music2,
  Sparkles,
  UserRound,
  Utensils,
  X,
} from 'lucide-react-native';
import { colors, shadows, typography } from '../constants/theme';
import {
  CelebrationStudioState,
  CelebrationStudioVariant,
  loadCelebrationStudioState,
  saveCelebrationStudioState,
} from '../services/celebrationStudioStore';

type ScreenView = 'home' | 'detail' | 'saved' | 'explore' | 'more';
type Sheet = 'brief' | 'swap' | 'request' | 'ready' | null;
type DetailTab = 'included' | 'partners' | 'costs' | 'day';

type PackageOption = {
  id: string;
  name: string;
  short: string;
  tag: string;
  image: ImageSourcePropType;
  prices: number[];
  description: string;
  why: string;
  partners: string[];
};

const serviceNames = ['Catering', 'Decor & lighting', 'Photography', 'Live music'];
const serviceDescriptions = [
  'Seasonal dinner menu, welcome drinks and service team.',
  'Floral ceremony stage, entrance styling and ambient lighting.',
  'Event photography, edited gallery and couple portraits.',
  'Acoustic performance, microphones and compact sound setup.',
];
const serviceIcons = [Utensils, Flower2, Camera, Music2];
const partnerOptions = [
  ['The Table Collective', 'Gathering Kitchen', 'Feast Atelier'],
  ['Petal & Stem', 'Botanical House', 'The Scene Studio'],
  ['Daylight Stories', 'Frame & Folio', 'Afterglow Films'],
  ['Acoustic Circle', 'Live Assembly', 'The Evening Trio'],
];

const packageOptions: PackageOption[] = [
  {
    id: 'essential',
    name: 'Garden Essential',
    short: 'Essential',
    tag: 'Most budget-friendly',
    image: require('../assets/images/celebrations/engagement.jpg'),
    prices: [136000, 72000, 48000, 24000],
    description: 'Seasonal flowers, warm hospitality and all your essentials.',
    why: 'Simple florals leave more room for the food and live music you asked for.',
    partners: ['The Table Collective', 'Petal & Stem', 'Daylight Stories', 'Acoustic Circle'],
  },
  {
    id: 'signature',
    name: 'Botanical Signature',
    short: 'Signature',
    tag: 'Closest to your brief',
    image: require('../assets/images/celebrations/wedding.jpg'),
    prices: [145000, 88000, 65000, 22000],
    description: 'Layered florals, thoughtful dining and editorial photography.',
    why: 'More room for florals and photography, with a protected reserve.',
    partners: ['Gathering Kitchen', 'Botanical House', 'Frame & Folio', 'Acoustic Circle'],
  },
  {
    id: 'evening',
    name: 'The Evening Edit',
    short: 'Statement',
    tag: 'A little more dramatic',
    image: require('../assets/images/celebrations/reception.jpg'),
    prices: [166000, 104000, 70000, 32000],
    description: 'Statement styling, a richer menu and a bigger performance.',
    why: 'A premium production direction. Review the extra cost before choosing.',
    partners: ['Feast Atelier', 'The Scene Studio', 'Afterglow Films', 'Live Assembly'],
  },
];

const variantMeta: Array<{ id: CelebrationStudioVariant; label: string; number: string }> = [
  { id: 'concierge', label: 'Concierge', number: '01' },
  { id: 'stories', label: 'Stories', number: '02' },
  { id: 'compare', label: 'Compare', number: '03' },
  { id: 'builder', label: 'Builder', number: '04' },
  { id: 'journey', label: 'Journey', number: '05' },
];

const palette: Record<CelebrationStudioVariant, { accent: string; soft: string; tint: string }> = {
  concierge: { accent: legacyColorValues["palette-legacy-43fbaf2362"], soft: legacyColorValues["palette-legacy-ebb2a9d3d7"], tint: legacyColorValues["palette-legacy-2ef3e4be99"] },
  stories: { accent: legacyColorValues["palette-legacy-3867e6e5b7"], soft: legacyColorValues["palette-legacy-351592c973"], tint: legacyColorValues["palette-legacy-c5779ae4e3"] },
  compare: { accent: legacyColorValues["palette-legacy-7bc15c113c"], soft: legacyColorValues["palette-legacy-255f1ed2ea"], tint: legacyColorValues["palette-legacy-48ebae0e34"] },
  builder: { accent: legacyColorValues["palette-legacy-0a1103448b"], soft: legacyColorValues["palette-legacy-35c759f8a3"], tint: legacyColorValues["palette-legacy-973e8699d8"] },
  journey: { accent: legacyColorValues["palette-legacy-99906b0b9c"], soft: legacyColorValues["palette-legacy-300bb65779"], tint: legacyColorValues["palette-legacy-de51c40edd"] },
};

const rupees = (value: number) => `₹${Math.round(value).toLocaleString('en-IN')}`;

export default function CelebrationStudioScreen() {
  const [studio, setStudio] = useState<CelebrationStudioState>(() => loadCelebrationStudioState());
  const [view, setView] = useState<ScreenView>('home');
  const [sheet, setSheet] = useState<Sheet>(null);
  const [detailTab, setDetailTab] = useState<DetailTab>('included');
  const [swapIndex, setSwapIndex] = useState(0);
  const [notice, setNotice] = useState('');
  const [draftCity, setDraftCity] = useState(studio.city);
  const [draftGuests, setDraftGuests] = useState(String(studio.guests));
  const [draftBudget, setDraftBudget] = useState(String(studio.budget));
  const [draftDate, setDraftDate] = useState(studio.date);
  const [draftServices, setDraftServices] = useState(studio.selectedServices);

  const theme = palette[studio.variant];
  const selectedPackage = packageOptions.find((item) => item.id === studio.packageId) || packageOptions[1];

  useEffect(() => saveCelebrationStudioState(studio), [studio]);

  const servicePrice = (pkg: PackageOption, index: number) => {
    const swap = studio.partnerSwaps[`${pkg.id}-${index}`] || 0;
    return Math.round(pkg.prices[index] * (1 + swap * 0.05));
  };

  const packageTotal = (pkg: PackageOption) => {
    const subtotal = studio.selectedServices.reduce((sum, selected, index) => selected ? sum + servicePrice(pkg, index) : sum, 0);
    return subtotal + (subtotal ? 16000 : 0) + studio.budget * 0.08;
  };

  const update = (values: Partial<CelebrationStudioState>) => setStudio((current) => ({ ...current, ...values }));
  const openPackage = (id: string) => {
    update({ packageId: id });
    setDetailTab('included');
    setView('detail');
    setNotice('');
  };
  const toggleSaved = (id: string) => {
    const saved = studio.saved.includes(id) ? studio.saved.filter((item) => item !== id) : [...studio.saved, id];
    update({ saved });
    setNotice(saved.includes(id) ? 'Saved to your shortlist.' : 'Removed from saved packages.');
  };
  const openBrief = () => {
    setDraftCity(studio.city);
    setDraftGuests(String(studio.guests));
    setDraftBudget(String(studio.budget));
    setDraftDate(studio.date);
    setDraftServices([...studio.selectedServices]);
    setSheet('brief');
  };
  const applyBrief = () => {
    if (!draftServices.some(Boolean)) {
      setNotice('Choose at least one service for your plan.');
      return;
    }
    update({
      city: draftCity.trim() || 'Patiala',
      guests: Math.max(10, Number(draftGuests) || 150),
      budget: Math.max(50000, Number(draftBudget) || 400000),
      date: draftDate || '2027-02-14',
      selectedServices: draftServices,
    });
    setSheet(null);
    setNotice('Your sample packages reflect the updated brief.');
  };

  const content = useMemo(() => {
    if (view === 'detail') return renderDetail();
    if (view === 'saved') return renderSaved();
    if (view === 'explore') return renderExplore();
    if (view === 'more') return renderMore();
    if (studio.variant === 'stories') return renderStories();
    if (studio.variant === 'compare') return renderCompare();
    if (studio.variant === 'builder') return renderBuilder();
    if (studio.variant === 'journey') return renderJourney();
    return renderConcierge();
  }, [view, studio, detailTab, theme]);

  function renderHeader() {
    return (
      <>
        <View style={styles.topBar}>
          {view === 'detail' ? (
            <CircleButton label="Back to packages" onPress={() => setView('home')}>
              <ArrowLeft size={19} color={theme.accent} />
            </CircleButton>
          ) : (
            <Text style={[styles.wordmark, { color: theme.accent }]}>Vellure</Text>
          )}
          {view === 'detail' ? <Text style={styles.topLabel}>Package details</Text> : null}
          {view === 'detail' ? (
            <CircleButton label="Save package" onPress={() => toggleSaved(selectedPackage.id)}>
              <Heart size={19} color={theme.accent} fill={studio.saved.includes(selectedPackage.id) ? theme.accent : 'transparent'} />
            </CircleButton>
          ) : (
            <Pressable onPress={openBrief} style={styles.locationChip} accessibilityRole="button">
              <MapPin size={14} color={theme.accent} />
              <Text style={[styles.locationText, { color: theme.accent }]}>{studio.city}</Text>
              <ChevronDown size={14} color={theme.accent} />
            </Pressable>
          )}
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.variantPicker}>
          {variantMeta.map((item) => {
            const active = studio.variant === item.id;
            return (
              <Pressable
                key={item.id}
                onPress={() => { update({ variant: item.id }); setView('home'); setNotice(''); }}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={[styles.variantChip, active && { backgroundColor: theme.accent, borderColor: theme.accent }]}
              >
                <Text style={[styles.variantNumber, active && styles.variantActiveText]}>{item.number}</Text>
                <Text style={[styles.variantLabel, active && styles.variantActiveText]}>{item.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </>
    );
  }

  function renderSummary() {
    return (
      <View style={styles.summaryRow}>
        <Chip text={`${studio.guests} guests`} accent={theme.accent} soft={theme.soft} />
        <Chip text={studio.city} accent={theme.accent} soft={theme.soft} />
        <Chip text={`${rupees(studio.budget)} budget`} accent={theme.accent} soft={theme.soft} />
      </View>
    );
  }

  function renderBudgetBadge(pkg: PackageOption) {
    const total = packageTotal(pkg);
    const fits = total <= studio.budget;
    return (
      <View style={[styles.budgetBadge, { backgroundColor: fits ? legacyColorValues["palette-legacy-f357f6ed5c"] : legacyColorValues["palette-legacy-f21f4051ae"] }]}>
        <Text style={[styles.budgetBadgeText, { color: fits ? legacyColorValues["palette-legacy-f9fa30e29c"] : legacyColorValues["palette-legacy-6ff50f3a51"] }]}>
          {fits ? `${rupees(studio.budget - total)} room in budget` : `${rupees(total - studio.budget)} over budget`}
        </Text>
      </View>
    );
  }

  function renderPackageCard(pkg: PackageOption) {
    return (
      <View style={styles.packageCard}>
        <View>
          <Image source={pkg.image} style={styles.packageImage} />
          <Pressable onPress={() => toggleSaved(pkg.id)} style={styles.imageHeart} accessibilityLabel={`Save ${pkg.name}`}>
            <Heart size={18} color={theme.accent} fill={studio.saved.includes(pkg.id) ? theme.accent : 'transparent'} />
          </Pressable>
        </View>
        <View style={styles.packageCopy}>
          <Chip text={pkg.tag} accent={theme.accent} soft={theme.soft} icon />
          <Text style={styles.cardTitle}>{pkg.name}</Text>
          <Text style={styles.bodyMuted}>{pkg.description}</Text>
          <View style={styles.priceRow}>
            <Text style={styles.price}>{rupees(packageTotal(pkg))}</Text>
            <Text style={styles.smallMuted}>{studio.selectedServices.filter(Boolean).length} services</Text>
          </View>
          {renderBudgetBadge(pkg)}
          <PrimaryButton text="See package details" accent={theme.accent} onPress={() => openPackage(pkg.id)} />
        </View>
      </View>
    );
  }

  function renderMiniPackage(pkg: PackageOption) {
    return (
      <Pressable onPress={() => openPackage(pkg.id)} style={styles.miniPackage} accessibilityRole="button">
        <Image source={pkg.image} style={styles.miniImage} />
        <View style={styles.flex}>
          <Text style={styles.miniTitle}>{pkg.name}</Text>
          <Text style={styles.smallMuted}>{rupees(packageTotal(pkg))} · {packageTotal(pkg) <= studio.budget ? 'within budget' : 'over budget'}</Text>
        </View>
        <ArrowRight size={18} color={theme.accent} />
      </Pressable>
    );
  }

  function renderConcierge() {
    return (
      <>
        <Kicker text="Your AI celebration planner" color={theme.accent} />
        <Text style={styles.heroTitle}>A beautiful plan.{`\n`}Made for your people.</Text>
        <View style={[styles.conversation, { backgroundColor: theme.accent }]}>
          <View style={styles.conversationTitle}><Sparkles size={15} color={legacyColorValues["palette-legacy-f88b4476dc"]} /><Text style={styles.conversationKicker}>YOUR EVENT CONCIERGE</Text></View>
          <Text style={styles.conversationText}>“An outdoor engagement in {studio.city}, for {studio.guests} guests. Budget {rupees(studio.budget)}.”</Text>
          <Pressable onPress={openBrief}><Text style={styles.conversationAction}>Refine my brief  ↗</Text></Pressable>
        </View>
        {renderSummary()}
        <View style={styles.sectionHeading}><Text style={styles.sectionTitle}>Your closest match</Text><Text style={styles.smallMuted}>3 ideas</Text></View>
        {renderPackageCard(packageOptions[1])}
        <AiNote color={theme.accent} soft={theme.soft} text={`${packageOptions[1].why} ${packageTotal(packageOptions[1]) <= studio.budget ? 'This option fits your current budget.' : 'This option currently exceeds your budget.'}`} />
        <Kicker text="Two other directions" color={theme.accent} />
        {renderMiniPackage(packageOptions[0])}
        {renderMiniPackage(packageOptions[2])}
      </>
    );
  }

  function renderStories() {
    const shown = studio.budgetOnly ? packageOptions.filter((pkg) => packageTotal(pkg) <= studio.budget) : packageOptions;
    return (
      <>
        <View style={styles.editorialHero}>
          <Image source={packageOptions[1].image} style={styles.editorialImage} />
          <View style={styles.editorialShade} />
          <View style={styles.editorialCopy}>
            <Text style={styles.editorialKicker}>THE CELEBRATION EDIT</Text>
            <Text style={styles.editorialTitle}>Your day.{`\n`}Your kind of beautiful.</Text>
          </View>
        </View>
        <View style={styles.sectionHeading}>
          <Text style={styles.sectionTitle}>Find your feeling.</Text>
          <Pressable onPress={openBrief}><Text style={[styles.textAction, { color: theme.accent }]}>Edit brief</Text></Pressable>
        </View>
        <Text style={styles.lead}>Three thoughtful directions for your engagement.</Text>
        {renderSummary()}
        <View style={styles.sectionHeading}>
          <Text style={styles.smallMuted}>{studio.budgetOnly ? 'Within your budget' : 'The whole collection'}</Text>
          <Pressable onPress={() => update({ budgetOnly: !studio.budgetOnly })} style={[styles.filterButton, { backgroundColor: theme.soft }]}>
            <Text style={[styles.filterText, { color: theme.accent }]}>{studio.budgetOnly ? 'Show all' : 'Budget fits'}</Text>
          </Pressable>
        </View>
        {shown.map((pkg, index) => (
          <Pressable key={pkg.id} onPress={() => openPackage(pkg.id)} style={styles.storyCard}>
            <Image source={pkg.image} style={styles.storyImage} />
            <View style={styles.storyCopy}>
              <Kicker text={['THE GARDEN EDIT', 'THE BOTANICAL EDIT', 'THE EVENING EDIT'][index]} color={theme.accent} />
              <Text style={styles.storyTitle}>{pkg.name}</Text>
              <Text style={styles.money}>{rupees(packageTotal(pkg))}</Text>
              <Text style={styles.smallMuted}>{packageTotal(pkg) <= studio.budget ? 'Within your budget' : 'Above your budget'}</Text>
              <Text style={[styles.textAction, { color: theme.accent }]}>Explore story  →</Text>
            </View>
          </Pressable>
        ))}
        <AiNote color={theme.accent} soft={theme.soft} text="Your style leads. Review inclusions and partners before choosing a direction." />
      </>
    );
  }

  function renderCompare() {
    const comparePackage = packageOptions.find((pkg) => pkg.id === studio.compareId && pkg.id !== selectedPackage.id)
      || packageOptions.find((pkg) => pkg.id !== selectedPackage.id)!;
    return (
      <>
        <Kicker text="Fewer choices. Clearer answers." color={theme.accent} />
        <Text style={styles.heroTitle}>Which package{`\n`}feels right for you?</Text>
        {renderSummary()}
        <View style={styles.segmented}>
          {packageOptions.map((pkg) => (
            <Pressable key={pkg.id} onPress={() => update({ packageId: pkg.id, compareId: pkg.id === studio.compareId ? (packageOptions.find((item) => item.id !== pkg.id)?.id || 'essential') : studio.compareId })} style={[styles.segment, studio.packageId === pkg.id && { backgroundColor: theme.accent }]}>
              <Text style={[styles.segmentText, studio.packageId === pkg.id && styles.variantActiveText]}>{pkg.short}</Text>
            </Pressable>
          ))}
        </View>
        <View style={[styles.compareHero, { backgroundColor: theme.soft }]}>
          <Chip text={selectedPackage.tag} accent={theme.accent} soft={legacyColorValues["palette-legacy-f2074b6cef"]} />
          <Text style={styles.sectionTitle}>{selectedPackage.name}</Text>
          <Text style={styles.price}>{rupees(packageTotal(selectedPackage))}</Text>
          <Text style={styles.smallMuted}>Estimate with fees allowance & reserve</Text>
          {renderBudgetBadge(selectedPackage)}
        </View>
        <Text style={styles.fieldLabel}>Compare with</Text>
        <View style={styles.choiceRow}>
          {packageOptions.filter((pkg) => pkg.id !== selectedPackage.id).map((pkg) => (
            <Pressable key={pkg.id} onPress={() => update({ compareId: pkg.id })} style={[styles.choiceChip, studio.compareId === pkg.id && { borderColor: theme.accent, backgroundColor: theme.soft }]}>
              <Text style={[styles.choiceText, studio.compareId === pkg.id && { color: theme.accent }]}>{pkg.short}</Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.compareTable}>
          <View style={[styles.compareRow, styles.compareHeading]}><Text style={styles.compareLabel}>Same scope</Text><Text style={styles.compareCell}>{selectedPackage.short}</Text><Text style={styles.compareCell}>{comparePackage.short}</Text></View>
          {serviceNames.map((name, index) => studio.selectedServices[index] ? (
            <View key={name} style={styles.compareRow}><Text style={styles.compareLabel}>{name}</Text><Text style={styles.compareCell}>{rupees(servicePrice(selectedPackage, index))}</Text><Text style={styles.compareCell}>{rupees(servicePrice(comparePackage, index))}</Text></View>
          ) : null)}
          <View style={styles.compareRow}><Text style={styles.compareLabel}>Fees allowance</Text><Text style={styles.compareCell}>₹16,000</Text><Text style={styles.compareCell}>₹16,000</Text></View>
          <View style={styles.compareRow}><Text style={styles.compareLabel}>Reserve</Text><Text style={styles.compareCell}>{rupees(studio.budget * .08)}</Text><Text style={styles.compareCell}>{rupees(studio.budget * .08)}</Text></View>
          <View style={styles.compareRow}><Text style={[styles.compareLabel, styles.money]}>Total</Text><Text style={[styles.compareCell, styles.money]}>{rupees(packageTotal(selectedPackage))}</Text><Text style={[styles.compareCell, styles.money]}>{rupees(packageTotal(comparePackage))}</Text></View>
        </View>
        <AiNote color={theme.accent} soft={theme.soft} text={`${selectedPackage.name} is ${rupees(Math.abs(packageTotal(selectedPackage) - packageTotal(comparePackage)))} ${packageTotal(selectedPackage) >= packageTotal(comparePackage) ? 'more' : 'less'} than ${comparePackage.short}. ${selectedPackage.why}`} />
        <PrimaryButton text="Open full package" accent={theme.accent} onPress={() => openPackage(selectedPackage.id)} />
      </>
    );
  }

  function renderBuilder() {
    const total = packageTotal(selectedPackage);
    return (
      <>
        <Kicker text="Your celebration studio" color={theme.accent} />
        <Text style={styles.heroTitle}>Keep what you love.{`\n`}Make the rest yours.</Text>
        <View style={[styles.totalWell, { backgroundColor: theme.soft }]}>
          <Text style={styles.fieldLabel}>YOUR WORKING ESTIMATE</Text>
          <Text style={styles.price}>{rupees(total)}</Text>
          <View style={styles.track}><View style={[styles.trackFill, { backgroundColor: theme.accent, width: `${Math.min(100, total / studio.budget * 100)}%` }]} /></View>
          {renderBudgetBadge(selectedPackage)}
          <Text style={styles.smallMuted}>{studio.guests} guests · {rupees(studio.budget)} budget</Text>
        </View>
        <Text style={styles.fieldLabel}>Start with a direction</Text>
        <View style={styles.choiceRow}>
          {packageOptions.map((pkg) => <Pressable key={pkg.id} onPress={() => update({ packageId: pkg.id })} style={[styles.choiceChip, studio.packageId === pkg.id && { borderColor: theme.accent, backgroundColor: theme.soft }]}><Text style={[styles.choiceText, studio.packageId === pkg.id && { color: theme.accent }]}>{pkg.short}</Text></Pressable>)}
        </View>
        {serviceNames.map((name, index) => {
          const Icon = serviceIcons[index];
          const selected = studio.selectedServices[index];
          const partnerIndex = studio.partnerSwaps[`${selectedPackage.id}-${index}`] || 0;
          return (
            <View key={name} style={[styles.buildRow, !selected && styles.disabledRow]}>
              <View style={styles.buildTop}>
                <View style={styles.serviceName}><View style={[styles.serviceIcon, { backgroundColor: theme.soft }]}><Icon size={17} color={theme.accent} /></View><Text style={styles.buildTitle}>{name}</Text></View>
                <Switch value={selected} onValueChange={(value) => update({ selectedServices: studio.selectedServices.map((item, serviceIndex) => serviceIndex === index ? value : item) })} trackColor={{ false: legacyColorValues["palette-legacy-762a70222d"], true: theme.accent }} />
              </View>
              <View style={styles.buildBottom}><View><Text style={styles.money}>{rupees(servicePrice(selectedPackage, index))}</Text><Text style={styles.smallMuted}>{partnerOptions[index][partnerIndex]}</Text></View><Pressable onPress={() => { setSwapIndex(index); setSheet('swap'); }}><Text style={[styles.textAction, { color: theme.accent }]}>Swap</Text></Pressable></View>
            </View>
          );
        })}
        <View style={styles.costRow}><Text style={styles.bodyMuted}>Fees / tax allowance</Text><Text style={styles.money}>{studio.selectedServices.some(Boolean) ? '₹16,000' : '₹0'}</Text></View>
        <View style={styles.costRow}><Text style={styles.bodyMuted}>Protected reserve · 8%</Text><Text style={styles.money}>{rupees(studio.budget * .08)}</Text></View>
        <PrimaryButton text="Review my package" accent={theme.accent} onPress={() => openPackage(selectedPackage.id)} />
      </>
    );
  }

  function renderJourney() {
    const date = new Date(`${studio.date}T12:00:00`);
    const milestones = [
      { title: 'Shape your brief', subtitle: 'Your celebration starts here', body: <><Text style={styles.bodyMuted}>Outdoor engagement · {studio.guests} guests · {studio.city}</Text><Pressable onPress={openBrief}><Text style={[styles.textAction, { color: theme.accent }]}>Edit event brief</Text></Pressable></> },
      { title: 'Choose your direction', subtitle: selectedPackage.name, body: <>{renderMiniPackage(selectedPackage)}<Pressable onPress={() => openPackage(selectedPackage.id)}><Text style={[styles.textAction, { color: theme.accent }]}>Review inclusions and costs</Text></Pressable></> },
      { title: 'Meet your partners', subtitle: `${studio.selectedServices.filter(Boolean).length} sample specialists`, body: <Text style={styles.bodyMuted}>Shortlist sample profiles, compare planning estimates and confirm date availability directly before booking.</Text> },
      { title: 'Imagine the day', subtitle: 'A calm, flexible running order', body: renderTimeline() },
    ];
    return (
      <>
        <Kicker text="One day. One thoughtful plan." color={theme.accent} />
        <Text style={styles.heroTitle}>Watch your celebration{`\n`}come together.</Text>
        <View style={[styles.eventHeader, { backgroundColor: theme.soft }]}>
          <View style={[styles.dateTile, { backgroundColor: theme.accent }]}><Text style={styles.dateMonth}>{date.toLocaleDateString('en-IN', { month: 'short' }).toUpperCase()}</Text><Text style={styles.dateDay}>{date.getDate()}</Text></View>
          <View><Text style={styles.cardTitle}>Our engagement</Text><Text style={styles.smallMuted}>{studio.city} · {studio.guests} guests</Text><Text style={[styles.money, { color: theme.accent }]}>{rupees(studio.budget)} budget</Text></View>
        </View>
        {milestones.map((item, index) => {
          const active = studio.milestone === index;
          return (
            <View key={item.title} style={[styles.milestone, active && { borderColor: theme.accent }]}>
              <Pressable onPress={() => update({ milestone: active ? -1 : index })} style={styles.milestoneButton}>
                <View style={[styles.stepNumber, active && { backgroundColor: theme.accent }]}><Text style={[styles.stepNumberText, active && styles.variantActiveText]}>{index + 1}</Text></View>
                <View style={styles.flex}><Text style={styles.buildTitle}>{item.title}</Text><Text style={styles.smallMuted}>{item.subtitle}</Text></View>
                {active ? <ChevronUp size={18} color={theme.accent} /> : <ChevronDown size={18} color={colors.textMuted} />}
              </Pressable>
              {active ? <View style={styles.milestoneBody}>{item.body}</View> : null}
            </View>
          );
        })}
        <AiNote color={theme.accent} soft={theme.soft} text="This sample journey stays flexible until your partners confirm timing and availability." />
      </>
    );
  }

  function renderDetail() {
    return (
      <>
        <Image source={selectedPackage.image} style={styles.detailImage} />
        <Kicker text={selectedPackage.tag} color={theme.accent} />
        <Text style={styles.heroTitle}>{selectedPackage.name}</Text>
        <Text style={styles.lead}>{studio.guests} guests · {studio.city} · {studio.selectedServices.filter(Boolean).length} services</Text>
        <View style={styles.priceRow}><Text style={styles.price}>{rupees(packageTotal(selectedPackage))}</Text><Text style={styles.smallMuted}>Planning{`\n`}estimate</Text></View>
        {renderBudgetBadge(selectedPackage)}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.detailTabs}>
          {([['included', 'Included'], ['partners', 'Partners'], ['costs', 'Costs'], ['day', 'The day']] as const).map(([id, label]) => (
            <Pressable key={id} onPress={() => setDetailTab(id)} style={[styles.detailTab, detailTab === id && { backgroundColor: theme.accent }]}><Text style={[styles.detailTabText, detailTab === id && styles.variantActiveText]}>{label}</Text></Pressable>
          ))}
        </ScrollView>
        {detailTab === 'included' ? renderIncluded() : detailTab === 'partners' ? renderPartnerList() : detailTab === 'costs' ? renderCosts() : renderTimeline()}
        <AiNote color={theme.accent} soft={theme.soft} text={selectedPackage.why} />
        <View style={styles.stickyAction}>
          <View><Text style={styles.smallMuted}>Estimated total</Text><Text style={styles.priceSmall}>{rupees(packageTotal(selectedPackage))}</Text></View>
          <Pressable onPress={() => setSheet('request')} style={[styles.inlinePrimary, { backgroundColor: theme.accent }]}><Text style={styles.primaryText}>Review quote request</Text><ArrowRight size={16} color={legacyColorValues["palette-legacy-f2074b6cef"]} /></Pressable>
        </View>
      </>
    );
  }

  function renderIncluded() {
    return <View>{serviceNames.map((name, index) => studio.selectedServices[index] ? <View key={name} style={styles.includedRow}><View style={[styles.serviceIcon, { backgroundColor: theme.soft }]}>{React.createElement(serviceIcons[index], { size: 17, color: theme.accent })}</View><View style={styles.flex}><Text style={styles.buildTitle}>{name}</Text><Text style={styles.bodyMuted}>{serviceDescriptions[index]}</Text><Text style={styles.money}>{rupees(servicePrice(selectedPackage, index))}</Text></View></View> : null)}</View>;
  }

  function renderPartnerList() {
    return <View>{serviceNames.map((name, index) => studio.selectedServices[index] ? <View key={name} style={styles.partnerRow}><View><Text style={styles.fieldLabel}>{name.toUpperCase()}</Text><Text style={styles.partnerName}>{partnerOptions[index][studio.partnerSwaps[`${selectedPackage.id}-${index}`] || 0]}</Text><Text style={styles.smallMuted}>{studio.city} · sample profile · availability unconfirmed</Text></View><Pressable onPress={() => { setSwapIndex(index); setSheet('swap'); }}><Text style={[styles.textAction, { color: theme.accent }]}>Change</Text></Pressable></View> : null)}</View>;
  }

  function renderCosts() {
    return <View style={styles.costCard}>{serviceNames.map((name, index) => studio.selectedServices[index] ? <View key={name} style={styles.costRow}><Text style={styles.bodyMuted}>{name}</Text><Text style={styles.money}>{rupees(servicePrice(selectedPackage, index))}</Text></View> : null)}<View style={styles.costRow}><Text style={styles.bodyMuted}>Fees / tax allowance</Text><Text style={styles.money}>₹16,000</Text></View><View style={styles.costRow}><Text style={styles.bodyMuted}>Protected reserve · 8%</Text><Text style={styles.money}>{rupees(studio.budget * .08)}</Text></View><View style={[styles.costRow, styles.totalCost]}><Text style={styles.cardTitle}>Estimate</Text><Text style={styles.priceSmall}>{rupees(packageTotal(selectedPackage))}</Text></View></View>;
  }

  function renderTimeline() {
    const items = [['4:00 PM', 'Guests arrive & welcome drinks'], ['4:45 PM', 'Ring ceremony'], ['5:30 PM', 'Portraits & live acoustic set'], ['7:00 PM', 'Dinner under the lights']];
    return <View style={styles.timeline}>{items.map(([time, label], index) => <View key={time} style={styles.timelineRow}><View style={[styles.timelineDot, { backgroundColor: theme.accent }]} />{index < items.length - 1 ? <View style={styles.timelineLine} /> : null}<Text style={[styles.timelineTime, { color: theme.accent }]}>{time}</Text><Text style={styles.timelineLabel}>{label}</Text></View>)}</View>;
  }

  function renderSaved() {
    const saved = packageOptions.filter((pkg) => studio.saved.includes(pkg.id));
    return <><Kicker text="Your shortlist" color={theme.accent} /><Text style={styles.heroTitle}>Keep the ones{`\n`}that feel like you.</Text><Text style={styles.lead}>{saved.length ? `${saved.length} package direction${saved.length === 1 ? '' : 's'} saved.` : 'Your favourites will live here.'}</Text>{saved.length ? saved.map(renderMiniPackage) : <View style={styles.emptyCard}><Text style={styles.sectionTitle}>A little space{`\n`}for possibilities.</Text><Text style={styles.bodyMuted}>Open a package and tap the heart to save it.</Text><PrimaryButton text="Find my package" accent={theme.accent} onPress={() => setView('home')} /></View>}</>;
  }

  function renderExplore() {
    return <><Kicker text="Your potential partners" color={theme.accent} /><Text style={styles.heroTitle}>Meet your{`\n`}celebration team.</Text>{renderSummary()}{renderPartnerList()}<PrimaryButton text="Explore verified directory" accent={theme.accent} onPress={() => router.push('/(tabs)/vendors')} /></>;
  }

  function renderMore() {
    return <><Kicker text="Your event, at a glance" color={theme.accent} /><Text style={styles.heroTitle}>Let’s make it{`\n`}personal.</Text>{renderSummary()}<View style={styles.emptyCard}><Text style={styles.sectionTitle}>Outdoor engagement</Text><Text style={styles.bodyMuted}>{studio.date} · {studio.selectedServices.filter(Boolean).length} selected services</Text><PrimaryButton text="Edit event brief" accent={theme.accent} onPress={openBrief} /><Pressable onPress={() => setView('saved')} style={styles.secondaryButton}><Text style={[styles.secondaryText, { color: theme.accent }]}>See saved packages</Text></Pressable></View><AiNote color={theme.accent} soft={theme.soft} text="Interactive design concept. AI results and partner profiles are illustrative; requests are simulated." /></>;
  }

  function renderSheet() {
    return (
      <Modal visible={Boolean(sheet)} transparent animationType="slide" onRequestClose={() => setSheet(null)}>
        <View style={styles.modalOverlay}>
          <View style={styles.sheet}>
            <View style={styles.grab} />
            <Pressable onPress={() => setSheet(null)} style={styles.sheetClose} accessibilityLabel="Close"><X size={20} color={colors.textPrimary} /></Pressable>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.sheetContent}>
              {sheet === 'brief' ? <>
                <Kicker text="Your celebration brief" color={theme.accent} /><Text style={styles.heroTitle}>Make it your own.</Text>
                <VellureCityField label="City" value={draftCity} onChange={setDraftCity} />
                <View style={styles.fieldGrid}><Field label="Guests" value={draftGuests} onChangeText={setDraftGuests} keyboardType="numeric" /><Field label="Budget (₹)" value={draftBudget} onChangeText={setDraftBudget} keyboardType="numeric" /></View>
                <VellureDateField label="Event date" value={draftDate} onChange={setDraftDate} />
                <Text style={styles.buildTitle}>Only include what you need</Text>
                {serviceNames.map((name, index) => <Pressable key={name} onPress={() => setDraftServices((current) => current.map((item, itemIndex) => itemIndex === index ? !item : item))} style={styles.checkRow}><View style={[styles.checkbox, draftServices[index] && { backgroundColor: theme.accent, borderColor: theme.accent }]}>{draftServices[index] ? <Check size={14} color={legacyColorValues["palette-legacy-f2074b6cef"]} /> : null}</View><Text style={styles.bodyText}>{name}</Text></Pressable>)}
                <PrimaryButton text="Update my packages" accent={theme.accent} onPress={applyBrief} />
              </> : sheet === 'swap' ? <>
                <Kicker text={serviceNames[swapIndex]} color={theme.accent} /><Text style={styles.heroTitle}>Find your kind{`\n`}of partner.</Text><Text style={styles.lead}>Sample partners. Date availability and final pricing need confirmation.</Text>
                {partnerOptions[swapIndex].map((name, index) => <Pressable key={name} onPress={() => { update({ partnerSwaps: { ...studio.partnerSwaps, [`${selectedPackage.id}-${swapIndex}`]: index } }); setSheet(null); setNotice(`${name} selected as a sample partner.`); }} style={styles.vendorChoice}><View><Text style={styles.partnerName}>{name}</Text><Text style={styles.smallMuted}>{studio.city} · sample profile{index ? ` · +${index * 5}% estimate` : ''}</Text></View><ArrowRight size={18} color={theme.accent} /></Pressable>)}
              </> : sheet === 'request' ? <>
                <Kicker text="Review before requesting" color={theme.accent} /><Text style={styles.heroTitle}>One clear brief.{`\n`}A thoughtful next step.</Text>{renderSummary()}<Text style={styles.sectionTitle}>{selectedPackage.name}</Text>{serviceNames.map((name, index) => studio.selectedServices[index] ? <Text key={name} style={styles.reviewLine}>✓  {name}</Text> : null)}<View style={styles.costRow}><Text style={styles.cardTitle}>Estimate</Text><Text style={styles.priceSmall}>{rupees(packageTotal(selectedPackage))}</Text></View>{renderBudgetBadge(selectedPackage)}<AiNote color={theme.accent} soft={theme.soft} text="Demo preview only. Nothing is sent to real partners." /><PrimaryButton text="Prepare request preview" accent={theme.accent} onPress={() => setSheet('ready')} />
              </> : <>
                <View style={[styles.readyIcon, { backgroundColor: theme.soft }]}><Check size={24} color={theme.accent} /></View><Kicker text="Request preview ready" color={theme.accent} /><Text style={styles.heroTitle}>Everything they need.{`\n`}All in one brief.</Text><Text style={styles.lead}>Your event details, {studio.selectedServices.filter(Boolean).length} selected services and budget are ready to review.</Text><AiNote color={theme.accent} soft={theme.soft} text="No vendor message, booking or payment has been made." /><PrimaryButton text="Back to my plan" accent={theme.accent} onPress={() => { setSheet(null); setView('home'); }} />
              </>}
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  }

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.tint }]} edges={['top']}>
      <Stack.Screen options={{ headerShown: false }} />
      {renderHeader()}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {content}
        {notice ? <View style={[styles.toast, { backgroundColor: theme.accent }]}><Text style={styles.toastText}>{notice}</Text></View> : null}
        <View style={styles.disclaimer}><Info size={13} color={colors.textMuted} /><Text style={styles.disclaimerText}>Design concept · sample partners and planning estimates. Availability and final quotes are unconfirmed.</Text></View>
      </ScrollView>
      <View style={styles.bottomNav}>
        <NavButton label="Home" active={view === 'home'} accent={theme.accent} icon={House} onPress={() => router.push('/(tabs)')} />
        <NavButton label="Plan" active={view === 'home' || view === 'detail'} accent={theme.accent} icon={Sparkles} onPress={() => setView('home')} />
        <NavButton label="Explore" active={view === 'explore'} accent={theme.accent} icon={Compass} onPress={() => setView('explore')} />
        <NavButton label="Saved" active={view === 'saved'} accent={theme.accent} icon={Heart} onPress={() => setView('saved')} />
        <NavButton label="More" active={view === 'more'} accent={theme.accent} icon={UserRound} onPress={() => setView('more')} />
      </View>
      {renderSheet()}
    </SafeAreaView>
  );
}

function Kicker({ text, color }: { text: string; color: string }) { return <Text style={[styles.kicker, { color }]}>{text}</Text>; }

function Chip({ text, accent, soft, icon = false }: { text: string; accent: string; soft: string; icon?: boolean }) {
  return <View style={[styles.chip, { backgroundColor: soft }]}>{icon ? <Sparkles size={12} color={accent} /> : null}<Text style={[styles.chipText, { color: accent }]}>{text}</Text></View>;
}

function AiNote({ text, color, soft }: { text: string; color: string; soft: string }) {
  return <View style={[styles.aiNote, { backgroundColor: soft }]}><Sparkles size={17} color={color} /><Text style={[styles.aiText, { color }]}>{text}</Text></View>;
}

function PrimaryButton({ text, accent, onPress }: { text: string; accent: string; onPress: () => void }) {
  return <Pressable onPress={onPress} style={[styles.primaryButton, { backgroundColor: accent }]} accessibilityRole="button"><Text style={styles.primaryText}>{text}</Text><ArrowRight size={17} color={legacyColorValues["palette-legacy-f2074b6cef"]} /></Pressable>;
}

function CircleButton({ children, label, onPress }: { children: React.ReactNode; label: string; onPress: () => void }) {
  return <Pressable onPress={onPress} style={styles.circleButton} accessibilityLabel={label}>{children}</Pressable>;
}

function Field({ label, value, onChangeText, keyboardType, placeholder }: { label: string; value: string; onChangeText: (value: string) => void; keyboardType?: 'default' | 'numeric'; placeholder?: string }) {
  return <View style={styles.field}><Text style={styles.fieldLabel}>{label}</Text><TextInput value={value} onChangeText={onChangeText} keyboardType={keyboardType} placeholder={placeholder} placeholderTextColor={colors.textMuted} style={styles.input} /></View>;
}

function NavButton({ label, active, accent, icon: Icon, onPress }: { label: string; active: boolean; accent: string; icon: any; onPress: () => void }) {
  return <Pressable onPress={onPress} style={[styles.navButton, active && { backgroundColor: `${accent}12` }]}><Icon size={19} color={active ? accent : colors.textMuted} fill={label === 'Saved' && active ? accent : 'transparent'} /><Text style={[styles.navText, active && { color: accent }]}>{label}</Text></Pressable>;
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: 20, paddingBottom: 28, gap: 14 },
  flex: { flex: 1 },
  topBar: { minHeight: 58, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  wordmark: { fontFamily: typography.serif, fontSize: 28, letterSpacing: -1 },
  topLabel: { color: colors.textSecondary, fontFamily: typography.sans, fontSize: 12, fontWeight: '600' },
  locationChip: { minHeight: 42, paddingHorizontal: 12, borderRadius: 22, backgroundColor: colors.surfaceCard, borderWidth: 1, borderColor: colors.borderLight, flexDirection: 'row', alignItems: 'center', gap: 6 },
  locationText: { fontSize: 12, fontWeight: '600' },
  circleButton: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.surfaceCard, borderWidth: 1, borderColor: colors.borderLight, alignItems: 'center', justifyContent: 'center' },
  variantPicker: { paddingHorizontal: 20, paddingBottom: 14, gap: 8 },
  variantChip: { minHeight: 38, paddingHorizontal: 12, borderWidth: 1, borderColor: colors.borderLight, backgroundColor: colors.surfaceCard, borderRadius: 20, flexDirection: 'row', alignItems: 'center', gap: 6 },
  variantNumber: { fontSize: 9, color: colors.textMuted, fontWeight: '700' },
  variantLabel: { fontSize: 11, color: colors.textSecondary, fontWeight: '700' },
  variantActiveText: { color: legacyColorValues["palette-legacy-f2074b6cef"] },
  kicker: { fontSize: 10, lineHeight: 14, letterSpacing: 1.35, fontWeight: '800', textTransform: 'uppercase' },
  heroTitle: { fontFamily: typography.serif, fontSize: 31, lineHeight: 35, letterSpacing: -0.8, color: colors.textPrimary },
  sectionTitle: { fontFamily: typography.serif, fontSize: 24, lineHeight: 28, letterSpacing: -0.45, color: colors.textPrimary },
  cardTitle: { fontFamily: typography.serif, fontSize: 21, lineHeight: 25, color: colors.textPrimary },
  conversation: { padding: 18, borderRadius: 21, gap: 11, ...shadows.card },
  conversationTitle: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  conversationKicker: { fontSize: 10, fontWeight: '800', color: legacyColorValues["palette-legacy-f88b4476dc"], letterSpacing: 1.1 },
  conversationText: { color: legacyColorValues["palette-legacy-e6a7965af4"], fontFamily: typography.serif, fontSize: 19, lineHeight: 27 },
  conversationAction: { color: legacyColorValues["palette-legacy-f2074b6cef"], fontSize: 12, fontWeight: '700', paddingVertical: 6 },
  summaryRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  chip: { borderRadius: 20, minHeight: 28, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start' },
  chipText: { fontSize: 10.5, fontWeight: '700' },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  packageCard: { backgroundColor: colors.surfaceCard, borderWidth: 1, borderColor: colors.borderLight, borderRadius: 20, overflow: 'hidden', ...shadows.card },
  packageImage: { width: '100%', height: 178 },
  imageHeart: { position: 'absolute', right: 12, top: 12, width: 40, height: 40, borderRadius: 20, backgroundColor: colors.surfaceCard, alignItems: 'center', justifyContent: 'center' },
  packageCopy: { padding: 17, gap: 11 },
  bodyMuted: { color: colors.textSecondary, fontSize: 12, lineHeight: 19 },
  bodyText: { color: colors.textPrimary, fontSize: 13, lineHeight: 19 },
  lead: { color: colors.textSecondary, fontSize: 13, lineHeight: 21 },
  smallMuted: { color: colors.textSecondary, fontSize: 11, lineHeight: 16 },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12 },
  price: { fontSize: 27, lineHeight: 32, letterSpacing: -1, color: colors.textPrimary, fontWeight: '600' },
  priceSmall: { fontSize: 20, lineHeight: 24, color: colors.textPrimary, fontWeight: '600' },
  money: { fontSize: 13, lineHeight: 18, color: colors.textPrimary, fontWeight: '700' },
  budgetBadge: { paddingHorizontal: 10, minHeight: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', alignSelf: 'flex-start' },
  budgetBadgeText: { fontSize: 10.5, fontWeight: '700' },
  primaryButton: { minHeight: 48, borderRadius: 15, paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 },
  primaryText: { color: legacyColorValues["palette-legacy-f2074b6cef"], fontSize: 12.5, fontWeight: '700' },
  aiNote: { padding: 14, borderRadius: 14, flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  aiText: { flex: 1, fontSize: 11.5, lineHeight: 18 },
  miniPackage: { minHeight: 82, borderBottomWidth: 1, borderBottomColor: colors.borderLight, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  miniImage: { width: 65, height: 65, borderRadius: 13 },
  miniTitle: { fontFamily: typography.serif, fontSize: 18, lineHeight: 22, color: colors.textPrimary },
  editorialHero: { height: 270, borderRadius: 24, overflow: 'hidden', justifyContent: 'flex-end' },
  editorialImage: { ...StyleSheet.absoluteFillObject as any, width: '100%', height: '100%' },
  editorialShade: { ...StyleSheet.absoluteFillObject, backgroundColor: legacyColorValues["palette-legacy-81c315b7aa"] },
  editorialCopy: { padding: 22 },
  editorialKicker: { color: legacyColorValues["palette-legacy-ad2d490a4c"], fontSize: 10, letterSpacing: 1.6, fontWeight: '800' },
  editorialTitle: { color: legacyColorValues["palette-legacy-f2074b6cef"], fontFamily: typography.serif, fontSize: 31, lineHeight: 35, marginTop: 8 },
  textAction: { fontSize: 12, lineHeight: 18, fontWeight: '700', paddingVertical: 7 },
  filterButton: { minHeight: 40, borderRadius: 20, justifyContent: 'center', paddingHorizontal: 14 },
  filterText: { fontSize: 11, fontWeight: '700' },
  storyCard: { minHeight: 150, backgroundColor: colors.surfaceCard, borderRadius: 19, overflow: 'hidden', borderWidth: 1, borderColor: colors.borderLight, flexDirection: 'row' },
  storyImage: { width: '42%', minHeight: 150 },
  storyCopy: { flex: 1, padding: 14, justifyContent: 'center', gap: 5 },
  storyTitle: { fontFamily: typography.serif, fontSize: 19, lineHeight: 23, color: colors.textPrimary },
  segmented: { flexDirection: 'row', borderRadius: 16, backgroundColor: colors.surfaceMuted, padding: 4, gap: 3 },
  segment: { flex: 1, minHeight: 38, alignItems: 'center', justifyContent: 'center', borderRadius: 12 },
  segmentText: { color: colors.textSecondary, fontSize: 10.5, fontWeight: '700' },
  compareHero: { borderRadius: 20, padding: 18, gap: 8 },
  fieldLabel: { color: colors.textSecondary, fontSize: 9.5, lineHeight: 14, fontWeight: '800', letterSpacing: .8, textTransform: 'uppercase' },
  choiceRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  choiceChip: { minHeight: 39, borderRadius: 20, borderWidth: 1, borderColor: colors.borderLight, paddingHorizontal: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceCard },
  choiceText: { color: colors.textSecondary, fontSize: 11, fontWeight: '700' },
  compareTable: { borderRadius: 17, borderWidth: 1, borderColor: colors.borderLight, overflow: 'hidden', backgroundColor: colors.surfaceCard },
  compareRow: { minHeight: 45, paddingHorizontal: 11, borderBottomWidth: 1, borderBottomColor: colors.borderLight, flexDirection: 'row', alignItems: 'center' },
  compareHeading: { backgroundColor: colors.surfaceMuted },
  compareLabel: { flex: 1.25, color: colors.textSecondary, fontSize: 10.5 },
  compareCell: { flex: 1, color: colors.textPrimary, fontSize: 10.5, textAlign: 'right' },
  totalWell: { borderRadius: 20, padding: 18, gap: 10 },
  track: { height: 6, borderRadius: 3, backgroundColor: legacyColorValues["palette-legacy-22056b0ebf"], overflow: 'hidden' },
  trackFill: { height: '100%', borderRadius: 3 },
  buildRow: { borderRadius: 16, padding: 14, backgroundColor: colors.surfaceCard, borderWidth: 1, borderColor: colors.borderLight, gap: 10 },
  disabledRow: { opacity: .52 },
  buildTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  serviceName: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  serviceIcon: { width: 35, height: 35, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  buildTitle: { color: colors.textPrimary, fontSize: 13, lineHeight: 19, fontWeight: '700' },
  buildBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', paddingLeft: 44 },
  costRow: { minHeight: 42, borderBottomWidth: 1, borderBottomColor: colors.borderLight, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  eventHeader: { borderRadius: 20, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 14 },
  dateTile: { width: 62, height: 72, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  dateMonth: { color: legacyColorValues["palette-legacy-f2074b6cef"], fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  dateDay: { color: legacyColorValues["palette-legacy-f2074b6cef"], fontFamily: typography.serif, fontSize: 27 },
  milestone: { borderWidth: 1, borderColor: colors.borderLight, borderRadius: 17, backgroundColor: colors.surfaceCard, overflow: 'hidden' },
  milestoneButton: { minHeight: 68, padding: 13, flexDirection: 'row', alignItems: 'center', gap: 11 },
  milestoneBody: { borderTopWidth: 1, borderTopColor: colors.borderLight, padding: 14, gap: 9 },
  stepNumber: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.surfaceMuted, alignItems: 'center', justifyContent: 'center' },
  stepNumberText: { color: colors.textSecondary, fontSize: 11, fontWeight: '800' },
  detailImage: { width: '100%', height: 220, borderRadius: 22 },
  detailTabs: { gap: 6 },
  detailTab: { minHeight: 38, borderRadius: 19, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceMuted },
  detailTabText: { color: colors.textSecondary, fontSize: 11, fontWeight: '700' },
  stickyAction: { marginTop: 4, borderRadius: 18, padding: 13, backgroundColor: colors.surfaceCard, borderWidth: 1, borderColor: colors.borderLight, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  inlinePrimary: { minHeight: 44, borderRadius: 14, paddingHorizontal: 13, flexDirection: 'row', alignItems: 'center', gap: 6 },
  includedRow: { paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: colors.borderLight, flexDirection: 'row', gap: 12 },
  partnerRow: { minHeight: 84, paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: colors.borderLight, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  partnerName: { color: colors.textPrimary, fontSize: 14, lineHeight: 20, fontWeight: '700' },
  costCard: { backgroundColor: colors.surfaceCard, borderRadius: 18, borderWidth: 1, borderColor: colors.borderLight, paddingHorizontal: 14 },
  totalCost: { minHeight: 58, borderBottomWidth: 0 },
  timeline: { paddingVertical: 4 },
  timelineRow: { minHeight: 58, flexDirection: 'row', alignItems: 'flex-start', position: 'relative', paddingLeft: 25, paddingTop: 6 },
  timelineDot: { position: 'absolute', left: 5, top: 10, width: 10, height: 10, borderRadius: 5 },
  timelineLine: { position: 'absolute', left: 9, top: 20, width: 1, height: 43, backgroundColor: colors.borderMedium },
  timelineTime: { width: 68, fontSize: 11, fontWeight: '800' },
  timelineLabel: { flex: 1, color: colors.textSecondary, fontSize: 12, lineHeight: 18 },
  emptyCard: { padding: 18, borderRadius: 20, backgroundColor: colors.surfaceCard, borderWidth: 1, borderColor: colors.borderLight, gap: 14 },
  secondaryButton: { minHeight: 44, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.borderLight, borderRadius: 14 },
  secondaryText: { fontSize: 12, fontWeight: '700' },
  toast: { padding: 12, borderRadius: 13 },
  toastText: { color: legacyColorValues["palette-legacy-f2074b6cef"], fontSize: 11.5, fontWeight: '700' },
  disclaimer: { flexDirection: 'row', alignItems: 'flex-start', gap: 7, paddingVertical: 4 },
  disclaimerText: { flex: 1, color: colors.textMuted, fontSize: 10, lineHeight: 15 },
  bottomNav: { minHeight: 68, backgroundColor: colors.surfaceCard, borderTopWidth: 1, borderTopColor: colors.borderLight, flexDirection: 'row', paddingHorizontal: 7, paddingTop: 7 },
  navButton: { flex: 1, minHeight: 52, borderRadius: 12, alignItems: 'center', justifyContent: 'center', gap: 4 },
  navText: { color: colors.textMuted, fontSize: 9.5, fontWeight: '700' },
  modalOverlay: { flex: 1, backgroundColor: legacyColorValues["palette-legacy-3f696c77c6"], justifyContent: 'flex-end' },
  sheet: { maxHeight: '90%', backgroundColor: colors.cream, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingTop: 10 },
  grab: { width: 48, height: 5, borderRadius: 3, backgroundColor: colors.borderMedium, alignSelf: 'center' },
  sheetClose: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceCard, alignSelf: 'flex-end', marginRight: 16, marginTop: 6 },
  sheetContent: { paddingHorizontal: 20, paddingBottom: 36, gap: 14 },
  field: { flex: 1, gap: 6 },
  fieldGrid: { flexDirection: 'row', gap: 10 },
  input: { minHeight: 48, borderRadius: 14, borderWidth: 1, borderColor: colors.borderLight, backgroundColor: colors.surfaceCard, color: colors.textPrimary, paddingHorizontal: 13, fontSize: 13 },
  checkRow: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 10 },
  checkbox: { width: 23, height: 23, borderRadius: 7, borderWidth: 1, borderColor: colors.borderMedium, alignItems: 'center', justifyContent: 'center' },
  vendorChoice: { minHeight: 70, borderBottomWidth: 1, borderBottomColor: colors.borderLight, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  reviewLine: { color: colors.textSecondary, fontSize: 12, lineHeight: 19 },
  readyIcon: { width: 50, height: 50, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
});
