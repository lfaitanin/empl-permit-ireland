import { Link } from 'react-router-dom';
import { useSEO } from '../hooks/useSEO';
import { OCCUPATIONS, type PermitRoute } from '../data/occupations';

const PERMIT_LABEL: Record<PermitRoute, string> = {
  critical_skills: 'Critical Skills',
  general: 'General Employment Permit',
  ineligible: 'Not eligible',
};

const PERMIT_STYLE: Record<PermitRoute, string> = {
  critical_skills: 'bg-emerald-50 text-emerald-700',
  general: 'bg-blue-50 text-blue-700',
  ineligible: 'bg-red-50 text-red-700',
};

export default function Occupations() {
  useSEO({
    title: 'Work Permit by Occupation in Ireland | Nurse, Chef, Developer',
    description: 'Employment permit route for ten common jobs in Ireland: Critical Skills, General Permit or not eligible, plus employers in that industry with a permit history.',
    path: '/occupations',
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 sm:py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Work permits by occupation</h1>
      <p className="text-gray-500 mb-6 max-w-3xl">
        The official statistics do not say which job a permit was for. These guides say which permit route applies to the job, then list employers in that industry who have sponsored permits.
      </p>
      <div className="grid sm:grid-cols-2 gap-3">
        {OCCUPATIONS.map(o => (
          <Link key={o.slug} to={`/occupations/${o.slug}`}
            className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 no-underline hover:border-blue-300">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-semibold text-gray-900">{o.title}</h2>
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full shrink-0 ${PERMIT_STYLE[o.permit]}`}>
                {PERMIT_LABEL[o.permit]}
              </span>
            </div>
            <p className="text-sm text-gray-500 mt-2">{o.summary}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
