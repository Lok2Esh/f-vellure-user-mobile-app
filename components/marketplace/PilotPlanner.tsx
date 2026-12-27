import { legacyColorValues } from '../../design-system/colors.generated';
import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import type { Category, Listing, PlannerBrief, PlannerResult, VenueStatus } from '../../../vellure-backend/local-pilot/models';
import { ArrowLeft, ArrowRight, CalendarDays, Check, ClipboardList, MessageSquare, Plus, Sparkles } from 'lucide-react-native';
import { colors, typography } from '../../constants/theme';
import { customerPilot } from '../../services/marketplacePilot';
import { FormDropdown } from '../ui/FormDropdown';
import { VellureInputField } from '../ui/VellureInputField';
import { DateField, money, Note, PanelTitle, PilotButton, st } from './PilotControls';
import { VellureButton } from '../ui/VellureControls';
import { ListingCard, PackageCard } from './PilotCatalog';

import { WeddingJourney, functionNames, validEventDate, type WeddingItinerary } from './WeddingJourney';

type Run = (task: () => Promise<void>) => void;
type Mode = 'choose' | 'chat' | 'guided';
type Turn = { speaker: 'you' | 'planner'; text: string };

const serviceOptions: Readonly<Record<string, readonly string[]>> = {
  wedding: ['Venue', 'Catering', 'Decor', 'Photography', 'Music', 'Transport', 'Mehndi'],
  anniversary: ['Venue', 'Catering', 'Decor', 'Photography', 'Music'],
  'baby-shower': ['Venue', 'Catering', 'Decor', 'Photography'],
  corporate: ['Venue', 'Catering', 'Photography', 'Transport'],
  birthday: ['Venue', 'Catering', 'Decor', 'Photography', 'Entertainment'],
  havan: ['Pandit', 'Samagri', 'Venue', 'Seating'],
  'ramayan-path': ['Path recitation', 'Seating', 'Sound', 'Prasad'],
};

const venueLabels: Record<VenueStatus, string> = {
  needed: 'Need a venue', booked: 'Venue booked', 'not-applicable': 'Not applicable',
};

