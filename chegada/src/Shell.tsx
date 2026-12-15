import { useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'

const NAV = [
  { to: '/comecar', label: 'Começar' },
  { to: '/checklist', label: 'Checklist' },
  { to: '/sobre', label: 'Sobre' },
]

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function Shell() {
  useEffect(() => {
    document.title = 'Chegada — portal de chegada à Espanha'
  }, [])

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <ScrollToTop />
      <header className="sticky top-0 z-10 border-b border-stone-200 bg-stone-50/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-lg items-center justify-between px-4">
          <Link to="/" className="text-base font-semibold tracking-tight text-stone-900 no-underline">
            Chegada
          </Link>
          <nav className="flex items-center gap-3 text-sm">
            {NAV.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `no-underline ${isActive ? 'font-semibold text-teal-800' : 'text-stone-600'}`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
      <footer className="mx-auto max-w-lg px-4 py-10 text-sm leading-relaxed text-stone-600">
        <p>
          <strong className="font-semibold text-stone-800">Isto não é aconselhamento jurídico.</strong>{' '}
          Não substitui advogado, consulado, polícia, câmara, Segurança Social, nem o Department of Enterprise, Tourism and Employment da Irlanda.
          Onde falta a página oficial, o passo fica em confirmar. Você marca o que fez. Este portal não verifica o ato.
        </p>
        <p className="mt-3">
          O visto de trabalho da Irlanda abre outro site, ie-work-permits.com. Este portal não compartilha conta com ele.
        </p>
      </footer>
    </div>
  )
}
