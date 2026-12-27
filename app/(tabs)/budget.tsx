import { legacyColorValues } from '../../design-system/colors.generated';
import { VellureButton } from '@/components/ui/VellureControls';
import React,
  { useState,
  useEffect,
  useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
  Alert,
} from 'react-native';
import {
  FolderKanban,
  BookmarkCheck,
  RotateCcw,
} from 'lucide-react-native';
import { router, useLocalSearchParams } from 'expo-router';

// Services & Models
import {
  fetchBudgetDashboardData,
  generateBudgetMatch,
  PlannerRequestError,
  type PlannerBrief,


  createNewPlan,

} from '../../services/api';
import {
  parseNaturalLanguagePrompt,
  ParsedEventPlan,
} from '../../services/aiParser';
import { PLANNER_SERVICES, plannerServiceKeys } from '../../constants/plannerServices';
import { atelierColors as a, colors, typography } from '../../constants/theme';
import { BrandWordmark } from '../../components/ui/LuxuryLayout';
import { getSelectedCity, subscribeSelectedLocation } from '../../services/locationStore';
import { FloralCanvas } from '../../components/ui/FloralCanvas';
import { PlannerStarterIdeas } from '../../components/budget/PlannerStarterIdeas';

// Reusable Components
import { ConversationalAiInput, AiSubmitPayload } from '../../components/ui/ConversationalAiInput';
import { AiInterpretationCard } from '../../components/budget/AiInterpretationCard';
import { VenueChoices } from '../../components/budget/VenueChoices';
import { BudgetAllocationMatrix, BudgetCategoryItem } from '../../components/budget/BudgetAllocationMatrix';

import { AiPlannerPackagesSection } from '../../components/budget/AiPlannerPackagesSection';
import { QuickValidationSheet, QuickValidationValues } from '../../components/budget/QuickValidationSheet';





const DEFAULT_PROMPT = '';
const OCCASION_LABELS: Record<string, string> = { wedding:'Wedding', birthday:'Birthday', havan:'Havan', 'ramayan-path':'Ramayan Path', anniversary:'Anniversary', 'baby-shower':'Baby Shower', corporate:'Corporate Event' };