export function Planner({ categories, token, busy, run, onOpen, onBrief, wedding, onWedding, onNavigate, onScrollToEnd, guidedEntry = 0 }: {
  categories: Category[];
  token: string | null;
  busy: boolean;
  run: Run;
  onOpen: (listing: Listing) => void;
  onBrief: (brief: PlannerBrief) => void;
  wedding: WeddingItinerary;
  onWedding: (next: WeddingItinerary) => void;
  onNavigate?: () => void;
  onScrollToEnd?: () => void;
  guidedEntry?: number;
}) {
  const { width } = useWindowDimensions();
  const wide = width >= 740;
  const [view, setView] = useState<'compose' | 'review' | 'results'>('compose');
  const [editing, setEditing] = useState<{ brief: PlannerBrief; wedding: WeddingItinerary; answer: PlannerResult | null } | null>(null);
  const [usedLocalModel, setUsedLocalModel] = useState(false);
  const go = (next: typeof view) => { setView(next); if (onNavigate) requestAnimationFrame(() => requestAnimationFrame(onNavigate)); };
  const [mode, setMode] = useState<Mode>('choose');
  const [turns, setTurns] = useState<Turn[]>([]);
  const [message, setMessage] = useState('');
  const [brief, setBrief] = useState<PlannerBrief>({});
  const [answer, setAnswer] = useState<PlannerResult | null>(null);
  const [hasConfirmed, setConfirmed] = useState(false);
  const [budget, setBudget] = useState('');
  const [guests, setGuests] = useState('');
  const [extras, setExtras] = useState('');
  const lastGuidedEntry = useRef(0);
  useEffect(() => {
    if (guidedEntry <= 0 || lastGuidedEntry.current === guidedEntry) return;
    lastGuidedEntry.current = guidedEntry;
    setMode('guided');
    setView('compose');
    setEditing(null);
    setGuests(brief.guests ? String(brief.guests) : '');
    setBudget(brief.budgetPaise ? String(brief.budgetPaise / 100) : '');
    setExtras(brief.services?.join(', ') || '');
    onNavigate?.();
  }, [guidedEntry, brief, onNavigate]);
  const active = categories.filter((item) => item.status === 'active' && item.selectable);
  const categoryLabel = active.find((item) => item.id === brief.categoryId)?.name || '';

  const includeFunctions = (input: PlannerBrief): PlannerBrief => input.categoryId === 'wedding' ? {
    ...input, functionIds: wedding.steps.map((step) => step.id),
    functionDates: input.functionDates ?? (mode === 'guided' ? Object.fromEntries(wedding.steps.filter((step) => validEventDate(step.date)).map((step) => [step.id, step.date])) : undefined),
    functionServices: input.functionServices ?? (mode === 'guided' ? Object.fromEntries(wedding.steps.filter((step) => step.serviceText !== undefined).map((step) =>
      [step.id, (step.serviceText || '').split(',').map((part) => part.trim()).filter(Boolean)])) : undefined),
    date: input.date || (mode === 'guided' ? wedding.steps.find((step) => step.id === 'wedding' && validEventDate(step.date))?.date : undefined),
  } : input;
  const apply = (result: PlannerResult) => {
    setAnswer(result);
    if (result.source === 'local-ai') setUsedLocalModel(true);
    setBrief(result.brief);
    if (result.brief.categoryId === 'wedding' && result.brief.functionIds?.length) {
      onWedding({ ...wedding, steps: result.brief.functionIds.map((id) => {
        const existing = wedding.steps.find((step) => step.id === id);
        return { id, date: result.brief.functionDates?.[id] || existing?.date || '',
          serviceText: result.brief.functionServices?.[id] !== undefined ? result.brief.functionServices[id]?.join(', ') : undefined };
      }) });
    }
    onBrief(result.brief);
  };
  const change = (patch: Partial<PlannerBrief>) => {
    setBrief((old) => ({ ...old, ...patch }));
    setAnswer(null);
    setConfirmed(false);
  };
  const submitMessage = () => {
    const text = message.trim();
    if (!token || !text || busy) return;
    run(async () => {
      const result = await customerPilot.plan(token, { brief: includeFunctions(brief), message: text });
      setTurns((old) => [...old, { speaker: 'you', text },
        { speaker: 'planner', text: result.question || (result.missing.length
          ? 'Finish the remaining details in the guided form.'
          : 'Your event brief is ready. Review it before exploring matches.') }]);
      apply(result);
      setConfirmed(false);
      setMessage('');
      if (onScrollToEnd) requestAnimationFrame(() => requestAnimationFrame(onScrollToEnd));
    });
  };
  const confirm = () => {
    if (!token || busy) return;
    run(async () => {
      const result = await customerPilot.plan(token, { brief: includeFunctions(brief), confirm: true });
      apply(result);
      setConfirmed(!result.missing.length);
      go(result.missing.length ? 'compose' : 'results');
    });
  };

  const syncInputs = (value: PlannerBrief) => {
    setGuests(value.guests ? String(value.guests) : '');
    setBudget(value.budgetPaise ? String(value.budgetPaise / 100) : '');
    setExtras(value.services?.join(', ') || '');
  };
  const openMode = (next: Mode) => { syncInputs(brief); setMode(next); go('compose'); };
  const startEdit = () => {
    setEditing({ brief, wedding, answer });
    openMode('guided');
  };
  const reviewBrief = () => {
    if (!token || busy) return;
    run(async () => {
      const result = await customerPilot.plan(token, { brief: includeFunctions(brief), confirm: false });
      apply(result);
      if (!result.missing.length) { setEditing(null); setConfirmed(false); go('review'); }
    });
  };

  const sectionLabel = editing ? '02 / EDIT BRIEF' : view === 'review' ? '02 / REVIEW' : view === 'results' ? '03 / MATCHES' : '01 / YOUR BRIEF';
  const options = [
    { title: 'Describe your event', summary: 'Start in your own words. Vellure asks only for the details it still needs.', label: 'Type your request', icon: MessageSquare, next: 'chat' },
    { title: 'Build it step by step', summary: 'Select your occasion, date, budget and services yourself.', label: 'Answer a few questions', icon: ClipboardList, next: 'guided' },
  ] as const;
  if (mode === 'choose') return <View style={styles.page}>
    <View style={styles.intro}>
      <View style={st.row}><Sparkles size={15} color={colors.goldDark} /><Text style={styles.eyebrow}>VELLURE PLANNING STUDIO</Text></View>
      <Text style={styles.introTitle} accessibilityRole="header">An event that feels like you.</Text>
      <Text style={styles.introCopy}>Tell us what you're planning, then review priced packages and the local services that fit.</Text>
    </View>
    <View style={[styles.options, wide && styles.optionsWide]}>
      {options.map(({ title, summary, label, icon: Icon, next }) => <VellureButton key={next} accessibilityLabel={label} disabled={!token} onPress={() => openMode(next)} style={[styles.choice, wide && styles.choiceWide, next === 'chat' && styles.choicePrimary]}>
        <View style={[styles.optionIcon, next === 'chat' && styles.optionIconPrimary]}><Icon size={19} color={next === 'chat' ? colors.textInverse : colors.primary} /></View>
        <View style={styles.choiceCopy}>
          <Text style={[styles.choiceTitle, next === 'chat' && styles.choiceInverse]}>{title}</Text>
          <Text style={[styles.finePrint, next === 'chat' && styles.choiceInverse]}>{summary}</Text>
          {next === 'chat' ? <Text style={styles.example}>Try: “A wedding in Patiala for 150 guests.”</Text> : null}
        </View>
        <ArrowRight size={18} color={next === 'chat' ? colors.textInverse : colors.primary} />
      </VellureButton>)}
    </View>
  </View>;

  const missing = answer?.missing ?? [];
  const ready = Boolean(answer && !missing.length);
  return <View style={styles.page}>
    <Text style={styles.eyebrow}>{sectionLabel}</Text>
    {view === 'compose' ? <View style={styles.section}>
      <PanelTitle title={editing ? 'Edit your event brief' : mode === 'chat' ? 'Your planning conversation' : 'Guided planning'}
        subtitle={mode === 'chat' ? 'The planner asks for what it still needs.' : 'Choose the event details before finding fixed-price matches.'} />
      <View style={st.row}>
        {editing ? <PilotButton label="Cancel edits" variant="ghost" onPress={() => {
          setBrief(editing.brief); setAnswer(editing.answer); onBrief(editing.brief); onWedding(editing.wedding); syncInputs(editing.brief);
          setEditing(null); go('review');
        }} /> : <PilotButton label={mode === 'chat' ? 'Open guided form' : 'Switch to chat'} variant="ghost"
          onPress={() => openMode(mode === 'chat' ? 'guided' : 'chat')} />}
      </View>
      {mode === 'chat' ? <View style={styles.conversation}>
        {!turns.length ? <Note title="Try a simple brief">Plan a wedding in Patiala for 200 guests with a ₹3 lakh budget.</Note> : null}
        {turns.map((turn, i) => <View key={i} style={[styles.bubble, turn.speaker === 'you' && styles.mine]}>
          <Text style={st.noteLabel}>{turn.speaker === 'you' ? 'You' : 'Vellure planner'}</Text>
          <Text style={st.noteBody}>{turn.text}</Text>
        </View>)}
        <VellureInputField label="Message to planner" accessibilityLabel="Message to planner" multiline value={message}
          onChangeText={setMessage} placeholder="What would you like to plan?" maxLength={1000} />
        <View style={st.row}>
          <PilotButton label="Send to planner" disabled={!message.trim() || busy || !token} onPress={submitMessage} />
          {ready ? <PilotButton label="Review my event brief" disabled={busy} variant="outline" onPress={() => go('review')} /> : null}
        </View>
        {usedLocalModel ? <Text style={styles.finePrint}>AI responses processed on this local server.</Text> : null}
      </View> : <>
        <View style={styles.fieldGrid}>
        <View style={styles.field}><FormDropdown label="Celebration" value={categoryLabel} options={active.map((item) => item.name)}
          onChange={(name) => { setExtras(''); change({ categoryId: active.find((item) => item.name === name)?.id, services: undefined, functionIds: undefined, functionDates: undefined, functionServices: undefined }); }} /></View>
        <View style={styles.field}><VellureInputField label="Event city" containerStyle={styles.flushInput} accessibilityLabel="Event city" value={brief.city || ''}
          onChangeText={(city) => change({ city })} placeholder="Enter your city" maxLength={80} /></View>
        <View style={styles.field}><DateField label="Planner event date" value={brief.date} onChange={(date) => {
          if (brief.categoryId === 'wedding' && date) {
            onWedding({ ...wedding, steps: wedding.steps.map((step) => step.id === 'wedding' ? { ...step, date } : step) });
            change({ date, functionDates: { ...brief.functionDates, wedding: date } });
          } else change({ date });
        }} /></View>
        <View style={styles.field}><VellureInputField label="Guest count" containerStyle={styles.flushInput} accessibilityLabel="Guest count" value={guests} keyboardType="number-pad" maxLength={6}
          onChangeText={(v) => { setGuests(v); change({ guests: /^[1-9]\d*$/.test(v) ? Number(v) : undefined }); }} /></View>
        <View style={styles.field}><VellureInputField label="Total budget in INR" containerStyle={styles.flushInput} accessibilityLabel="Total budget in INR" value={budget} keyboardType="decimal-pad" maxLength={12}
          onChangeText={(v) => { setBudget(v); change({ budgetPaise: /^\d+(?:\.\d{1,2})?$/.test(v) && Number(v) > 0
            ? Math.round(Number(v) * 100) : undefined }); }} /></View>
        <View style={styles.field}><FormDropdown label="Venue status" value={brief.venue ? venueLabels[brief.venue] : ''} options={Object.values(venueLabels)}
          onChange={(label) => change({ venue: (Object.keys(venueLabels) as VenueStatus[]).find((key) => venueLabels[key] === label) })} /></View>
        </View>
        {brief.categoryId ? <View style={st.stack}>
          <Text style={st.label}>Choose services</Text>
          <View style={st.row}>
            {(serviceOptions[brief.categoryId] || []).map((service) => {
              const picked = brief.services?.some((item) => item.toLowerCase() === service.toLowerCase()) ?? false;
              return <VellureButton key={service} accessibilityLabel={(picked ? 'Remove ' : 'Add ') + service} accessibilityRole="checkbox" accessibilityState={{checked:picked}} aria-checked={picked}
                style={[styles.chip,picked && styles.chipActive]} onPress={() => {
                  const current = brief.services || [];
                  const next = picked ? current.filter((item) => item.toLowerCase() !== service.toLowerCase()) : [...current, service];
                  change({ services: next });
                  setExtras(next.join(', '));
                }}>{picked ? <Check size={15} color={colors.textInverse} /> : <Plus size={15} color={colors.primary} />}
                  <Text style={[styles.chipText,picked && styles.chipTextActive]}>{service}</Text></VellureButton>;
            })}
          </View>
        </View> : null}
        <VellureInputField label="Services needed" accessibilityLabel="Services needed" value={extras} placeholder="Separate each service with a comma"
          maxLength={256} onChangeText={(v) => { setExtras(v); change({ services: v.split(',').map((s) => s.trim()).filter(Boolean) }); }} />
      </>}
      {brief.categoryId === 'wedding' && mode === 'guided' ? <WeddingJourney value={wedding} editServices onChange={(next) => {
        onWedding(next);
        change({
          functionIds: next.steps.map((step) => step.id),
          functionDates: Object.fromEntries(next.steps.filter((step) => validEventDate(step.date)).map((step) => [step.id, step.date])),
          functionServices: Object.fromEntries(next.steps.filter((step) => step.serviceText !== undefined).map((step) =>
            [step.id, (step.serviceText ?? '').split(',').map((part) => part.trim()).filter(Boolean)])),
          date: next.steps.find((step) => step.id === 'wedding' && validEventDate(step.date))?.date || undefined,
        });
      }} /> : null}
      {mode === 'guided' ? <View style={styles.actions}><PilotButton label={editing ? 'Save and review changes' : 'Review my event brief'} disabled={busy || !token} onPress={reviewBrief} /></View> : null}
      {answer && missing.length > 0 ? <Note title="A little more detail">{answer.question || missing.join(', ')}</Note> : null}
    </View> : null}
    {view === 'review' && ready ? <View style={styles.section}>
      <PanelTitle title="Review your request" subtitle="Make sure these details are right before we calculate your packages." />
      <View style={styles.reviewFacts}>
        {[
          ['CELEBRATION', categoryLabel], ['CITY', brief.city], ['EVENT DATE', brief.date],
          ['GUESTS', brief.guests?.toLocaleString('en-IN')],
          ['TOTAL BUDGET', brief.budgetPaise ? money(brief.budgetPaise) : ''],
          ['VENUE', brief.venue ? venueLabels[brief.venue] : ''],
        ].map(([label, value]) => <View key={label} style={styles.fact}>
          <Text style={styles.factLabel}>{label}</Text><Text style={styles.factValue}>{value || 'Not set'}</Text>
        </View>)}
      </View>
      {!!brief.services?.length ? <Note title="Services across your event">{brief.services.join(', ')}</Note> : null}
      {brief.categoryId === 'wedding' && brief.functionIds?.length ? <View style={st.stack}>
        <View style={st.row}><CalendarDays size={17} color={colors.primary} /><Text style={st.label}>Wedding itinerary</Text></View>
        {brief.functionIds.map((id, index) => <View key={id} style={styles.functionRow}>
          <Text style={st.label}>{index + 1}. {functionNames[id]}</Text>
          <Text style={st.noteBody}>{brief.functionDates?.[id] || (id === 'wedding' ? brief.date : 'Date not set')}</Text>
          {brief.functionServices?.[id] !== undefined ? <Text style={st.noteBody}>
            {brief.functionServices[id]?.join(', ') || 'No vendor services requested for this function'}
          </Text> : null}
        </View>)}
      </View> : null}
      <Text style={styles.finePrint}>Package prices come from the live local catalogue. Selecting a date doesn’t reserve a vendor.</Text>
      <View style={styles.actions}>
        <PilotButton label="Find priced packages" onPress={confirm} disabled={busy || !token} />
        <PilotButton label="Edit event details" variant="outline" onPress={startEdit} />
        <PilotButton label="Continue in chat" variant="ghost" onPress={() => openMode('chat')} />
      </View>
    </View> : null}
    {view === 'results' && hasConfirmed && answer ? <View style={st.stack}>
      <VellureButton accessibilityLabel="Back to event brief" style={styles.back} onPress={() => go('review')}><ArrowLeft size={19} color={colors.primary} /></VellureButton>
      <PanelTitle title="Your priced packages" subtitle="Recommendations reflect approved listings and their fixed prices. Availability has not been confirmed." />
      {answer.packages.length ? answer.packages.map((item) => <PackageCard key={item.id} match={item} onOpen={onOpen} />)
        : <Note title="No package fit">There is no approved package within this event brief and budget. See matching services below.</Note>}
      <PanelTitle title="Matching vendors" subtitle="Filtered to this event brief. Your Explore filters are unchanged." />
      {answer.listings.length ? <View style={[styles.resultGrid, wide && styles.optionsWide]}>{answer.listings.map((listing) => <View key={listing.id} style={wide ? styles.resultCell : undefined}><ListingCard listing={listing} onOpen={() => onOpen(listing)} /></View>)}</View>
        : <Note title="No approved listings match">Try adjusting the city or category in your event brief.</Note>}
    </View> : null}
  </View>;
}

