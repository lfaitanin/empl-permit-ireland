/**
 * Spain arrival checklist.
 *
 * National steps and the Ireland public links are free. Community, city, and
 * reminders are paid. No fee, deadline, or local rule is written here unless
 * an official page is cited on the step. Missing sources stay in confirm.
 * This is not legal advice.
 */

export type WorkPermitScope = 'ireland' | 'spain' | 'both';

export type TrackId = 'work-permit' | 'nie-tie' | 'empadronamiento' | 'bank' | 'social-security';

export type LayerId = 'national' | 'community' | 'city';

export type StepPhase = 'before-leaving' | 'after-arrival' | 'unconfirmed';

export type StepStatus = 'todo' | 'confirm' | 'done';

export type Access = 'free' | 'paid';

export interface Answers {
  nationality: string;
  visaType: string;
  communityId: string;
  city: string;
  workPermitScope: WorkPermitScope;
}

export interface Step {
  id: string;
  trackId: TrackId;
  layer: LayerId;
  access: Access;
  title: string;
  body: string;
  phase: StepPhase;
  defaultStatus: StepStatus;
  href?: string;
  /** Public Ireland explorer page. Not the next step when the scope is Spain only. */
  irelandHandoff: boolean;
  /** Paid steps show a reminder. The date is never invented. */
  reminder: boolean;
}

export interface Layer {
  id: LayerId;
  access: Access;
  steps: Step[];
}

export interface Track {
  id: TrackId;
  title: string;
  blurb: string;
  layers: Layer[];
}

export interface Checklist {
  tracks: Track[];
}

export interface Territory {
  id: string;
  name: string;
  kind: 'community' | 'city';
}

/** Official names. Autonomous cities share the community question. */
export const TERRITORIES: readonly Territory[] = [
  { id: 'andalucia', name: 'Andalucía', kind: 'community' },
  { id: 'aragon', name: 'Aragón', kind: 'community' },
  { id: 'canarias', name: 'Canarias', kind: 'community' },
  { id: 'cantabria', name: 'Cantabria', kind: 'community' },
  { id: 'castilla-la-mancha', name: 'Castilla-La Mancha', kind: 'community' },
  { id: 'castilla-y-leon', name: 'Castilla y León', kind: 'community' },
  { id: 'cataluna', name: 'Cataluña', kind: 'community' },
  { id: 'comunidad-de-madrid', name: 'Comunidad de Madrid', kind: 'community' },
  { id: 'comunidad-foral-de-navarra', name: 'Comunidad Foral de Navarra', kind: 'community' },
  { id: 'comunitat-valenciana', name: 'Comunitat Valenciana', kind: 'community' },
  { id: 'extremadura', name: 'Extremadura', kind: 'community' },
  { id: 'galicia', name: 'Galicia', kind: 'community' },
  { id: 'illes-balears', name: 'Illes Balears', kind: 'community' },
  { id: 'la-rioja', name: 'La Rioja', kind: 'community' },
  { id: 'pais-vasco', name: 'País Vasco', kind: 'community' },
  { id: 'principado-de-asturias', name: 'Principado de Asturias', kind: 'community' },
  { id: 'region-de-murcia', name: 'Región de Murcia', kind: 'community' },
  { id: 'ceuta', name: 'Ceuta', kind: 'city' },
  { id: 'melilla', name: 'Melilla', kind: 'city' },
];

export const SCOPE_LABEL: Record<WorkPermitScope, string> = {
  ireland: 'Irlanda',
  spain: 'Espanha',
  both: 'Irlanda e Espanha',
};

export const LAYER_LABEL: Record<LayerId, string> = {
  national: 'Nacional',
  community: 'Comunidade autônoma',
  city: 'Cidade',
};

export const ACCESS_LABEL: Record<Access, string> = {
  free: 'Grátis',
  paid: 'Pago',
};

export const STATUS_LABEL: Record<StepStatus, string> = {
  todo: 'Por fazer',
  confirm: 'Confirmar no local',
  done: 'Feito',
};

export const PHASE_LABEL: Record<StepPhase, string> = {
  'before-leaving': 'Antes de sair',
  'after-arrival': 'Depois de chegar',
  unconfirmed: 'Por confirmar',
};

const TRACK_META: readonly { id: TrackId; title: string; blurb: string }[] = [
  {
    id: 'work-permit',
    title: 'Visto de trabalho',
    blurb: 'Os passos da Irlanda abrem o explorador público em ie-work-permits.com. Este portal não tem conta nesse site e não chama API. O passo de Espanha fica em confirmar até haver página oficial.',
  },
  {
    id: 'nie-tie',
    title: 'NIE/TIE',
    blurb: 'Fica em confirmar até a página oficial de extranjería ou da polícia estar citada.',
  },
  {
    id: 'empadronamiento',
    title: 'Empadronamiento',
    blurb: 'A camada nacional fica em confirmar enquanto o empadronamiento for ato da câmara.',
  },
  {
    id: 'bank',
    title: 'Banco',
    blurb: 'A regra é a que o próprio banco publicar. Sem essa página, o passo fica em confirmar.',
  },
  {
    id: 'social-security',
    title: 'Seguridad social',
    blurb: 'Fica em confirmar até a página da Tesorería General de la Seguridad Social estar citada.',
  },
];

