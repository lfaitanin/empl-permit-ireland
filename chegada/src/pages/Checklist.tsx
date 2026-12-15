import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ExternalLink, Lock } from 'lucide-react'
import {
  ACCESS_LABEL,
  LAYER_LABEL,
  PHASE_LABEL,
  SCOPE_LABEL,
  STATUS_LABEL,
  allSteps,
  buildChecklist,
  communityById,
  countProgress,
  nextStep,
  stepDomId,
  stepStatus,
  type Step,
  type StepStatus,
} from '../model'
import { clearProfile, saveProfile } from '../storage'
import { useProfile } from '../useProfile'

function IrelandLink({ href }: { href: string }) {
  const path = href.replace('https://www.ie-work-permits.com', '')
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-3 flex w-fit items-center gap-1 text-sm font-medium text-teal-800"
    >
      Abrir ie-work-permits.com{path}
      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
    </a>
  )
}

function StatusButtons({
  step,
  current,
  onChange,
}: {
  step: Step
  current: StepStatus
  onChange: (status: StepStatus) => void
}) {
  const statuses: StepStatus[] = ['todo', 'confirm', 'done']
  return (
    <div role="group" aria-label={`Estado de ${step.title}`} className="mt-3 flex flex-wrap gap-2">
      {statuses.map(status => {
        const selected = current === status
        return (
          <button
            key={status}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(status)}
            className={`min-h-11 rounded-lg border px-3 text-sm font-medium ${
              selected ? 'border-teal-800 bg-teal-800 text-white' : 'border-stone-300 bg-white text-stone-800'
            }`}
          >
            {STATUS_LABEL[status]}
          </button>
        )
      })}
    </div>
  )
}

