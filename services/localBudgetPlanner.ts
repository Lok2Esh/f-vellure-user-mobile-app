import { legacyColorValues } from '../design-system/colors.generated';
import { PLANNER_SERVICES, getDefaultServicesForCelebration } from '../constants/plannerServices';

export type BudgetPlannerInput = {
  totalBudget: number;
  guestCount: number;
  city: string;
  vibe: string;
  eventType?: string;
  date?: string;
  description?: string;
  services?: string[];
  confirmedDetails?: boolean;
};

type PricingRule = { base: number; perGuest: number; lowFactor: number; highFactor: number; color: string; basis: string };

const RULES: Record<string, PricingRule> = {
  venue: { base: 110000, perGuest: 520, lowFactor: 0.8, highFactor: 1.45, color: legacyColorValues["palette-legacy-4e3d43fa5c"], basis: 'venue hire, standard furniture, and hospitality infrastructure' },
  catering: { base: 18000, perGuest: 1650, lowFactor: 0.82, highFactor: 1.55, color: legacyColorValues["palette-legacy-aa879c8c4b"], basis: 'multi-cuisine menu, service staff, and non-alcoholic beverages' },
  decor: { base: 125000, perGuest: 260, lowFactor: 0.72, highFactor: 1.65, color: legacyColorValues["palette-legacy-68baa0610b"], basis: 'stage or mandap, florals, entrance styling, and ambient lighting' },
  photography: { base: 95000, perGuest: 80, lowFactor: 0.78, highFactor: 1.5, color: legacyColorValues["palette-legacy-6e3f06d01c"], basis: 'candid and traditional photography for one event day' },
  videography: { base: 85000, perGuest: 55, lowFactor: 0.78, highFactor: 1.55, color: legacyColorValues["palette-legacy-c0b2704b81"], basis: 'cinematic coverage, highlight edit, and standard delivery' },
  makeup: { base: 42000, perGuest: 0, lowFactor: 0.75, highFactor: 1.8, color: legacyColorValues["palette-legacy-8ba2a1b30d"], basis: 'bridal makeup, hair, draping, and one trial consultation' },
  attire: { base: 120000, perGuest: 0, lowFactor: 0.65, highFactor: 2.2, color: legacyColorValues["palette-legacy-0070eb3882"], basis: 'indicative couple attire allowance' },
  live_music: { base: 65000, perGuest: 55, lowFactor: 0.75, highFactor: 1.7, color: legacyColorValues["palette-legacy-e922051643"], basis: 'live ensemble or premium DJ with performance setup' },
  entertainment: { base: 55000, perGuest: 65, lowFactor: 0.75, highFactor: 1.8, color: legacyColorValues["palette-legacy-e922051643"], basis: 'host, performers, and entertainment production' },
  mehendi: { base: 26000, perGuest: 65, lowFactor: 0.75, highFactor: 1.5, color: legacyColorValues["palette-legacy-cf969af249"], basis: 'bridal mehendi plus a small guest artist team' },
  priest: { base: 26000, perGuest: 0, lowFactor: 0.75, highFactor: 1.5, color: legacyColorValues["palette-legacy-f53902c657"], basis: 'ceremony officiant, guidance, and standard ritual requirements' },
  planning: { base: 65000, perGuest: 170, lowFactor: 0.8, highFactor: 1.5, color: legacyColorValues["palette-legacy-83beb59314"], basis: 'planning support, vendor coordination, and event-day management' },
  cake: { base: 12000, perGuest: 120, lowFactor: 0.75, highFactor: 1.55, color: legacyColorValues["palette-legacy-4ee3fd4f9c"], basis: 'designer cake and coordinated dessert portions' },
  transport: { base: 38000, perGuest: 120, lowFactor: 0.75, highFactor: 1.5, color: legacyColorValues["palette-legacy-23e30a2ec6"], basis: 'local guest movement and core vendor logistics' },
  accommodation: { base: 50000, perGuest: 950, lowFactor: 0.75, highFactor: 1.65, color: legacyColorValues["palette-legacy-01f59230b1"], basis: 'indicative rooms for a limited outstation guest group' },
  invitations: { base: 12000, perGuest: 180, lowFactor: 0.7, highFactor: 1.55, color: legacyColorValues["palette-legacy-df787ea87e"], basis: 'digital invitation plus limited premium printed stationery' },
  gifts: { base: 15000, perGuest: 450, lowFactor: 0.65, highFactor: 1.8, color: legacyColorValues["palette-legacy-fa19775f73"], basis: 'guest favors at a mid-premium per-person allowance' },
  sound_lighting: { base: 65000, perGuest: 80, lowFactor: 0.78, highFactor: 1.6, color: legacyColorValues["palette-legacy-0f48af6fd6"], basis: 'professional PA, stage lighting, console, and technicians' },
  security: { base: 24000, perGuest: 45, lowFactor: 0.8, highFactor: 1.4, color: legacyColorValues["palette-legacy-9a6621a0e9"], basis: 'guest access, valet coordination, and event security staff' },
};

const CITY_MULTIPLIERS: Record<string, number> = {
  mumbai: 1.28, delhi: 1.2, 'delhi ncr': 1.2, gurugram: 1.2, bengaluru: 1.16, bangalore: 1.16,
  goa: 1.22, udaipur: 1.2, jaipur: 1.1, hyderabad: 1.08, pune: 1.08, chandigarh: 1.06,
  ahmedabad: 1.02, patiala: 0.92, ludhiana: 0.95,
};

