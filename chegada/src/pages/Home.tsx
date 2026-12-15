import { Link } from 'react-router-dom'
import { communityById } from '../model'
import { useProfile } from '../useProfile'

const TRACKS = [
  ['Visto de trabalho', 'A Irlanda abre outro site. A Espanha fica em confirmar até haver página oficial.'],
  ['NIE/TIE', 'Fica em confirmar até a página de extranjería ou da polícia estar citada.'],
  ['Empadronamiento', 'Ato da câmara. Sem a página do município, fica em confirmar.'],
  ['Banco', 'A regra é a que o próprio banco publicar.'],
  ['Seguridad social', 'Fica em confirmar até a página da Tesorería estar citada.'],
] as const

export default function Home() {
  const profile = useProfile()
  const territory = profile ? communityById(profile.answers.communityId) : undefined

  return (
    <div className="mx-auto max-w-lg px-4 pt-8 pb-4">
      <p className="text-sm font-medium text-teal-800">Portal para imigrantes</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight text-stone-950">Chegada à Espanha</h1>
      <p className="mt-4 text-lg leading-relaxed text-stone-600">
        Qualquer nacionalidade. Cinco perguntas montam a checklist de chegada, em três camadas: o país, a comunidade autônoma e a cidade.
      </p>

      {profile ? (
        <div className="mt-6 rounded-2xl border border-stone-200 bg-white p-5">
          <p className="text-sm text-stone-500">Checklist neste navegador</p>
          <p className="mt-1 font-medium text-stone-900">
            {profile.answers.nationality} · {territory?.name} · {profile.answers.city}
          </p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <Link to="/checklist" className="inline-flex min-h-12 items-center justify-center rounded-xl bg-teal-800 px-4 text-sm font-semibold text-white no-underline">
              Continuar checklist
            </Link>
            <Link to="/comecar" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-stone-300 px-4 text-sm font-medium text-stone-800 no-underline">
              Alterar respostas
            </Link>
          </div>
        </div>
      ) : (
        <Link to="/comecar" className="mt-6 inline-flex min-h-12 items-center justify-center rounded-xl bg-teal-800 px-5 text-sm font-semibold text-white no-underline">
          Montar minha checklist
        </Link>
      )}

      <h2 className="mt-10 text-sm font-semibold uppercase tracking-wide text-stone-500">Cinco trilhas</h2>
      <ol className="mt-3 divide-y divide-stone-200 overflow-hidden rounded-2xl border border-stone-200 bg-white">
        {TRACKS.map(([title, line], index) => (
          <li key={title} className="flex gap-3 px-4 py-3">
            <span className="mt-0.5 text-sm font-semibold text-teal-800">{index + 1}</span>
            <span>
              <span className="block font-medium text-stone-900">{title}</span>
              <span className="mt-0.5 block text-sm leading-relaxed text-stone-600">{line}</span>
            </span>
          </li>
        ))}
      </ol>

      <p className="mt-6 text-sm leading-relaxed text-stone-600">
        A camada nacional e os links da Irlanda são grátis. A comunidade, a cidade e os lembretes são pagos.
        A compra ainda não está ligada. O preço em euros fica por fixar.
      </p>
    </div>
  )
}
