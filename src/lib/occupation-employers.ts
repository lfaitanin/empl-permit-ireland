import { getAllCompanies, sectorsByYear, ALL_YEARS } from './data-loader';
import type { OccupationGuide } from '../data/occupations';

export interface OccupationEmployer {
  name: string;
  slug: string;
  total2025: number;
  total2026: number;
}

export function employersFor(occupation: OccupationGuide, limit = 12): OccupationEmployer[] {
  if (occupation.hideEmployers) return [];
  const matched = getAllCompanies().filter(c => {
    const name = c.name.toLowerCase();
    const slug = c.slug.toLowerCase();
    const byName = occupation.nameKw.some(kw => name.includes(kw));
    const bySlug = occupation.slugParts.some(part => slug.includes(part));
    return (byName || bySlug) && (c.total2025 > 0 || c.total2026 > 0);
  });
  return matched
    .sort((a, b) => (b.total2025 + b.total2026) - (a.total2025 + a.total2026))
    .slice(0, limit)
    .map(c => ({ name: c.name, slug: c.slug, total2025: c.total2025, total2026: c.total2026 }));
}

export function sectorTotals(sectorName: string): { year: number; total: number }[] {
  return ALL_YEARS.map(year => ({
    year,
    total: sectorsByYear[year]?.find(s => s.name === sectorName)?.total ?? 0,
  })).filter(row => row.total > 0);
}