function resolveServiceKeys(input: BudgetPlannerInput): string[] {
  const requested = input.services ?? getDefaultServicesForCelebration(input.eventType || 'Wedding');
  const legacy: Record<string, string[]> = {
    'Venue & Catering': ['venue', 'catering'], 'Attire & Makeup': ['attire', 'makeup'],
    'Miscellaneous & Rituals': ['priest', 'invitations'], 'Entertainment & Music': ['live_music', 'sound_lighting'],
  };
  return [...new Set(requested.flatMap((value) => {
    if (legacy[value]) return legacy[value];
    const catalog = PLANNER_SERVICES.find((service) => service.key === value || service.name.toLowerCase() === value.toLowerCase());
    return catalog ? [catalog.key] : [];
  }))].filter((key) => Boolean(RULES[key]));
}

function eventMultiplier(eventType: string, vibe: string): number {
  const value = `${eventType} ${vibe}`.toLowerCase();
  let multiplier = /wedding|reception|destination/.test(value) ? 1.16 : /engagement|sangeet|mehendi/.test(value) ? 1.05 : 0.94;
  if (/royal|luxury|grand|heritage|palace/.test(value)) multiplier *= 1.18;
  if (/minimal|intimate|simple/.test(value)) multiplier *= 0.88;
  return multiplier;
}

export function createLocalBudgetPlan(input: BudgetPlannerInput) {
  const guestCount = Math.max(1, Number(input.guestCount) || 1);
  const totalBudget = Math.max(1, Number(input.totalBudget) || 1);
  const city = input.city || 'your city';
  const cityFactor = CITY_MULTIPLIERS[city.toLowerCase()] || 1;
  const celebrationFactor = eventMultiplier(input.eventType || 'Event', input.vibe || 'Elegant');
  const serviceKeys = resolveServiceKeys(input);
  const selectedKeys = serviceKeys;
  const contingency = selectedKeys.length ? Math.round(totalBudget * 0.08) : totalBudget;
  const spendableBudget = Math.max(0, totalBudget - contingency);
  const benchmarkItems = selectedKeys.map((key) => {
    const rule = RULES[key];
    return { key, rule, estimate: Math.round((rule.base + rule.perGuest * guestCount) * cityFactor * celebrationFactor) };
  });
  const benchmarkTotal = benchmarkItems.reduce((sum, item) => sum + item.estimate, 0);
  const fitFactor = benchmarkTotal > 0 ? spendableBudget / benchmarkTotal : 1;
  const categories = benchmarkItems.map((item, index) => {
    const catalog = PLANNER_SERVICES.find((service) => service.key === item.key);
    const amount = Math.floor(item.estimate * fitFactor);
    return {
      id: `pricing_${item.key}_${index}`, service: item.key, name: catalog?.name || item.key, amount,
      percentage: Math.round((amount / totalBudget) * 100), color: item.rule.color,
      lowEstimate: Math.round(item.estimate * item.rule.lowFactor), highEstimate: Math.round(item.estimate * item.rule.highFactor),
      basis: `${item.rule.basis}; adjusted for ${guestCount} guests and the ${city} market`,
    };
  });
  categories.push({ id: 'pricing_buffer', service: 'buffer', name: selectedKeys.length ? 'Contingency' : 'Unallocated budget', amount: contingency,
    percentage: Math.round((contingency / totalBudget) * 100), color: legacyColorValues["palette-legacy-bc8b11b568"], lowEstimate: contingency,
    highEstimate: contingency, basis: selectedKeys.length ? 'Budget set aside for changes and unforeseen expenses' : 'No pricing estimates for the selected services' });
  const allocated = categories.reduce((sum, category) => sum + category.amount, 0);
  categories[0].amount += totalBudget - allocated;
  categories[0].percentage = Math.round((categories[0].amount / totalBudget) * 100);
  const feasible = selectedKeys.length > 0 && totalBudget >= benchmarkTotal * 0.82;
  const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 });
  const checkedAt = new Date().toISOString();
  return {
    totalBudget, categories, lineItems: categories, matchedVendors: {}, aiGenerated: false,
    provider: 'local-planner' as const, model: 'vellure-india-pricing-v3', aiStatus: 'budget-estimate' as const,
    feasibility: feasible ? 'fits' : 'needs-quotes', interpretation: { services: selectedKeys }, clarificationQuestions: [],
    gaps: (feasible || !selectedKeys.length) ? [] : [`The ${money.format(totalBudget)} target is below the indicative ${money.format(benchmarkTotal)} mid-market scope. Confirm priorities or request local quotes.`],
    assumptions: [`Pricing uses a ${cityFactor.toFixed(2)} city-market factor and ${celebrationFactor.toFixed(2)} style factor.`, 'Figures are planning ranges before final vendor scope, availability, travel, and taxes.', `${Math.round((contingency / totalBudget) * 100)}% is protected as contingency.`],
    sources: [{ id: 'vellure-benchmark-v3', title: 'Vellure India event pricing benchmark v3', type: 'guide', checkedAt }],
    reasoning: `Built from ${selectedKeys.length} requested services using guest-scaled Indian baselines, a ${city} cost adjustment, celebration complexity, and a protected reserve. Final vendor quotes remain authoritative.`,
  };
}
