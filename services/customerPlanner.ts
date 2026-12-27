import type { PlannerBrief, PlannerResult } from '../../vellure-backend/local-pilot/models';
import { customerPilot } from './marketplacePilot';
import { createLocalBudgetPlan, type BudgetPlannerInput } from './localBudgetPlanner';

export type { PlannerBrief };
export type CustomerPlannerInput = BudgetPlannerInput & {
  previousBrief?: PlannerBrief;
  categoryId?:string;
  initialBrief?: PlannerBrief;
  useMessage?: boolean;
  venueStatus?: PlannerBrief['venue'];
  venueAnswer?: NonNullable<PlannerBrief['venue']>;
};
export type CustomerPlannerResult = Omit<ReturnType<typeof createLocalBudgetPlan>, 'provider'> & {
  brief: PlannerBrief;
  catalogue: PlannerResult;
  provider: 'ollama' | 'local-planner';
};

export class PlannerRequestError extends Error {
  constructor(message: string, public questions: string[] = [], public brief?: PlannerBrief, public missing: string[] = []) {
    super(message);
  }
}

export function plannerCategoryId(eventType?: string): string | undefined {
  const key = (eventType || '').toLowerCase().trim().replace(/[_-]/g, ' ');
  if (/ramayan/.test(key)) return 'ramayan-path';
  if (/havan|hawan/.test(key)) return 'havan';
  if (/birthday/.test(key)) return 'birthday';
  if (/anniversary/.test(key)) return 'anniversary';
  if (/baby shower/.test(key)) return 'baby-shower';
  if (/corporate/.test(key)) return 'corporate';
  if (/wedding|shaadi|shadi|marriage/.test(key)) return 'wedding';
}

export async function generateBudgetMatch(input: CustomerPlannerInput): Promise<CustomerPlannerResult> {
  let brief: PlannerBrief = { ...input.initialBrief, ...input.previousBrief };
  const manual = input.useMessage === false || input.confirmedDetails === true;
  if (manual) {
    const categoryId=input.categoryId||plannerCategoryId(input.eventType);
    brief = {
      ...(brief.categoryId === categoryId ? brief : {}),
      categoryId,
      city: input.city.trim() || undefined,
      guests: input.guestCount > 0 ? input.guestCount : undefined,
      budgetPaise: input.totalBudget > 0 ? Math.round(input.totalBudget * 100) : undefined,
      date: input.date || undefined,
      venue: input.venueStatus ?? (input.services?.includes('venue') ? 'needed' : brief.venue ?? 'not-applicable'),
      services: input.services,
    };
  }
  if (input.venueAnswer) brief.venue = input.venueAnswer;
  const message = !manual && !input.venueAnswer ? input.description?.trim() : undefined;
  const session = await customerPilot.session();
  const catalogue = await customerPilot.plan(session.token, { message, brief, confirm: true });
  if (catalogue.missing.length || catalogue.question) {
    const question = catalogue.question ?? 'Please finish your event details.';
    throw new PlannerRequestError(question, [question], catalogue.brief, catalogue.missing);
  }
  const resolved = catalogue.brief;
  if (!resolved.guests || !resolved.budgetPaise || !resolved.city) throw new Error('The planner did not return complete event details.');
  const services = [...new Set([...(resolved.services ?? []), ...Object.values(resolved.functionServices ?? {}).flat()])]
    .filter((key) => (resolved.venue === 'needed' || key !== 'venue'))
    .map((key) => ({ music: 'live_music', mehndi: 'mehendi' })[key as 'music'|'mehndi'] ?? key);
  if (resolved.venue === 'needed' && !services.includes('venue')) services.unshift('venue');
  const estimate = createLocalBudgetPlan({
    ...input,
    city: resolved.city,
    guestCount: resolved.guests,
    totalBudget: resolved.budgetPaise / 100,
    eventType: resolved.categoryId,
    services,
  });
  const modelUsed = catalogue.source === 'local-ai';
  return {
    ...estimate,
    catalogue,
    brief: resolved,
    aiGenerated: modelUsed,
    provider: modelUsed ? 'ollama' : 'local-planner',
    model: modelUsed ? 'Ollama on this computer' : 'Guided planner',
    reasoning: catalogue.packages.length
      ? 'Packages below use published vendor prices. The budget chart is a separate estimate.'
      : 'The budget chart is an estimate. No complete priced package matched these details.',
  };
}

