export type HeatingType = 'central' | 'individual' | 'unknown';

export interface WorkItemSpec {
  id: string;
  label: string;
  mode: 'per_sqm' | 'flat';
  minRate: number;
  maxRate: number;
}

export const WORK_ITEMS: readonly WorkItemSpec[] = [
  {
    id: 'paint',
    label: 'Peinture / murs',
    mode: 'per_sqm',
    minRate: 30,
    maxRate: 45,
  },
  {
    id: 'floors',
    label: 'Sols / parquet',
    mode: 'per_sqm',
    minRate: 45,
    maxRate: 70,
  },
  {
    id: 'elec',
    label: 'Électricité',
    mode: 'per_sqm',
    minRate: 80,
    maxRate: 120,
  },
  {
    id: 'insulation',
    label: 'Isolation / DPE',
    mode: 'per_sqm',
    minRate: 70,
    maxRate: 120,
  },
  {
    id: 'bathroom',
    label: 'Salle de bain',
    mode: 'flat',
    minRate: 5000,
    maxRate: 8000,
  },
  {
    id: 'kitchen',
    label: 'Cuisine',
    mode: 'flat',
    minRate: 5000,
    maxRate: 10000,
  },
  {
    id: 'windows',
    label: 'Fenêtres / vitrage',
    mode: 'flat',
    minRate: 3500,
    maxRate: 6000,
  },
];

export const DECISIVE_CRITERIA: readonly string[] = [
  'Double vitrage',
  'Ascenseur',
  'Parking / Box',
  'Cave',
  'Balcon / Terrasse',
  'Ravalement voté',
  'Humidité / Bruit',
  'Lumineux',
];

export const COOWNERSHIP_PRESETS: readonly string[] = [
  'Parties communes propres',
  'Travaux à prévoir',
  'Ravalement voté',
];

export const NEIGHBORHOOD_PRESETS: readonly string[] = [
  'Très calme',
  'Rue passante',
  'Sans vis-à-vis',
];

export const DISTRICT_PRESETS: readonly string[] = [
  'Transports proches',
  'Commerces à pied',
  'Écoles proches',
];

export interface VisitStructuredNotes {
  freeNotes: string;
  heating: HeatingType;
  criteria: string[];
  selectedWorks: string[];
  customWorkAmount: string;
  coOwnership: string;
  neighborhood: string;
  district: string;
}

export function estimateWorkRange(
  selectedWorks: readonly string[],
  surface?: number,
  customWorkAmountRaw?: string,
): { min: number; max: number } {
  const effectiveSurface =
    typeof surface === 'number' && Number.isFinite(surface) && surface > 0
      ? surface
      : 50;

  let min = 0;
  let max = 0;
  for (const id of selectedWorks) {
    const spec = WORK_ITEMS.find(item => item.id === id);
    if (!spec) {
      continue;
    }
    if (spec.mode === 'per_sqm') {
      min += Math.round(spec.minRate * effectiveSurface);
      max += Math.round(spec.maxRate * effectiveSurface);
    } else {
      min += spec.minRate;
      max += spec.maxRate;
    }
  }

  const custom = Number(
    (customWorkAmountRaw ?? '').replace(/\s+/g, '').replace(',', '.'),
  );
  if (Number.isFinite(custom) && custom > 0) {
    min += Math.round(custom);
    max += Math.round(custom);
  }

  return { min, max };
}

export function formatEuro(amount: number): string {
  return `${Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} €`;
}

const HEATING_LABELS: Record<HeatingType, string> = {
  central: 'Chauffage central',
  individual: 'Chauffage individuel',
  unknown: '',
};

export function serializeVisitNotes(
  state: VisitStructuredNotes,
  surface?: number,
  isApartment = true,
): string {
  const blocks: string[] = [];
  if (state.freeNotes.trim()) {
    blocks.push(state.freeNotes.trim());
  }

  const highlights: string[] = [];
  if (state.heating !== 'unknown') {
    highlights.push(HEATING_LABELS[state.heating]);
  }
  if (state.criteria.length > 0) {
    highlights.push(...state.criteria);
  }
  if (highlights.length > 0) {
    blocks.push(`[Points clés] ${highlights.join(', ')}`);
  }

  if (state.selectedWorks.length > 0 || state.customWorkAmount.trim()) {
    const labels = state.selectedWorks
      .map(id => WORK_ITEMS.find(w => w.id === id)?.label)
      .filter((v): v is string => Boolean(v));
    if (state.customWorkAmount.trim()) {
      labels.push(`Autre (${state.customWorkAmount.trim()} €)`);
    }
    const { min, max } = estimateWorkRange(
      state.selectedWorks,
      surface,
      state.customWorkAmount,
    );
    blocks.push(
      `[Travaux] ${labels.join(', ')} — Estimation : ${formatEuro(
        min,
      )} à ${formatEuro(max)}`,
    );
  }

  if (isApartment && state.coOwnership.trim()) {
    blocks.push(`[Copropriété] ${state.coOwnership.trim()}`);
  }
  if (state.neighborhood.trim()) {
    blocks.push(`[Voisinage] ${state.neighborhood.trim()}`);
  }
  if (state.district.trim()) {
    blocks.push(`[Quartier] ${state.district.trim()}`);
  }

  return blocks.join('\n\n');
}

export function parseVisitNotes(raw?: string): VisitStructuredNotes {
  const empty: VisitStructuredNotes = {
    freeNotes: '',
    heating: 'unknown',
    criteria: [],
    selectedWorks: [],
    customWorkAmount: '',
    coOwnership: '',
    neighborhood: '',
    district: '',
  };
  if (!raw?.trim()) {
    return empty;
  }

  const freeLines: string[] = [];
  for (const line of raw.split(/\n+/)) {
    const trimmed = line.trim();
    if (!trimmed) {
      continue;
    }
    if (trimmed.startsWith('[Points clés] ')) {
      const items = trimmed
        .slice('[Points clés] '.length)
        .split(', ')
        .map(s => s.trim());
      if (items.includes('Chauffage central')) {
        empty.heating = 'central';
      } else if (items.includes('Chauffage individuel')) {
        empty.heating = 'individual';
      }
      empty.criteria = items.filter(c => DECISIVE_CRITERIA.includes(c));
    } else if (trimmed.startsWith('[Travaux] ')) {
      const body = trimmed
        .slice('[Travaux] '.length)
        .split(' — Estimation : ')[0];
      const parts = body.split(', ').map(s => s.trim());
      empty.selectedWorks = WORK_ITEMS.filter(w => parts.includes(w.label)).map(
        w => w.id,
      );
      const customPart = parts.find(p => p.startsWith('Autre ('));
      if (customPart) {
        const match = customPart.match(/Autre \(([^)]+)\s*€\)/);
        if (match?.[1]) {
          empty.customWorkAmount = match[1].trim();
        }
      }
    } else if (trimmed.startsWith('[Copropriété] ')) {
      empty.coOwnership = trimmed.slice('[Copropriété] '.length);
    } else if (trimmed.startsWith('[Voisinage] ')) {
      empty.neighborhood = trimmed.slice('[Voisinage] '.length);
    } else if (trimmed.startsWith('[Quartier] ')) {
      empty.district = trimmed.slice('[Quartier] '.length);
    } else {
      freeLines.push(trimmed);
    }
  }
  empty.freeNotes = freeLines.join('\n');
  return empty;
}
