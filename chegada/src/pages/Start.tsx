import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { TERRITORIES, freeStatusOnly, toAnswers, type WorkPermitScope } from '../model'
import { saveProfile } from '../storage'
import { useProfile } from '../useProfile'

type Draft = {
  nationality: string
  visaType: string
  communityId: string
  city: string
  workPermitScope: WorkPermitScope | ''
}

const EMPTY: Draft = {
  nationality: '',
  visaType: '',
  communityId: '',
  city: '',
  workPermitScope: '',
}

const SCOPE = [
  { value: 'ireland', label: 'Irlanda', hint: 'Os passos abrem ie-work-permits.com, outro site.' },
  { value: 'spain', label: 'Espanha', hint: 'O passo fica em confirmar até haver página oficial.' },
  { value: 'both', label: 'Os dois', hint: 'Irlanda e Espanha entram na mesma trilha.' },
] as const

const fieldClass = 'mt-4 w-full rounded-xl border border-stone-300 bg-white px-3 py-3 text-base focus:outline-none focus:ring-2 focus:ring-teal-700'

export default function Start() {
  const navigate = useNavigate()
  const profile = useProfile()
  const [step, setStep] = useState(0)
  const [error, setError] = useState('')
  const [draft, setDraft] = useState<Draft>(() => profile ? { ...profile.answers } : EMPTY)

  const communities = TERRITORIES.filter(territory => territory.kind === 'community')
  const cities = TERRITORIES.filter(territory => territory.kind === 'city')

  function update<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft(current => ({ ...current, [key]: value }))
    setError('')
  }

  function currentFilled() {
    if (step === 0) return draft.nationality.trim().length > 0
    if (step === 1) return draft.visaType.trim().length > 0
    if (step === 2) return draft.communityId.length > 0
    if (step === 3) return draft.city.trim().length > 0
    return draft.workPermitScope !== ''
  }

  function next() {
    if (!currentFilled()) {
      setError('Preencha esta resposta.')
      return
    }
    if (step < 4) {
      setStep(step + 1)
      setError('')
      return
    }
    const answers = toAnswers(draft)
    if (!answers) {
      setError('Preencha as cinco respostas.')
      return
    }
    saveProfile({
      version: 1,
      answers,
      status: freeStatusOnly(profile?.status ?? {}),
      updatedAt: new Date().toISOString(),
    })
    navigate('/checklist')
  }

  return (
    <div className="mx-auto max-w-lg px-4 pt-8 pb-4">
      <p className="text-sm font-medium text-teal-800">Passo {step + 1} de 5</p>
      <div className="mt-3 flex gap-1.5" aria-hidden="true">
        {[0, 1, 2, 3, 4].map(index => (
          <span key={index} className={`h-1 flex-1 rounded-full ${index <= step ? 'bg-teal-800' : 'bg-stone-200'}`} />
        ))}
      </div>

      <div className="mt-6">
        {step === 0 && (
          <>
            <h1 className="text-3xl font-semibold tracking-tight">Qual é a sua nacionalidade?</h1>
            <p className="mt-2 text-sm text-stone-600">Qualquer uma. Sem página oficial, o passo fica em confirmar.</p>
            <input
              autoFocus
              value={draft.nationality}
              onChange={event => update('nationality', event.target.value)}
              autoComplete="off"
              className={fieldClass}
            />
          </>
        )}
        {step === 1 && (
          <>
            <h1 className="text-3xl font-semibold tracking-tight">Qual é o visto ou a autorização?</h1>
            <p className="mt-2 text-sm text-stone-600">Qualquer tipo. O nome, como você o conhece.</p>
            <input
              autoFocus
              value={draft.visaType}
              onChange={event => update('visaType', event.target.value)}
              autoComplete="off"
              className={fieldClass}
            />
          </>
        )}
        {step === 2 && (
          <>
            <h1 className="text-3xl font-semibold tracking-tight">Qual comunidade autônoma?</h1>
            <p className="mt-2 text-sm text-stone-600">Inclui Ceuta e Melilla.</p>
            <select
              autoFocus
              value={draft.communityId}
              onChange={event => update('communityId', event.target.value)}
              className={fieldClass}
            >
              <option value="">Selecione</option>
              <optgroup label="Comunidades autônomas">
                {communities.map(territory => (
                  <option key={territory.id} value={territory.id}>{territory.name}</option>
                ))}
              </optgroup>
              <optgroup label="Cidades autônomas">
                {cities.map(territory => (
                  <option key={territory.id} value={territory.id}>{territory.name}</option>
                ))}
              </optgroup>
            </select>
          </>
        )}
        {step === 3 && (
          <>
            <h1 className="text-3xl font-semibold tracking-tight">Qual cidade?</h1>
            <p className="mt-2 text-sm text-stone-600">Sem a página da câmara, a camada da cidade fica em confirmar.</p>
            <input
              autoFocus
              value={draft.city}
              onChange={event => update('city', event.target.value)}
              autoComplete="off"
              className={fieldClass}
            />
          </>
        )}
        {step === 4 && (
          <>
            <h1 className="text-3xl font-semibold tracking-tight">O visto de trabalho é de onde?</h1>
            <p className="mt-2 text-sm text-stone-600">Irlanda, Espanha, ou os dois.</p>
            <div className="mt-4 space-y-2">
              {SCOPE.map(option => {
                const selected = draft.workPermitScope === option.value
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => update('workPermitScope', option.value)}
                    className={`block w-full rounded-xl border px-4 py-3 text-left ${
                      selected ? 'border-teal-800 bg-teal-50' : 'border-stone-200 bg-white'
                    }`}
                  >
                    <span className="block font-medium">{option.label}</span>
                    <span className="mt-0.5 block text-sm text-stone-600">{option.hint}</span>
                  </button>
                )
              })}
            </div>
          </>
        )}
      </div>

      {error && <p className="mt-3 text-sm text-red-700">{error}</p>}

      <div className="mt-6 flex items-center gap-3">
        {step > 0 && (
          <button
            type="button"
            onClick={() => { setStep(step - 1); setError('') }}
            className="min-h-12 px-3 text-sm font-medium text-stone-600"
          >
            Voltar
          </button>
        )}
        <button
          type="button"
          onClick={next}
          className="min-h-12 flex-1 rounded-xl bg-teal-800 text-sm font-semibold text-white"
        >
          {step === 4 ? 'Ver checklist' : 'Continuar'}
        </button>
      </div>
    </div>
  )
}
