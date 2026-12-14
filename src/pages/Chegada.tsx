import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type RefObject } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Lock } from 'lucide-react';
import { useSEO } from '../hooks/useSEO';
import { useLang } from '../i18n/LangContext';
import {
  ACCESS_LABEL,
  LAYER_LABEL,
  PHASE_LABEL,
  SCOPE_LABEL,
  STATUS_LABEL,
  TERRITORIES,
  allSteps,
  buildChecklist,
  communityById,
  countProgress,
  freeStatusOnly,
  nextStep,
  stepDomId,
  stepStatus,
  toAnswers,
  type Answers,
  type Checklist,
  type Step,
  type StepStatus,
  type WorkPermitScope,
} from '../chegada/model';
import {
  clearProfile,
  getProfileSnapshot,
  getServerProfileSnapshot,
  saveProfile,
  subscribeProfile,
  type Profile,
} from '../chegada/storage';

const PRICE_NOTE = 'O preço em euros fica por fixar.';

const DISCLAIMER = 'Não substitui advogado, consulado, polícia, câmara, Segurança Social, nem o Department of Enterprise, Tourism and Employment da Irlanda. Onde falta a página oficial, o passo fica em confirmar. Você marca o que fez. Este site não verifica o ato.';

type Draft = {
  nationality: string;
  visaType: string;
  communityId: string;
  city: string;
  workPermitScope: WorkPermitScope | '';
};

const EMPTY_DRAFT: Draft = {
  nationality: '',
  visaType: '',
  communityId: '',
  city: '',
  workPermitScope: '',
};

const fieldClass = 'mt-1 w-full px-3 py-2.5 border border-gray-300 rounded-lg text-base bg-white focus:outline-none focus:ring-2 focus:ring-blue-500';

function Disclaimer() {
  return (
    <p role="note" className="text-sm text-amber-950 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2.5 leading-relaxed">
      <strong className="font-semibold">Isto não é aconselhamento jurídico.</strong> {DISCLAIMER}
    </p>
  );
}

function PriceBoundary() {
  return (
    <p className="text-sm text-gray-600 leading-relaxed">
      A camada nacional e os links do visto de trabalho da Irlanda são grátis. A comunidade, a cidade e os lembretes são pagos.
      A compra ainda não está ligada a este site. {PRICE_NOTE}
    </p>
  );
}

function AnswersForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  initial: Answers | null;
  submitLabel: string;
  onSubmit: (answers: Answers) => void;
  onCancel?: () => void;
}) {
  const [draft, setDraft] = useState<Draft>(() => initial ? { ...initial } : EMPTY_DRAFT);
  const [error, setError] = useState('');
  const communities = TERRITORIES.filter(territory => territory.kind === 'community');
  const autonomousCities = TERRITORIES.filter(territory => territory.kind === 'city');

  function update<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft(current => ({ ...current, [key]: value }));
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const answers = toAnswers(draft);
    if (!answers) {
      setError('Preencha as cinco respostas.');
      return;
    }
    setError('');
    onSubmit(answers);
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 sm:p-6 space-y-4" noValidate>
      <label className="block text-sm">
        <span className="font-medium text-gray-900">1. Nacionalidade</span>
        <input
          value={draft.nationality}
          onChange={event => update('nationality', event.target.value)}
          required
          autoComplete="off"
          className={fieldClass}
        />
        <span className="mt-1 block text-xs text-gray-500">Qualquer nacionalidade. Sem página oficial, o passo fica em confirmar.</span>
      </label>

      <label className="block text-sm">
        <span className="font-medium text-gray-900">2. Tipo de visto ou autorização</span>
        <input
          value={draft.visaType}
          onChange={event => update('visaType', event.target.value)}
          required
          autoComplete="off"
          placeholder="O nome, como você o conhece"
          className={fieldClass}
        />
        <span className="mt-1 block text-xs text-gray-500">Qualquer tipo.</span>
      </label>

      <label className="block text-sm">
        <span className="font-medium text-gray-900">3. Comunidade autônoma</span>
        <select
          value={draft.communityId}
          onChange={event => update('communityId', event.target.value)}
          required
          className={fieldClass}
        >
          <option value="">Selecione</option>
          <optgroup label="Comunidades autônomas">
            {communities.map(territory => (
              <option key={territory.id} value={territory.id}>{territory.name}</option>
            ))}
          </optgroup>
          <optgroup label="Cidades autônomas">
            {autonomousCities.map(territory => (
              <option key={territory.id} value={territory.id}>{territory.name}</option>
            ))}
          </optgroup>
        </select>
        <span className="mt-1 block text-xs text-gray-500">Inclui Ceuta e Melilla.</span>
      </label>

      <label className="block text-sm">
        <span className="font-medium text-gray-900">4. Cidade</span>
        <input
          value={draft.city}
          onChange={event => update('city', event.target.value)}
          required
          autoComplete="off"
          className={fieldClass}
        />
        <span className="mt-1 block text-xs text-gray-500">Sem a página da câmara, a camada da cidade fica em confirmar.</span>
      </label>

      <fieldset>
        <legend className="text-sm font-medium text-gray-900">5. Visto de trabalho</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          {([
            ['ireland', 'Irlanda'],
            ['spain', 'Espanha'],
            ['both', 'Os dois'],
          ] as const).map(([value, label]) => (
            <label
              key={value}
              className={`flex items-center gap-2 rounded-lg border px-3 py-2.5 text-sm cursor-pointer ${
                draft.workPermitScope === value ? 'border-blue-600 bg-blue-50 text-blue-900' : 'border-gray-300 bg-white text-gray-800'
              }`}
            >
              <input
                type="radio"
                name="workPermitScope"
                value={value}
                checked={draft.workPermitScope === value}
                onChange={() => update('workPermitScope', value)}
                required
                className="accent-blue-600"
              />
              {label}
            </label>
          ))}
        </div>
        <span className="mt-1 block text-xs text-gray-500">Os links da Irlanda são páginas públicas deste site.</span>
      </fieldset>

      {error && <p className="text-sm text-red-700">{error}</p>}

      <div className="flex flex-wrap gap-2 pt-1">
        <button type="submit" className="px-4 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700">
          {submitLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="px-4 py-2.5 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50">
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}

function StatusButtons({
  step,
  current,
  onChange,
}: {
  step: Step;
  current: StepStatus;
  onChange: (status: StepStatus) => void;
}) {
  const statuses: StepStatus[] = ['todo', 'confirm', 'done'];
  return (
    <div role="group" aria-label={`Estado de ${step.title}`} className="flex flex-wrap gap-2 mt-3">
      {statuses.map(status => {
        const selected = current === status;
        return (
          <button
            key={status}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(status)}
            className={`min-h-10 px-3 py-1.5 rounded-lg border text-sm font-medium hover:border-gray-500 ${
              selected
                ? status === 'done'
                  ? 'bg-emerald-700 border-emerald-700 text-white'
                  : status === 'confirm'
                    ? 'bg-amber-700 border-amber-700 text-white'
                    : 'bg-gray-900 border-gray-900 text-white'
                : 'bg-white border-gray-300 text-gray-700'
            }`}
          >
            {STATUS_LABEL[status]}
          </button>
        );
      })}
    </div>
  );
}

function Reminder() {
  return (
    <div className="mt-3 pt-3 border-t border-amber-200">
      <div className="flex items-center gap-1.5 text-sm font-medium text-gray-900">
        <Bell className="w-3.5 h-3.5" aria-hidden="true" />
        <p>Lembrete</p>
      </div>
      <p className="text-xs text-gray-600 mt-1 leading-relaxed">
        Sem data. Ela só entra quando você a confirma, ou quando uma página oficial a citar. O lembrete não é um prazo legal. A compra desbloqueia confirmar a data.
      </p>
    </div>
  );
}

function StepCard({
  step,
  current,
  isNext,
  onChange,
}: {
  step: Step;
  current: StepStatus;
  isNext: boolean;
  onChange: (status: StepStatus) => void;
}) {
  const locked = step.access === 'paid';
  return (
    <article
      id={stepDomId(step.id)}
      aria-current={isNext ? 'step' : undefined}
      className={`scroll-mt-20 rounded-xl border p-4 ${
        locked ? 'bg-amber-50/60 border-amber-200' : 'bg-white border-gray-200'
      } ${isNext ? 'ring-2 ring-blue-500' : ''}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h4 className="font-semibold text-gray-900">{step.title}</h4>
        <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${
          locked ? 'bg-amber-100 text-amber-900' : 'bg-blue-50 text-blue-800'
        }`}>
          {locked && <Lock className="w-3 h-3" aria-hidden="true" />}
          {ACCESS_LABEL[step.access]}
        </span>
      </div>
      <p className="text-xs text-gray-500 mt-1">
        Fase: {PHASE_LABEL[step.phase]} · {STATUS_LABEL[current]}
        {isNext && ' · Próximo passo'}
      </p>
      <p className="text-sm text-gray-700 mt-2 leading-relaxed break-words">{step.body}</p>
      {step.href ? (
        <Link to={step.href} className="inline-flex mt-2 text-sm font-medium text-blue-700 hover:text-blue-900">
          Abrir {step.href}
        </Link>
      ) : (
        <p className="text-xs text-gray-500 mt-2">Fonte oficial por citar.</p>
      )}
      {locked ? (
        <p className="text-sm text-amber-950 mt-3">
          Estado: {STATUS_LABEL[current]}. A compra desbloqueia mudar este estado. {PRICE_NOTE}
        </p>
      ) : (
        <StatusButtons step={step} current={current} onChange={onChange} />
      )}
      {step.reminder && <Reminder />}
    </article>
  );
}

