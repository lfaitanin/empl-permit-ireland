import { useParams, Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line, Legend, Cell } from 'recharts';
import { ArrowLeft, ExternalLink, Search as SearchIcon, Briefcase, Star } from 'lucide-react';
import { getCompanyBySlug, ALL_YEARS, companies2025 } from '../lib/data-loader';
import { googleJobsUrl, linkedInUrl, indeedUrl, careersPageUrl, irishJobsUrl } from '../lib/url-builders';
import { MONTHS, formatNumber, fillTemplate, localMonthName, monthRangeLabel, signedPct } from '../lib/utils';
import type { Company } from '../types';

const ranked2025 = [...companies2025].sort((a, b) => b.total - a.total);

/** Plain-language facts about a company, so the page has readable text and not only charts. */
function summarySentences(t: Record<string, string>, lang: string, name: string, byYear: Record<number, Company | undefined>, activeYears: number[], totalAll: number): string[] {
  const out = [fillTemplate(t.summaryTotal, {
    name, total: formatNumber(totalAll), first: activeYears[0], last: activeYears[activeYears.length - 1],
  })];

  const c2024 = byYear[2024];
  const c2025 = byYear[2025];
  const c2026 = byYear[2026];

  if (c2025) {
    const rank = ranked2025.findIndex(c => c.slug === c2025.slug) + 1;
    if (rank > 0) out.push(fillTemplate(t.summaryRank, { rank: formatNumber(rank), count: formatNumber(ranked2025.length) }));
    if (c2024 && c2024.total > 0) {
      out.push(fillTemplate(t.summaryChange, { change: signedPct(Math.round(((c2025.total - c2024.total) / c2024.total) * 100)) }));
    }
    const peak = Math.max(...c2025.monthly);
    if (peak > 0) out.push(fillTemplate(t.summaryPeak, { month: localMonthName(c2025.monthly.indexOf(peak), lang), peak: formatNumber(peak) }));
  }

  if (c2026) {
    out.push(fillTemplate(t.summaryYtd, { range: monthRangeLabel(c2026.monthly.length), ytd: formatNumber(c2026.total) }));
  }
  return out;
}
import { useLang } from '../i18n/LangContext';
import { useSEO } from '../hooks/useSEO';
import AffiliateResources from '../components/AffiliateResources';
import ConsultantLead from '../components/ConsultantLead';

const YEAR_COLORS: Record<number, string> = { 2022: '#94a3b8', 2023: '#f59e0b', 2024: '#8b5cf6', 2025: '#2563eb', 2026: '#10b981' };

