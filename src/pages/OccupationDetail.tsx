import { Link, useParams } from 'react-router-dom';
import { useSEO } from '../hooks/useSEO';
import { getOccupation, OCCUPATIONS, type PermitRoute } from '../data/occupations';
import { employersFor, sectorTotals } from '../lib/occupation-employers';
import { formatNumber } from '../lib/utils';

const PERMIT_LABEL: Record<PermitRoute, string> = {
  critical_skills: 'Critical Skills Employment Permit',
  general: 'General Employment Permit',
  ineligible: 'Ineligible for an employment permit',
};

const PERMIT_STYLE: Record<PermitRoute, string> = {
  critical_skills: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  general: 'bg-blue-50 text-blue-800 border-blue-200',
  ineligible: 'bg-red-50 text-red-800 border-red-200',
};

export default function OccupationDetail() {
  const { slug } = useParams<{ slug: string }>();
  const occupation = getOccupation(slug || '');

  useSEO({
    title: occupation
      ? `${occupation.title} work permit in Ireland`
      : 'Occupation not found',
    description: occupation
      ? `${occupation.summary} Salary: ${occupation.salary}`
      : 'This occupation guide does not exist.',
    path: occupation ? `/occupations/${occupation.slug}` : '/occupations',
  });

  if (!occupation) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Occupation not found</h1>
        <Link to="/occupations" className="text-blue-600 hover:text-blue-800">All occupations</Link>
      </div>
    );
  }

  const employers = employersFor(occupation);
  const totals = sectorTotals(occupation.sectorName);
  const others = OCCUPATIONS.filter(o => o.slug !== occupation.slug).slice(0, 4);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4 sm:py-8">
      <Link to="/occupations" className="text-sm text-gray-500 hover:text-gray-700 no-underline">All occupations</Link>
      <h1 className="text-3xl font-bold text-gray-900 mt-2 mb-3">{occupation.title} work permit in Ireland</h1>
      <p className={`inline-block text-sm font-medium px-3 py-1 rounded-full border ${PERMIT_STYLE[occupation.permit]}`}>
        {PERMIT_LABEL[occupation.permit]}
        {occupation.socCode ? ` · SOC ${occupation.socCode}` : ''}
      </p>
      <p className="text-gray-700 leading-relaxed mt-4">{occupation.summary}</p>
      <p className="text-gray-700 leading-relaxed mt-2">{occupation.salary}</p>
      {occupation.quotaNote && (
        <p className="text-sm text-amber-900 bg-amber-50 border border-amber-200 rounded-lg p-3 mt-4">{occupation.quotaNote}</p>
      )}

      <div className="flex flex-wrap gap-3 mt-4 text-sm">
        <Link to="/eligibility" className="text-blue-600 hover:text-blue-800">Check eligibility</Link>
        <Link to="/apply" className="text-blue-600 hover:text-blue-800">How to apply</Link>
        <a href="https://enterprise.gov.ie/en/what-we-do/workplace-and-skills/employment-permits/employment-permit-eligibility/"
          target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800">
          DETE eligibility rules
        </a>
      </div>

      {totals.length > 0 && (
        <section className="mt-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Permits in this industry</h2>
          <p className="text-sm text-gray-500 mb-3">
            {occupation.sectorName}. This is the whole sector, not this job alone.
          </p>
          <div className="flex flex-wrap gap-2">
            {totals.map(row => (
              <span key={row.year} className="px-3 py-1 rounded-full bg-gray-100 text-sm text-gray-800">
                {row.year}: {formatNumber(row.total)}
              </span>
            ))}
          </div>
        </section>
      )}

      {!occupation.hideEmployers && (
        <section className="mt-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Employers in this industry with permit history</h2>
          <p className="text-sm text-gray-500 mb-3">
            Matched by company name. DETE does not record the occupation on each permit, so this is not proof the company hired a {occupation.title.toLowerCase()}.
          </p>
          {employers.length === 0 ? (
            <p className="text-sm text-gray-500">No company name in the published files matched this job closely enough to list.</p>
          ) : (
            <ul className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
              {employers.map(c => (
                <li key={c.slug} className="flex items-center justify-between gap-3 px-4 py-3">
                  <Link to={`/companies/${c.slug}`} className="text-sm font-medium text-gray-900 hover:text-blue-700">
                    {c.name}
                  </Link>
                  <span className="text-xs text-gray-500 shrink-0">
                    {formatNumber(c.total2025)} in 2025 · {formatNumber(c.total2026)} in 2026
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <section className="mt-8">
        <h2 className="text-sm font-semibold text-gray-700 mb-2">Other occupations</h2>
        <div className="flex flex-wrap gap-2">
          {others.map(o => (
            <Link key={o.slug} to={`/occupations/${o.slug}`}
              className="text-sm px-3 py-1 rounded-full border border-gray-200 text-gray-700 hover:border-blue-300 no-underline">
              {o.title}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