function ChecklistView({
  profile,
  checklist,
  onStatus,
  onEdit,
  onClear,
  nextHeadingRef,
}: {
  profile: Profile;
  checklist: Checklist;
  onStatus: (step: Step, status: StepStatus) => void;
  onEdit: () => void;
  onClear: () => void;
  nextHeadingRef: RefObject<HTMLHeadingElement | null>;
}) {
  const { answers, status } = profile;
  const territory = communityById(answers.communityId);
  const next = nextStep(checklist, answers, status);
  const overall = countProgress(allSteps(checklist), status);
  const spainAsideStepId = answers.workPermitScope === 'spain'
    ? allSteps(checklist).find(step => step.irelandHandoff)?.id
    : undefined;

  return (
    <div className="space-y-5">
      <section
        aria-live="polite"
        className={`rounded-xl border p-4 sm:p-5 ${next?.access === 'paid' ? 'bg-amber-50 border-amber-200' : 'bg-blue-50 border-blue-200'}`}
      >
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Próximo passo</p>
        {next ? (
          <>
            <h2 ref={nextHeadingRef} tabIndex={-1} className="scroll-mt-20 text-lg font-semibold text-gray-900 mt-1 outline-none">
              {next.title}
            </h2>
            <p className="text-xs text-gray-600 mt-1">
              {ACCESS_LABEL[next.access]} · Fase: {PHASE_LABEL[next.phase]} · {STATUS_LABEL[stepStatus(next, status)]}
            </p>
            <p className="text-sm text-gray-800 mt-2 leading-relaxed break-words">{next.body}</p>
            {next.access === 'paid' && (
              <p className="text-sm text-amber-950 mt-2">Este passo é pago. A compra ainda não está ligada a este site. {PRICE_NOTE}</p>
            )}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-3">
              {next.href && (
                <Link to={next.href} className="text-sm font-medium text-blue-700 hover:text-blue-900">
                  Abrir {next.href}
                </Link>
              )}
              <a href={`#${stepDomId(next.id)}`} className="text-sm text-gray-600 underline">
                Ver na lista
              </a>
            </div>
          </>
        ) : (
          <h2 ref={nextHeadingRef} tabIndex={-1} className="text-lg font-semibold text-gray-900 mt-1 outline-none">
            Não há próximo passo em aberto.
          </h2>
        )}
      </section>

      <section className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h2 className="text-base font-semibold text-gray-900">Suas respostas</h2>
          <p className="text-xs text-gray-500">{overall.done} de {overall.total} passos feitos</p>
        </div>
        <dl className="grid sm:grid-cols-2 gap-x-4 gap-y-3 mt-3 text-sm">
          <div>
            <dt className="text-gray-500">Nacionalidade</dt>
            <dd className="font-medium text-gray-900 break-words">{answers.nationality}</dd>
          </div>
          <div>
            <dt className="text-gray-500">Visto ou autorização</dt>
            <dd className="font-medium text-gray-900 break-words">{answers.visaType}</dd>
          </div>
          <div>
            <dt className="text-gray-500">Comunidade autônoma</dt>
            <dd className="font-medium text-gray-900 break-words">{territory?.name}</dd>
          </div>
          <div>
            <dt className="text-gray-500">Cidade</dt>
            <dd className="font-medium text-gray-900 break-words">{answers.city}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-gray-500">Visto de trabalho</dt>
            <dd className="font-medium text-gray-900">{SCOPE_LABEL[answers.workPermitScope]}</dd>
          </div>
        </dl>
        <p className="text-xs text-gray-500 mt-3">
          Para {answers.nationality}, sem página oficial, nenhum passo ganha regra dessa nacionalidade.
          As respostas e o estado dos passos nacionais ficam neste navegador.
        </p>
        <div className="flex flex-wrap gap-2 mt-3">
          <button type="button" onClick={onEdit} className="px-3 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-800 hover:bg-gray-50">
            Alterar respostas
          </button>
          <button type="button" onClick={onClear} className="px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:text-gray-900">
            Apagar deste navegador
          </button>
        </div>
      </section>

      {checklist.tracks.map(track => {
        const progress = countProgress(track.layers.flatMap(layer => layer.steps), status);
        return (
          <section key={track.id} className="bg-white rounded-xl border border-gray-200 shadow-sm">
            <details open className="group">
              <summary className="cursor-pointer list-none px-4 py-3 sm:px-5 flex items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
                <div>
                  <h2 className="font-semibold text-gray-900">{track.title}</h2>
                  <p className="text-xs text-gray-500 mt-0.5">{progress.done} de {progress.total} feitos</p>
                </div>
                <span className="text-gray-400 text-xs group-open:rotate-180 transition-transform" aria-hidden="true">▼</span>
              </summary>
              <div className="px-4 pb-4 sm:px-5 space-y-4">
                <p className="text-sm text-gray-600 leading-relaxed">{track.blurb}</p>
                {track.layers.map(layer => (
                  <div key={layer.id} className="space-y-2">
                    <h3 className="text-sm font-semibold text-gray-900 break-words">
                      {LAYER_LABEL[layer.id]}
                      {layer.id === 'community' && territory ? ` · ${territory.name}` : ''}
                      {layer.id === 'city' ? ` · ${answers.city}` : ''}
                      <span className={`ml-2 align-middle text-xs font-medium px-2 py-0.5 rounded-full ${
                        layer.access === 'paid' ? 'bg-amber-100 text-amber-900' : 'bg-blue-50 text-blue-800'
                      }`}>
                        {ACCESS_LABEL[layer.access]}
                      </span>
                    </h3>
                    {layer.steps.map(step => {
                      const showIrelandNote = step.id === spainAsideStepId;
                      return (
                        <div key={step.id} className="space-y-2">
                          {showIrelandNote && (
                            <p className="text-sm text-gray-600 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2">
                              Estes links da Irlanda ficam fora do próximo passo, porque você indicou só a Espanha. Eles continuam grátis.
                            </p>
                          )}
                          <StepCard
                            step={step}
                            current={stepStatus(step, status)}
                            isNext={next?.id === step.id}
                            onChange={value => onStatus(step, value)}
                          />
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </details>
          </section>
        );
      })}
    </div>
  );
}

export default function Chegada() {
  const { lang } = useLang();
  const profile = useSyncExternalStore(subscribeProfile, getProfileSnapshot, getServerProfileSnapshot);
  const [editing, setEditing] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const nextHeadingRef = useRef<HTMLHeadingElement>(null);
  const pendingFocus = useRef(false);

  useSEO({
    title: 'Chegada na Espanha',
    description: 'Checklist de chegada à Espanha para qualquer nacionalidade. Cinco trilhas em três camadas. Não é aconselhamento jurídico.',
    path: '/chegada',
  });

  useEffect(() => {
    if (!pendingFocus.current) return;
    pendingFocus.current = false;
    nextHeadingRef.current?.focus();
  }, [profile]);

  function handleSubmit(answers: Answers) {
    pendingFocus.current = true;
    setEditing(false);
    setSaveError(!saveProfile({
      version: 1,
      answers,
      status: freeStatusOnly(profile?.status ?? {}),
      updatedAt: new Date().toISOString(),
    }));
  }

  function handleStatus(step: Step, status: StepStatus) {
    if (!profile || step.access !== 'free') return;
    setSaveError(!saveProfile({
      ...profile,
      status: { ...profile.status, [step.id]: status },
      updatedAt: new Date().toISOString(),
    }));
  }

  function handleClear() {
    clearProfile();
    setEditing(false);
    setSaveError(false);
  }

  const showChecklist = profile && !editing;
  const checklist = showChecklist ? buildChecklist(profile.answers) : null;

  return (
    <div lang="pt" className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-4">
      <header className="space-y-3">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Chegada na Espanha</h1>
        {lang !== 'pt' && <p className="text-sm text-gray-500">Esta página está em português.</p>}
        <p className="text-gray-600 leading-relaxed">
          Responda cinco perguntas. A checklist monta cinco trilhas — visto de trabalho, NIE/TIE, empadronamiento, banco e seguridad social — cada uma com camada nacional, da comunidade autônoma e da cidade.
        </p>
        <PriceBoundary />
        <Disclaimer />
      </header>

      {saveError && (
        <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          Não foi possível guardar neste navegador. A checklist continua aberta nesta visita.
        </p>
      )}

      {showChecklist && checklist ? (
        <ChecklistView
          profile={profile}
          checklist={checklist}
          onStatus={handleStatus}
          onEdit={() => setEditing(true)}
          onClear={handleClear}
          nextHeadingRef={nextHeadingRef}
        />
      ) : (
        <AnswersForm
          initial={profile?.answers ?? null}
          submitLabel={profile ? 'Atualizar checklist' : 'Gerar checklist'}
          onSubmit={handleSubmit}
          onCancel={profile ? () => setEditing(false) : undefined}
        />
      )}

      {showChecklist && <Disclaimer />}
    </div>
  );
}