export default function CompanyDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { t, lang } = useLang();
  const byYear = getCompanyBySlug(slug || '');

  const activeYears = ALL_YEARS.filter(y => byYear[y]);
  if (activeYears.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">{t.companyDetail.notFound}</h1>
        <Link to="/companies" className="text-blue-600 hover:text-blue-800">{t.companyDetail.backToCompanies}</Link>
      </div>
    );
  }

  const name = byYear[activeYears[0]]!.name;
  const totalAll = activeYears.reduce((sum, y) => sum + (byYear[y]?.total || 0), 0);

  // eslint-disable-next-line react-hooks/rules-of-hooks
  useSEO({
    title: `${name} — Work Permit History Ireland`,
    description: `${name} has sponsored ${totalAll.toLocaleString('en-IE')} employment permits in Ireland (${activeYears.join(', ')}). View monthly breakdown, year-over-year trend and find current job openings.`,
    path: `/companies/${slug}`,
  });

  // Monthly chart for 2025/2026 if available
  const company2025 = byYear[2025];
  const company2026 = byYear[2026];
  const monthlyData = MONTHS.map((m, i) => ({
    month: m,
    '2025': company2025?.monthly[i] || 0,
    '2026': company2026?.monthly[i] ?? null,
  }));

  // Multi-year trend chart
  const yearTrendData = ALL_YEARS.map(y => ({
    year: String(y),
    permits: byYear[y]?.total || 0,
  }));

  const jobLinks = [
    { label: 'Google Jobs', url: googleJobsUrl(name), color: 'bg-red-50 text-red-700 border-red-200' },
    { label: 'LinkedIn Jobs', url: linkedInUrl(name), color: 'bg-blue-50 text-blue-700 border-blue-200' },
    { label: 'Indeed Ireland', url: indeedUrl(name), color: 'bg-purple-50 text-purple-700 border-purple-200' },
    { label: 'IrishJobs.ie', url: irishJobsUrl(name), color: 'bg-green-50 text-green-700 border-green-200' },
    { label: 'Careers Page', url: careersPageUrl(name), color: 'bg-amber-50 text-amber-700 border-amber-200' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-8">
      <Link to="/companies" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 no-underline mb-4">
        <ArrowLeft className="w-4 h-4" /> {t.companyDetail.backToCompanies}
      </Link>

      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">{name}</h1>
        <div className="flex flex-wrap gap-2 mt-3">
          {activeYears.map(y => (
            <span key={y} className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium" style={{ backgroundColor: YEAR_COLORS[y] + '20', color: YEAR_COLORS[y] }}>
              <Briefcase className="w-3.5 h-3.5" /> {formatNumber(byYear[y]!.total)} {t.companyDetail.permitsIn} {y}
            </span>
          ))}
          {activeYears.length >= 3 && (
            <span className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium">
              <Star className="w-3.5 h-3.5 text-amber-500" /> {activeYears.length} {t.companyDetail.yearsSponsoring}
            </span>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 sm:p-5 mb-6">
        <h2 className="text-base sm:text-lg font-semibold text-gray-900 mb-2">{t.companyDetail.summaryTitle}</h2>
        <p className="text-sm text-gray-700 leading-relaxed">
          {summarySentences(t.companyDetail, lang, name, byYear, activeYears, totalAll).join(' ')}
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-4 sm:gap-8 mb-6">
        {/* Multi-year trend */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 sm:p-5">
          <h2 className="text-base sm:text-lg font-semibold text-gray-900 mb-3">{t.companyDetail.multiYearTrend}</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={yearTrendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="year" fontSize={11} />
              <YAxis fontSize={11} allowDecimals={false} width={32} />
              <Tooltip />
              <Bar dataKey="permits" radius={[4,4,0,0]}>
                {yearTrendData.map((entry) => (
                  <Cell key={entry.year} fill={YEAR_COLORS[Number(entry.year)] || '#2563eb'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Monthly 2025/2026 */}
        {(company2025 || company2026) && (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 sm:p-5">
            <h2 className="text-base sm:text-lg font-semibold text-gray-900 mb-3">{t.companyDetail.monthlyPermits}</h2>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={monthlyData} margin={{ left: 0, right: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" fontSize={10} interval={1} />
                <YAxis fontSize={10} allowDecimals={false} width={28} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                {company2025 && <Bar dataKey="2025" fill="#2563eb" radius={[4,4,0,0]} />}
                {company2026 && <Bar dataKey="2026" fill="#10b981" radius={[4,4,0,0]} />}
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Job Links */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 sm:p-5">
        <div className="flex items-center gap-2 mb-2">
          <SearchIcon className="w-5 h-5 text-gray-600" />
          <h2 className="text-base sm:text-lg font-semibold text-gray-900">{t.companyDetail.findJobs} {name}</h2>
        </div>
        <p className="text-sm text-gray-500 mb-4">{t.companyDetail.clickToSearch}</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
          {jobLinks.map(link => (
            <a key={link.label} href={link.url} target="_blank" rel="noopener noreferrer"
              className={`flex items-center gap-2 px-4 py-3 rounded-lg border font-medium text-sm no-underline transition-all hover:shadow-md ${link.color}`}>
              <ExternalLink className="w-4 h-4" />
              {link.label}
            </a>
          ))}
        </div>
      </div>

      <AffiliateResources source="company" categories={['banking', 'esim', 'housing', 'courses']} className="mt-6" />
      <ConsultantLead source="company" context={name} className="mt-6" />
    </div>
  );
}