export default function BudgetScreen() {
  const params = useLocalSearchParams<{
    prompt?: string;
    eventType?: string;
    city?: string;
    guestCount?: string;
    budget?: string;
    budgetMin?: string;
    budgetMax?: string;
    theme?: string;
    services?: string;
  }>();

  // Parsing & State
  const [currentPrompt, setCurrentPrompt] = useState(DEFAULT_PROMPT);
  const [templateCategoryId,setTemplateCategoryId]=useState<string|undefined>();
  const [currentLocationCity,setCurrentLocationCity]=useState(getSelectedCity);
  useEffect(()=>subscribeSelectedLocation(location=>setCurrentLocationCity(location.city)),[]);
  const [parsedPlan, setParsedPlan] = useState<ParsedEventPlan>(() =>
    parseNaturalLanguagePrompt(DEFAULT_PROMPT, 'Patiala')
  );

  // Results State
  const [categories, setCategories] = useState<BudgetCategoryItem[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiGenerated, setAiGenerated] = useState(false);
  const [aiProvider, setAiProvider] = useState<'ollama' | 'local-planner'>('local-planner');
  const [aiModel, setAiModel] = useState('vellure-rules-v1');
  const [reasoning, setReasoning] = useState('');
  const [plannerEvidence, setPlannerEvidence] = useState<Awaited<ReturnType<typeof generateBudgetMatch>> | null>(null);
  const [plannerError, setPlannerError] = useState('');
  const requestVersion = useRef(0);
  const brief = useRef<PlannerBrief | undefined>(undefined);
  const [question, setQuestion] = useState('');
  const [questionField, setQuestionField] = useState('');
  const [lastMessage, setLastMessage] = useState('');
  const [composerVersion, setComposerVersion] = useState(0);


  // Modals state
  const [showValidationSheet, setShowValidationSheet] = useState(false);
  const [starterDraft,setStarterDraft]=useState<Partial<QuickValidationValues>|undefined>();




  // Run AI Optimization
  const runAiOptimization = async (plan: ParsedEventPlan, useMessage: boolean, venueStatus?: PlannerBrief['venue'], venueAnswer?: NonNullable<PlannerBrief['venue']>) => {
    const version = ++requestVersion.current;
    setIsGenerating(true);
    setPlannerError('');
    setQuestion('');
    setQuestionField('');
    setCategories([]);

    setPlannerEvidence(null);
    setReasoning('');
    try {
      const result = await generateBudgetMatch({
        totalBudget: plan.totalBudget, guestCount: plan.guestCount, city: plan.city,
        vibe: plan.theme, eventType: plan.eventType, categoryId:plan.categoryId, description: plan.rawPrompt, date: plan.eventDate || '',
        services: plan.selectedServiceKeys, confirmedDetails: plan.confirmedDetails,
        previousBrief: brief.current, useMessage, venueStatus, venueAnswer,
      });
      if (version !== requestVersion.current) return;
      if (!Array.isArray(result.categories) || !result.categories.length) throw new Error('The planner returned no allocations. Please clarify the services you need.');
      brief.current = result.brief;
      setCategories(result.categories);

      setAiGenerated(Boolean(result.aiGenerated));
      setAiProvider(result.provider || 'local-planner');
      setAiModel(result.model || 'vellure-constraints-v2');
      setReasoning(result.reasoning || '');
      setPlannerEvidence(result);
      setParsedPlan({
        ...plan,
        eventType: plan.categoryId===result.brief?.categoryId?plan.eventType:OCCASION_LABELS[result.brief?.categoryId ?? ''] || plan.eventType,
        categoryId:result.brief?.categoryId,
        city: result.brief?.city || plan.city,
        guestCount: result.brief?.guests ?? plan.guestCount,
        totalBudget: result.brief?.budgetPaise != null ? result.brief.budgetPaise / 100 : plan.totalBudget,
        eventDate: result.brief?.date ?? plan.eventDate,
        requiredServices: result.categories.filter((c: BudgetCategoryItem) => c.service !== 'buffer').map((c: BudgetCategoryItem) => c.name),
        selectedServiceKeys: result.brief?.services,
        assumptions: result.assumptions || [],
        missingInfo: [],
      });
    } catch (err) {
      if (version !== requestVersion.current) return;
      if (err instanceof PlannerRequestError && err.questions.length) {
        brief.current = err.brief ?? brief.current;
        if (err.brief) {
          const next = err.brief;
          setParsedPlan(current => ({
            ...current,
            eventType: OCCASION_LABELS[next.categoryId ?? ''] || current.eventType,
            categoryId:next.categoryId,
            city: next.city || current.city,
            guestCount: next.guests ?? 0,
            totalBudget: (next.budgetPaise ?? 0) / 100,
            eventDate: next.date || '',
            requiredServices: next.services?.map(key => PLANNER_SERVICES.find(service=>service.key===key)?.name ?? key) || [],
          }));
        }
        const nextField = err.missing[0] ?? '';
        setQuestionField(nextField);
        setQuestion(nextField === 'venue' && questionField === 'venue'
          ? 'I couldn\'t tell whether you need a venue. Pick the option that fits below.'
          : err.questions[0]);
      } else {
        setPlannerError(err instanceof Error ? err.message : 'The planner is unavailable. Try again.');
      }
    } finally {
      if (version === requestVersion.current) setIsGenerating(false);
    }
  };

  // Initial Load & Route Param Parsing
  useEffect(() => {
    const loadInitial = () => {
      try {
        let promptToUse = DEFAULT_PROMPT;
        const defaultCity = params.city || 'Patiala';

        if (params.prompt) {
          promptToUse = params.prompt;
        } else if (params.eventType || params.city || params.budget) {
          const parts: string[] = [];
          if (params.eventType) parts.push(params.eventType);
          if (params.city) parts.push(`in ${params.city}`);
          if (params.guestCount) parts.push(`for ${params.guestCount} guests`);
          if (params.budget) parts.push(`budget ₹${params.budget}`);
          if (params.theme) parts.push(`theme ${params.theme}`);
          promptToUse = parts.join(' ');
        }

        requestVersion.current++;
        brief.current = undefined;
        setLastMessage('');
        setQuestion('');
    setQuestionField('');
        setPlannerError('');
        setCategories([]);

        setPlannerEvidence(null);
        setIsGenerating(false);
        setComposerVersion(v => v + 1);
        setCurrentPrompt(promptToUse);
        const parsed = parseNaturalLanguagePrompt(promptToUse, defaultCity);

        // Explicit parameter overrides
        if (params.city) parsed.city = params.city;
        if (params.eventType) parsed.eventType = params.eventType;
        if (params.guestCount) parsed.guestCount = parseInt(params.guestCount, 10) || parsed.guestCount;
        if (params.budget) parsed.totalBudget = parseInt(params.budget.replace(/[^0-9]/g, ''), 10) || parsed.totalBudget;
        if (params.theme) parsed.theme = params.theme;

        setParsedPlan(parsed);
        setIsLoading(false);


      } catch (e) {
        console.error('Error loading AI planner:', e);
        setIsLoading(false);
      }
    };

    loadInitial();
  }, [params.prompt, params.eventType, params.budget, params.guestCount, params.city]);

  const startOver = () => {
    requestVersion.current++;
    brief.current = undefined;
    setQuestion('');
    setQuestionField('');
    setPlannerError('');
    setCurrentPrompt('');
    setTemplateCategoryId(undefined);
    setLastMessage('');
    setCategories([]);
    setPlannerEvidence(null);
    setReasoning('');
    setParsedPlan(parseNaturalLanguagePrompt('', 'Patiala'));
    setComposerVersion(v => v + 1);
  };

  // Handle Conversational Submit
  const handlePromptSubmit = (payload: AiSubmitPayload) => {
    if(payload.structured){setCurrentPrompt('');setComposerVersion(v=>v+1);handleApplyValidation(payload.structured,payload.prompt);return;}
    setLastMessage(payload.prompt);
    setTemplateCategoryId(undefined);
    setCurrentPrompt('');
    setComposerVersion(v => v + 1);
    const parsed = parseNaturalLanguagePrompt(payload.prompt, payload.city || parsedPlan.city);

    if (payload.eventType) parsed.eventType = payload.eventType;
    if (payload.city) parsed.city = payload.city;
    if (payload.guestCount) { parsed.guestCount = payload.guestCount; parsed.missingInfo = parsed.missingInfo.filter(info => !info.includes('guest count')); }
    if (payload.budget) { parsed.totalBudget = payload.budget; parsed.missingInfo = parsed.missingInfo.filter(info => !info.includes('budget limit')); }
    if (payload.theme) parsed.theme = payload.theme;
    if (payload.services) {
      parsed.requiredServices = payload.services;
      parsed.selectedServiceKeys = plannerServiceKeys(payload.services);
    }

    setParsedPlan(parsed);
    void runAiOptimization(parsed, true);
  };

  const handleVenueChoice = (value: NonNullable<PlannerBrief['venue']>, label: string) => {
    setLastMessage(label);
    setCurrentPrompt('');
    setComposerVersion(v => v + 1);
    void runAiOptimization({ ...parsedPlan, confirmedDetails: false }, true, undefined, value);
  };

  // Handle Quick Validation Updates
  const handleApplyValidation = (updated: QuickValidationValues,sourcePrompt?:string) => {
    setTemplateCategoryId(undefined);setStarterDraft(undefined);
    const newPlan: ParsedEventPlan = {
      ...parsedPlan,rawPrompt:sourcePrompt??parsedPlan.rawPrompt,
      eventType: updated.eventType,categoryId:updated.categoryId,styleId:updated.styleId,
      city: updated.city,
      guestCount: updated.guestCount,
      totalBudget: updated.totalBudget,
      theme: updated.theme,
      eventDate: updated.date,
      requiredServices: updated.requiredServices,
      selectedServiceKeys: updated.requiredServiceKeys ?? plannerServiceKeys(updated.requiredServices),
      confirmedDetails: true,
      confidence: 1.0,
      assumptions: [`Manually reviewed and validated by host for ${updated.city}`],
      missingInfo: [],
    };
    setParsedPlan(newPlan);
    brief.current = undefined;
    setLastMessage('');
    void runAiOptimization(newPlan, false, updated.venueStatus);
  };

  // Save as Active Blueprint into My Plans
  const handleSavePlan = async () => {
    if (isGenerating || !categories.length || plannerError) { Alert.alert('Plan not ready', 'Generate a valid plan before saving.'); return; }
    try {
      const created = await createNewPlan({
        name: `${parsedPlan.theme} ${parsedPlan.eventType}`,
        eventType: parsedPlan.eventType,
        city: parsedPlan.city,
        date: parsedPlan.eventDate || '',
        guestCount: parsedPlan.guestCount,
        budgetMax: parsedPlan.totalBudget,
        theme: parsedPlan.theme,
        description: parsedPlan.rawPrompt,
        requiredServices: parsedPlan.requiredServices,
      });


      Alert.alert(
        'Plan saved',
        `"${created.name}" has been created as your active event blueprint. You can track services, shortlisted vendors, and quotations directly from your planning workspace.`,
        [
          {
            text: 'Keep planning',
            style: 'cancel',
          },
          {
            text: 'Go to My Plans',
            onPress: () => router.push('/(tabs)/plans'),
          },
        ]
      );
    } catch (e) {
      console.error('Failed to save plan:', e);
      Alert.alert('Error', 'Unable to save your plan. Please try again.');
    }
  };

  // After an estimate completes, keep the resolved event brief in the main composer;
  // the conversation cards remain available only for active clarification and errors.
  const resolvedPrompt = categories.length > 0 && !question && !plannerError
    ? [parsedPlan.eventType + ' in ' + parsedPlan.city + ' for ' + parsedPlan.guestCount + ' guests on ' + parsedPlan.eventDate + '.',
       'Budget ' + '\u20B9' + parsedPlan.totalBudget.toLocaleString('en-IN') + '.',
       parsedPlan.requiredServices.length ? 'Include ' + parsedPlan.requiredServices.join(', ') + '.' : '',
       brief.current?.venue === 'booked' ? 'Venue already booked.' : brief.current?.venue === 'needed' ? 'Need a venue.' : brief.current?.venue === 'not-applicable' ? 'No venue needed.' : ''].filter(Boolean).join(' ')
    : currentPrompt;
  if (isLoading) {
    return (
      <View style={styles.centerScreen}>
        <ActivityIndicator size="large" color={legacyColorValues["palette-legacy-6f46d9113a"]} />
        <Text style={styles.loadingText}>Loading planner…</Text>
      </View>
    );
  }

  return (
    <FloralCanvas coverage="page" style={styles.screen}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ──── 1. HEADER & PRODUCT HERO ──── */}
        <View style={styles.header}>
          <BrandWordmark compact />
          <View style={styles.headerRow}>
            <Text accessibilityRole="header" style={styles.headerTitle}>Plan with AI</Text>
            {lastMessage || categories.length ? <VellureButton accessibilityLabel="Start a new plan" onPress={startOver} disabled={isGenerating} style={styles.newPlan}><RotateCcw size={14} color={a.accent} strokeWidth={1.7}/><Text style={styles.newPlanText}>New plan</Text></VellureButton> : null}
          </View>
        </View>

        {/* ──── 2. CONVERSATIONAL AI PROMPT BOX ──── */}
        {lastMessage && (!categories.length || question || plannerError) ? <View style={styles.conversation}>
          <Text style={styles.conversationLabel}>You</Text>
          <Text style={styles.conversationCopy}>{lastMessage}</Text>
        </View> : null}
        {question ? <View style={styles.conversation} accessibilityLiveRegion="polite">
          <Text style={styles.conversationLabel}>Vellure planner</Text>
          <Text style={styles.conversationCopy}>{question}</Text>
          {questionField === 'venue' ? <VenueChoices disabled={isGenerating} onSelect={handleVenueChoice} /> : null}
        </View> : null}
        <View style={styles.promptWrap}>
          <ConversationalAiInput
            key={composerVersion} initialText={resolvedPrompt} isReply={Boolean(question)}
            currentCity={parsedPlan.city} templateCategoryId={templateCategoryId}
            onCustomize={draft=>{setStarterDraft(draft);setShowValidationSheet(true);}}
            onClear={()=>{setCurrentPrompt('');setTemplateCategoryId(undefined);setStarterDraft(undefined);}}
            busy={isGenerating}
            onSubmit={handlePromptSubmit}
          />
        </View>

        {/* ──── 3. AI STRUCTURED INTERPRETATION CARD ──── */}
        {!lastMessage && !categories.length && !question && !plannerError && !isGenerating && !brief.current && (
          <PlannerStarterIdeas city={params.city||currentLocationCity} onChoose={(example,id)=>{setTemplateCategoryId(id);setCurrentPrompt(example);setComposerVersion(version=>version+1);}} />
        )}

        {(categories.length > 0 && !question && !plannerError) && <AiInterpretationCard
          plan={parsedPlan}
          onEditPress={() => setShowValidationSheet(true)}
        />}

        {/* ──── 4. SMART BUDGET ALLOCATION MATRIX ──── */}
        {isGenerating ? <View style={{ marginHorizontal: 16, marginBottom: 16, gap: 8 }}><ActivityIndicator color={legacyColorValues["palette-legacy-6f46d9113a"]} /><Text style={{ color: legacyColorValues["palette-legacy-6f46d9113a"] }}>Planning your services and checking local estimates…</Text></View> : null}
        {plannerError ? <Text style={{ marginHorizontal: 16, marginBottom: 16, color: legacyColorValues["palette-legacy-f4d6ea0955"] }}>{plannerError}</Text> : null}
        {categories.length > 0 ? <BudgetAllocationMatrix
          totalBudget={parsedPlan.totalBudget}
          guestCount={parsedPlan.guestCount}
          categories={categories}
          reasoning={reasoning}
          aiGenerated={aiGenerated}
          provider={aiProvider}
          model={aiModel}
        /> : null}
        {plannerEvidence ? <AiPlannerPackagesSection evidence={plannerEvidence} /> : null}

        {/* ──── 5. AI MATCHED LOCAL VENDORS ──── */}

        {categories.length > 0 ? <View style={styles.actionHub}>
          <View style={styles.hubHeader}>
            <BookmarkCheck size={14} color={legacyColorValues["palette-legacy-6f46d9113a"]} />
            <Text style={styles.hubTitle}>Your next steps</Text>
          </View>

          <VellureButton
            variant="solid" style={styles.savePlanButton}
            onPress={handleSavePlan}
            disabled={isGenerating || !categories.length || Boolean(plannerError)}
            activeOpacity={0.88}
            accessibilityRole="button"
            accessibilityLabel="Save to My Event"
          >
            <FolderKanban size={16} color={a.onAccent} />
            <Text style={styles.savePlanLabel}>Save to My Event</Text>
          </VellureButton>

        </View> : null}

      </ScrollView>

      {/* Quick Validation / Parameter Fine-Tuning Sheet */}
      <QuickValidationSheet
        visible={showValidationSheet}
        suggestInitialServices={!currentPrompt.trim() && !brief.current && !parsedPlan.confirmedDetails}
        initialValues={{
          eventType: parsedPlan.eventType,categoryId:brief.current?.categoryId||parsedPlan.categoryId,styleId:parsedPlan.styleId,
          city: brief.current?.city ?? params.city ?? (parsedPlan.confirmedDetails ? parsedPlan.city : ''),
          guestCount: brief.current?.guests ?? (parsedPlan.confirmedDetails ? parsedPlan.guestCount : 0),
          totalBudget: brief.current?.budgetPaise != null ? brief.current.budgetPaise / 100 : parsedPlan.confirmedDetails ? parsedPlan.totalBudget : 0,
          venueStatus: brief.current?.venue,
          theme: currentPrompt.trim() || parsedPlan.confirmedDetails ? parsedPlan.theme : "",
          date: parsedPlan.eventDate || '',
          requiredServices: brief.current || parsedPlan.confirmedDetails ? parsedPlan.requiredServices : [],
          ...starterDraft,
        }}

        onClose={() => {setShowValidationSheet(false);setStarterDraft(undefined);}}
        onApply={handleApplyValidation}
      />

    </FloralCanvas>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: a.background,
  },
  centerScreen: {
    flex: 1,
    backgroundColor: a.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  loadingText: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 13,
    fontWeight: '700',
    marginTop: 14,
    textAlign: 'center',
  },
  scrollContent: {
    width: '100%', maxWidth: 760, alignSelf: 'center', paddingBottom: 52
  },
  header: { paddingTop: 22, paddingHorizontal: 16, marginBottom: 4, gap: 4 },
  brand: { color: colors.primary, fontFamily: typography.serif, fontSize: 25, marginBottom: 15 },
  headerRow:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:8},
  newPlan:{flexDirection:'row',alignItems:'center',gap:6,minHeight:39,paddingHorizontal:11,borderRadius:20,borderColor:a.line,borderWidth:1,backgroundColor:a.surface},
  newPlanText:{fontFamily:typography.medium,fontSize:12,color:a.accent},
  headerTitle: { color: a.ink, fontSize: 28, lineHeight: 34, fontFamily: typography.medium },
  headerSubtitle: { color: colors.textSecondary, fontSize: 15, lineHeight: 22, fontFamily: typography.sans },
  conversation: { marginHorizontal: 16, marginTop: 12, padding: 13, gap: 5, borderRadius: 12, borderColor: a.line, borderWidth: 1, backgroundColor: a.surface },
  conversationLabel: { fontFamily: typography.medium, fontSize: 13, color: a.accent },
  conversationCopy: { fontFamily: typography.sans, fontSize: 16, lineHeight: 22, color: a.ink },
  promptWrap: {
    paddingHorizontal: 16,
    marginTop: 12,
    marginBottom: 16,
  },
  actionHub: {
    backgroundColor: a.surface,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: a.line,
    marginHorizontal: 16,
    shadowColor: legacyColorValues["palette-legacy-6f46d9113a"],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  hubHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  hubTitle: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  savePlanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: a.accent,
    paddingVertical: 14,
    borderRadius: 14,
    gap: 8,
    marginBottom: 10,
  },
  savePlanLabel: {
    color: a.onAccent,
    fontSize: 13,
    fontWeight: '900',
  },
});