const IRELAND_HANDOFFS: readonly { slug: string; href: string; title: string; body: string }[] = [
  {
    slug: 'eligibility',
    href: 'https://www.ie-work-permits.com/eligibility',
    title: 'Elegibilidade por ocupação',
    body: 'Abra a página pública do explorador da Irlanda e procure a ocupação que você mesmo escrever. Salários, quotas e prazos ficam nessa página e não são copiados para este portal.',
  },
  {
    slug: 'visa-guide',
    href: 'https://www.ie-work-permits.com/visa-guide',
    title: 'Stamps e permissões',
    body: 'Abra a página pública de stamps e permissões no explorador da Irlanda. As regras ficam nessa página e não são copiadas para este portal.',
  },
  {
    slug: 'apply',
    href: 'https://www.ie-work-permits.com/apply',
    title: 'Como pedir no portal EPOS',
    body: 'Abra a página pública de como pedir no explorador da Irlanda. A conta e o pagamento são no portal que essa página indica. Este portal não entra lá, não envia o pedido e não guarda credenciais. Nenhum valor de taxa é copiado para aqui.',
  },
  {
    slug: 'occupations',
    href: 'https://www.ie-work-permits.com/occupations',
    title: 'Ocupações',
    body: 'Abra esta página pública do explorador da Irlanda. Os números ficam nela e não são copiados para este portal.',
  },
  {
    slug: 'companies',
    href: 'https://www.ie-work-permits.com/companies',
    title: 'Empresas que receberam permits',
    body: 'Abra esta página pública do explorador da Irlanda. Os números ficam nela e não são copiados para este portal.',
  },
  {
    slug: 'sectors',
    href: 'https://www.ie-work-permits.com/sectors',
    title: 'Setores',
    body: 'Abra esta página pública do explorador da Irlanda. Os números ficam nela e não são copiados para este portal.',
  },
  {
    slug: 'counties',
    href: 'https://www.ie-work-permits.com/counties',
    title: 'Condados',
    body: 'Abra esta página pública do explorador da Irlanda. Os números ficam nela e não são copiados para este portal.',
  },
  {
    slug: 'nationalities',
    href: 'https://www.ie-work-permits.com/nationalities',
    title: 'Nacionalidades',
    body: 'Abra esta página pública do explorador da Irlanda. Os números ficam nela e não são copiados para este portal.',
  },
];

const STEP_STATUSES: readonly StepStatus[] = ['todo', 'confirm', 'done'];

export function isStepStatus(value: unknown): value is StepStatus {
  return typeof value === 'string' && (STEP_STATUSES as readonly string[]).includes(value);
}

export function isPaidLayerStepId(id: string): boolean {
  return /:(community|city)$/.test(id);
}

export function communityById(id: string): Territory | undefined {
  return TERRITORIES.find(territory => territory.id === id);
}

export function stepDomId(id: string): string {
  return `passo-${id.replace(/[^a-z0-9]+/gi, '-')}`;
}