export default function Checklist() {
  const profile = useProfile()
  const [openId, setOpenId] = useState<string | null>(null)

  if (!profile) {
    return (
      <div className="mx-auto max-w-lg px-4 pt-8">
        <h1 className="text-3xl font-semibold tracking-tight">Sua checklist</h1>
        <p className="mt-3 text-stone-600">Ainda não há respostas neste navegador.</p>
        <Link to="/comecar" className="mt-6 inline-flex min-h-12 items-center rounded-xl bg-teal-800 px-5 text-sm font-semibold text-white no-underline">
          Começar
        </Link>
      </div>
    )
  }

  const savedProfile = profile
  const checklist = buildChecklist(savedProfile.answers)
  const territory = communityById(savedProfile.answers.communityId)
  const next = nextStep(checklist, savedProfile.answers, savedProfile.status)
  const overall = countProgress(allSteps(checklist), savedProfile.status)
  const shownId = openId ?? next?.id
  const spainAsideId = savedProfile.answers.workPermitScope === 'spain'
    ? allSteps(checklist).find(step => step.irelandHandoff)?.id
    : undefined

  function setStatus(step: Step, status: StepStatus) {
    if (step.access !== 'free') return
    saveProfile({
      ...savedProfile,
      status: { ...savedProfile.status, [step.id]: status },
      updatedAt: new Date().toISOString(),
    })
    setOpenId(null)
  }

  return (
    <div className="mx-auto max-w-lg px-4 pt-8 pb-4">
      <div className="flex items-end justify-between gap-3">
        <h1 className="text-3xl font-semibold tracking-tight">Sua chegada</h1>
        <p className="text-sm text-stone-500">{overall.done} de {overall.total}</p>
      </div>
      <p className="mt-2 text-sm text-stone-600">
        {savedProfile.answers.nationality} · {savedProfile.answers.visaType} · {territory?.name} · {savedProfile.answers.city} · {SCOPE_LABEL[savedProfile.answers.workPermitScope]}
      </p>
      <p className="mt-1 text-sm text-stone-500">
        Para {savedProfile.answers.nationality}, sem página oficial, nenhum passo ganha regra dessa nacionalidade.
      </p>

      {next && (
        <section className={`mt-5 rounded-2xl border p-4 ${next.access === 'paid' ? 'border-amber-200 bg-amber-50' : 'border-teal-200 bg-white'}`}>
          <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">Próximo passo</p>
          <h2 className="mt-1 text-xl font-semibold">{next.title}</h2>
          <p className="mt-1 text-xs text-stone-500">
            {ACCESS_LABEL[next.access]} · Fase: {PHASE_LABEL[next.phase]} · {STATUS_LABEL[stepStatus(next, savedProfile.status)]}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-stone-700">{next.body}</p>
          {next.href && <IrelandLink href={next.href} />}
          {next.access === 'paid' && (
            <p className="mt-3 text-sm text-amber-950">
              Este passo é pago. A compra ainda não está ligada. O preço em euros fica por fixar.
            </p>
          )}
          <a href={`#${stepDomId(next.id)}`} className="mt-3 inline-block text-sm text-stone-600 underline">
            Ver na lista
          </a>
        </section>
      )}

      <div className="mt-6 space-y-4">
        {checklist.tracks.map((track, index) => {
          const progress = countProgress(track.layers.flatMap(layer => layer.steps), savedProfile.status)
          return (
            <section key={track.id} className="rounded-2xl border border-stone-200 bg-white">
              <header className="border-b border-stone-100 px-4 py-3">
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="font-semibold">
                    <span className="mr-2 text-teal-800">{index + 1}</span>
                    {track.title}
                  </h2>
                  <span className="text-xs text-stone-500">{progress.done} de {progress.total}</span>
                </div>
                <p className="mt-1 text-sm leading-relaxed text-stone-600">{track.blurb}</p>
              </header>
              <div className="px-4 py-2">
                {track.layers.map(layer => (
                  <div key={layer.id} className="py-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                      {LAYER_LABEL[layer.id]}
                      {layer.id === 'community' && territory ? ` · ${territory.name}` : ''}
                      {layer.id === 'city' ? ` · ${savedProfile.answers.city}` : ''}
                      <span className="ml-2 normal-case tracking-normal">{ACCESS_LABEL[layer.access]}</span>
                    </h3>
                    <ul className="mt-1">
                      {layer.steps.map(step => {
                        const current = stepStatus(step, savedProfile.status)
                        const open = shownId === step.id
                        const locked = step.access === 'paid'
                        return (
                          <li key={step.id} id={stepDomId(step.id)} className="scroll-mt-20 border-b border-stone-100 last:border-0">
                            {step.id === spainAsideId && (
                              <p className="py-2 text-sm text-stone-600">
                                Estes links da Irlanda ficam fora do próximo passo, porque você indicou só a Espanha. Eles continuam grátis.
                              </p>
                            )}
                            <button
                              type="button"
                              onClick={() => setOpenId(step.id === next?.id || open ? null : step.id)}
                              className="flex w-full items-start gap-3 py-3 text-left"
                              aria-expanded={open}
                            >
                              <span className={`mt-0.5 text-sm ${current === 'done' ? 'text-teal-700' : 'text-stone-400'}`} aria-hidden="true">
                                {current === 'done' ? '✓' : '○'}
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block font-medium">{step.title}</span>
                                <span className="mt-0.5 block text-xs text-stone-500">
                                  {STATUS_LABEL[current]}
                                  {locked && ' · Pago'}
                                  {open && step.id === next?.id ? ' · Próximo passo' : ''}
                                </span>
                              </span>
                              {locked && <Lock className="mt-1 h-3.5 w-3.5 text-amber-700" aria-hidden="true" />}
                            </button>
                            {open && (
                              <div className="pb-4 pl-7">
                                <p className="text-sm leading-relaxed text-stone-700">{step.body}</p>
                                {step.href ? <IrelandLink href={step.href} /> : (
                                  <p className="mt-2 text-xs text-stone-500">Fonte oficial por citar.</p>
                                )}
                                {locked ? (
                                  <div className="mt-3 rounded-xl bg-amber-50 px-3 py-3 text-sm text-amber-950">
                                    <p>Estado: {STATUS_LABEL[current]}. A compra desbloqueia mudar este estado.</p>
                                    <p className="mt-2">
                                      Lembrete: sem data. Ela só entra quando você a confirma, ou quando uma página oficial a citar. Não é um prazo legal.
                                    </p>
                                    <p className="mt-2">O preço em euros fica por fixar.</p>
                                  </div>
                                ) : (
                                  <StatusButtons step={step} current={current} onChange={status => setStatus(step, status)} />
                                )}
                              </div>
                            )}
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )
        })}
      </div>

      <div className="mt-4 flex gap-4 text-sm">
        <Link to="/comecar" className="font-medium text-teal-800 no-underline">Alterar respostas</Link>
        <button
          type="button"
          onClick={() => clearProfile()}
          className="text-stone-500"
        >
          Apagar deste navegador
        </button>
      </div>
    </div>
  )
}
