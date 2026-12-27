export type CelebrationStudioVariant = 'concierge' | 'stories' | 'compare' | 'builder' | 'journey';

export type CelebrationStudioState = {
  variant: CelebrationStudioVariant;
  packageId: string;
  compareId: string;
  saved: string[];
  city: string;
  guests: number;
  budget: number;
  date: string;
  selectedServices: boolean[];
  partnerSwaps: Record<string, number>;
  budgetOnly: boolean;
  milestone: number;
};

export const defaultCelebrationStudioState: CelebrationStudioState = {
  variant: 'concierge',
  packageId: 'signature',
  compareId: 'essential',
  saved: [],
  city: 'Patiala',
  guests: 150,
  budget: 400000,
  date: '2027-02-14',
  selectedServices: [true, true, true, true],
  partnerSwaps: {},
  budgetOnly: false,
  milestone: 1,
};

const STORAGE_KEY = 'vellure_celebration_studio_v1';
let memoryState = defaultCelebrationStudioState;

export function loadCelebrationStudioState(): CelebrationStudioState {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<CelebrationStudioState>;
        memoryState = sanitizeCelebrationStudioState(parsed);
      }
    } catch (_) {}
  }
  return { ...memoryState, saved: [...memoryState.saved], selectedServices: [...memoryState.selectedServices], partnerSwaps: { ...memoryState.partnerSwaps } };
}

export function saveCelebrationStudioState(state: CelebrationStudioState) {
  memoryState = sanitizeCelebrationStudioState(state);
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryState));
    } catch (_) {}
  }
}

function sanitizeCelebrationStudioState(input: Partial<CelebrationStudioState>): CelebrationStudioState {
  const variants: CelebrationStudioVariant[] = ['concierge', 'stories', 'compare', 'builder', 'journey'];
  const packageIds = ['essential', 'signature', 'evening'];
  const selectedServices = Array.isArray(input.selectedServices) && input.selectedServices.length === 4
    ? input.selectedServices.map(Boolean)
    : defaultCelebrationStudioState.selectedServices;

  return {
    variant: variants.includes(input.variant as CelebrationStudioVariant) ? input.variant as CelebrationStudioVariant : 'concierge',
    packageId: packageIds.includes(input.packageId || '') ? input.packageId! : 'signature',
    compareId: packageIds.includes(input.compareId || '') ? input.compareId! : 'essential',
    saved: Array.isArray(input.saved) ? input.saved.filter((id) => packageIds.includes(id)) : [],
    city: typeof input.city === 'string' && input.city.trim() ? input.city.trim().slice(0, 40) : 'Patiala',
    guests: Number.isFinite(input.guests) ? Math.min(5000, Math.max(10, Number(input.guests))) : 150,
    budget: Number.isFinite(input.budget) ? Math.min(10000000, Math.max(50000, Number(input.budget))) : 400000,
    date: /^\d{4}-\d{2}-\d{2}$/.test(input.date || '') ? input.date! : '2027-02-14',
    selectedServices: selectedServices.some(Boolean) ? selectedServices : [true, false, false, false],
    partnerSwaps: input.partnerSwaps && typeof input.partnerSwaps === 'object' ? input.partnerSwaps : {},
    budgetOnly: Boolean(input.budgetOnly),
    milestone: Number.isInteger(input.milestone) ? Math.min(3, Math.max(0, Number(input.milestone))) : 1,
  };
}