const styles = StyleSheet.create({
  page: { gap: 18, width: '100%', maxWidth: 860, alignSelf: 'center' },
  intro: { paddingTop: 10, paddingBottom: 20, borderBottomWidth: 1, borderColor: colors.borderMedium, gap: 10 },
  eyebrow: { color: colors.wine, fontSize: 10, fontWeight: '800', letterSpacing: 1.5 },
  introTitle: { color: colors.wineDark, fontFamily: typography.serif, fontSize: 38, lineHeight: 43, maxWidth: 530 },
  introCopy: { color: colors.textSecondary, fontSize: 15, lineHeight: 23, maxWidth: 560 },
  options: { gap: 12 },
  optionsWide: { flexDirection: 'row', flexWrap: 'wrap' },
  choice: { flexDirection: 'row', flexGrow: 1, minHeight: 104, padding: 14, alignItems: 'center', gap: 11, borderWidth: 1, borderColor: colors.borderMedium, borderRadius: 16, backgroundColor: colors.surfaceCard },
  choiceWide: { flexBasis: 240 },
  choicePrimary: { backgroundColor: colors.wineDark, borderColor: colors.wineDark },
  choiceInverse: { color: colors.textInverse },
  optionIconPrimary: { backgroundColor: colors.wine },
  example: { color: legacyColorValues["palette-legacy-bdd8524403"], fontSize: 12, lineHeight: 17, marginTop: 6 },
  choiceCopy: { flex: 1, gap: 3 },
  choiceTitle: { color: colors.wineDark, fontFamily: typography.serif, fontSize: 19, lineHeight: 23 },
  optionIcon: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.blushLight, alignItems: 'center', justifyContent: 'center' },
  section: { gap: 16 },
  fieldGrid: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 10, rowGap: 13, alignItems: 'flex-end' },
  flushInput: { marginBottom: 0 },
  field: { flexGrow: 1, flexBasis: '44%', minWidth: 124, maxWidth: '50%' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, paddingTop: 8 },
  chip: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 13, borderRadius: 22, borderWidth: 1, borderColor: colors.borderMedium, backgroundColor: colors.surfaceCard, justifyContent: 'center' },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.wineDark, fontWeight: '600', fontSize: 13 },
  chipTextActive: { color: colors.cream },
  finePrint: { color: colors.textSecondary, fontSize: 13, lineHeight: 19 },
  reviewFacts: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 18, borderTopWidth: 1, borderColor: colors.borderMedium },
  fact: { minWidth: 112, flexGrow: 1, flexBasis: '42%', paddingVertical: 13, borderBottomWidth: 1, borderColor: colors.borderMedium, gap: 5 },
  factLabel: { color: colors.textSecondary, fontSize: 10, letterSpacing: 0.8, fontWeight: '700' },
  factValue: { color: colors.wineDark, fontSize: 16, fontWeight: '600' },
  functionRow: { paddingVertical: 9, borderBottomWidth: 1, borderColor: colors.borderLight, gap: 3 },
  conversation: { gap: 12, borderTopWidth: 1, borderColor: colors.borderMedium, paddingTop: 12 },
  bubble: { gap: 4, padding: 12, borderRadius: 15, borderBottomLeftRadius: 3, backgroundColor: colors.surfaceCard, borderWidth: 1, borderColor: colors.borderLight, alignSelf: 'flex-start', maxWidth: '90%' },
  mine: { alignSelf: 'flex-end', backgroundColor: colors.blush, borderBottomLeftRadius: 15, borderBottomRightRadius: 3 },
  back: { alignSelf: 'flex-start', width: 44, height: 44, borderWidth: 1, borderColor: colors.borderMedium, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  resultGrid: { gap: 12 },
  resultCell: { flexGrow: 1, flexBasis: 295, minWidth: 240 },
});