function asText(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

/** Accepts any nationality. Returns null until the five answers are usable. */
export function toAnswers(input: unknown): Answers | null {
  if (!input || typeof input !== 'object') return null;
  const data = input as Record<string, unknown>;
  const nationality = asText(data.nationality).trim();
  const visaType = asText(data.visaType).trim();
  const city = asText(data.city).trim();
  const communityId = asText(data.communityId).trim();
  const scope = asText(data.workPermitScope);
  if (!nationality || !visaType || !city || !communityById(communityId)) return null;
  if (scope !== 'ireland' && scope !== 'spain' && scope !== 'both') return null;
  return { nationality, visaType, communityId, city, workPermitScope: scope };
}

function freeStep(partial: Omit<Step, 'access' | 'phase' | 'reminder' | 'irelandHandoff'> & { irelandHandoff?: boolean }): Step {
  return {
    access: 'free',
    phase: 'unconfirmed',
    reminder: false,
    irelandHandoff: partial.irelandHandoff ?? false,
    ...partial,
  };
}

function paidStep(trackId: TrackId, layer: 'community' | 'city', title: string, body: string): Step {
  return {
    id: `${trackId}:${layer}`,
    trackId,
    layer,
    access: 'paid',
    title,
    body,
    phase: 'unconfirmed',
    defaultStatus: 'confirm',
    irelandHandoff: false,
    reminder: true,
  };
}

function nationalConfirm(trackId: TrackId, title: string, body: string, slug = 'national'): Step {
  return freeStep({
    id: slug === 'national' ? `${trackId}:national` : `${trackId}:national:${slug}`,
    trackId,
    layer: 'national',
    title,
    body,
    defaultStatus: 'confirm',
  });
}

export function buildChecklist(answers: Answers): Checklist {
  const territory = communityById(answers.communityId);
  if (!territory) throw new Error('Unknown autonomous community');
  const visa = answers.visaType;
  const city = answers.city;

  const nationalByTrack: Record<TrackId, Step[]> = {
    'work-permit': [
      ...IRELAND_HANDOFFS.map(handoff => freeStep({
        id: `work-permit:national:${handoff.slug}`,
        trackId: 'work-permit',
        layer: 'national',
        title: handoff.title,
        body: handoff.body,
        defaultStatus: 'todo',
        href: handoff.href,
        irelandHandoff: true,
      })),
      nationalConfirm(
        'work-permit',
        'Autorização de trabalho na Espanha',
        `Você indicou: ${visa}. A página oficial espanhola dessa autorização ainda não está citada. Este passo fica em confirmar. Nenhuma taxa, prazo ou documento entra sem essa página.`,
        'spain',
      ),
    ],
    'nie-tie': [
      nationalConfirm(
        'nie-tie',
        'NIE/TIE',
        `Para o visto que você indicou (${visa}), a página oficial de extranjería ou da polícia ainda não está citada. Este passo fica em confirmar.`,
      ),
    ],
    empadronamiento: [
      nationalConfirm(
        'empadronamiento',
        'Empadronamiento',
        'A camada nacional fica em confirmar enquanto o empadronamiento for ato da câmara. Nenhuma regra de município entra nesta camada.',
      ),
    ],
    bank: [
      nationalConfirm(
        'bank',
        'Banco',
        'A regra é a que o próprio banco publicar para a conta que você for abrir. Sem essa página, este passo fica em confirmar.',
      ),
    ],
    'social-security': [
      nationalConfirm(
        'social-security',
        'Seguridad social',
        'A página oficial da Tesorería General de la Seguridad Social ainda não está citada. Este passo fica em confirmar. Nenhum prazo entra sem essa página.',
      ),
    ],
  };

  return {
    tracks: TRACK_META.map(meta => ({
      id: meta.id,
      title: meta.title,
      blurb: meta.blurb,
      layers: [
        { id: 'national', access: 'free', steps: nationalByTrack[meta.id] },
        {
          id: 'community',
          access: 'paid',
          steps: [
            paidStep(
              meta.id,
              'community',
              `${meta.title} na comunidade`,
              `${territory.name} ainda não tem página oficial citada nesta trilha. Nenhuma regra desta comunidade entra sem essa página. Confirme no local.`,
            ),
          ],
        },
        {
          id: 'city',
          access: 'paid',
          steps: [
            paidStep(
              meta.id,
              'city',
              `${meta.title} na cidade`,
              `${city} ainda não tem página oficial citada nesta trilha. Nenhuma regra desta cidade entra sem essa página. Confirme no local.`,
            ),
          ],
        },
      ],
    })),
  };
}

export function allSteps(checklist: Checklist): Step[] {
  return checklist.tracks.flatMap(track => track.layers.flatMap(layer => layer.steps));
}

/** Paid steps stay in their default state until a purchase exists. */
export function stepStatus(step: Step, saved: Record<string, StepStatus>): StepStatus {
  if (step.access === 'paid') return step.defaultStatus;
  const value = saved[step.id];
  return isStepStatus(value) ? value : step.defaultStatus;
}

/**
 * Next open step. Ireland links are skipped when the scope is Spain only.
 * Locked paid steps are skipped until every free step that counts is done.
 */
export function nextStep(
  checklist: Checklist,
  answers: Answers,
  saved: Record<string, StepStatus>,
): Step | null {
  const steps = allSteps(checklist);
  const open = (step: Step) => stepStatus(step, saved) !== 'done';
  const counts = (step: Step) => !(step.irelandHandoff && answers.workPermitScope === 'spain');

  const free = steps.find(step => step.access === 'free' && counts(step) && open(step));
  if (free) return free;
  return steps.find(step => step.access === 'paid' && open(step)) ?? null;
}

export function countProgress(steps: readonly Step[], saved: Record<string, StepStatus>): { done: number; total: number } {
  return {
    done: steps.filter(step => stepStatus(step, saved) === 'done').length,
    total: steps.length,
  };
}

/** Drops community and city state. Those layers rebuild from the current answers. */
export function freeStatusOnly(saved: Record<string, StepStatus>): Record<string, StepStatus> {
  const kept: Record<string, StepStatus> = {};
  for (const [id, status] of Object.entries(saved)) {
    if (!isStepStatus(status) || isPaidLayerStepId(id)) continue;
    kept[id] = status;
  }
  return kept;
}
