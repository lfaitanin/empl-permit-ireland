// English landing pages for searches like "nurse work permit Ireland".
// DETE does not publish permits by occupation. Company lists are employers
// whose names match that industry and who received permits. They are not a
// confirmed record of who hired this exact job.

export type PermitRoute = 'critical_skills' | 'general' | 'ineligible';

export interface OccupationGuide {
  slug: string;
  title: string;
  permit: PermitRoute;
  socCode: string;
  /** Sector name as published in the DETE sector files. */
  sectorName: string;
  salary: string;
  summary: string;
  quotaNote?: string;
  nameKw: string[];
  slugParts: string[];
  /** When true, do not present matched companies as sponsors of this job. */
  hideEmployers?: boolean;
}

export const OCCUPATIONS: OccupationGuide[] = [
  {
    slug: 'registered-nurse',
    title: 'Registered nurse',
    permit: 'critical_skills',
    socCode: '2231',
    sectorName: 'Q - Health & Social Work Activities',
    salary: '€40,904 Critical Skills minimum with a degree, as shown on the eligibility page.',
    summary: 'Registered nursing (general, psychiatric or intellectual disability) is on the Critical Skills Occupation List. A permit is tied to one employer and this salary floor.',
    nameKw: ['hospital', 'nursing', 'hospice', 'maternity', 'healthcare'],
    slugParts: ['university-hospital', 'hse-', 'bon-secours', 'beacon-hospital', 'mowlam', 'resilience-healthcare'],
  },
  {
    slug: 'physiotherapist',
    title: 'Physiotherapist',
    permit: 'critical_skills',
    socCode: '2221',
    sectorName: 'Q - Health & Social Work Activities',
    salary: '€40,904 Critical Skills minimum with a degree, as shown on the eligibility page.',
    summary: 'Physiotherapist is on the Critical Skills Occupation List. Hospitals and rehabilitation employers account for most health-sector permits.',
    nameKw: ['physio', 'rehabilitation'],
    slugParts: ['physio'],
  },
  {
    slug: 'medical-doctor',
    title: 'Medical doctor',
    permit: 'critical_skills',
    socCode: '2211',
    sectorName: 'Q - Health & Social Work Activities',
    salary: '€40,904 Critical Skills minimum with a degree, as shown on the eligibility page. Specialist roles are listed separately.',
    summary: 'Medical practitioner and specialist doctor are on the Critical Skills Occupation List. Hospital groups are the employers with the largest health-sector permit history.',
    nameKw: ['hospital', 'clinic', 'medical'],
    slugParts: ['university-hospital', 'beacon-hospital', 'bon-secours', 'mater-', 'beaumont'],
  },
  {
    slug: 'pharmacist',
    title: 'Pharmacist',
    permit: 'critical_skills',
    socCode: '2213',
    sectorName: 'Q - Health & Social Work Activities',
    salary: '€40,904 Critical Skills minimum with a degree, as shown on the eligibility page.',
    summary: 'Pharmacist is on the Critical Skills Occupation List. The employers below are pharmacies. Pharmaceutical manufacturers are a different industry and are left out.',
    nameKw: ['pharmacy', 'chemist'],
    slugParts: ['boots', 'lloyds-pharmacy', 'mccabes'],
  },
  {
    slug: 'software-developer',
    title: 'Software developer',
    permit: 'critical_skills',
    socCode: '2136',
    sectorName: 'J - Information & Communication Activities',
    salary: '€40,904 Critical Skills minimum with a degree, as shown on the eligibility page.',
    summary: 'Programmer and software developer are on the Critical Skills Occupation List, along with related roles such as data scientist and web developer. Tech employers dominate information-sector permits.',
    nameKw: ['software', 'technology', 'technologies', 'digital'],
    slugParts: ['google', 'amazon', 'microsoft', 'meta-platforms', 'accenture', 'tata-consultancy', 'ibm-', 'oracle-', 'salesforce'],
  },
  {
    slug: 'accountant',
    title: 'Accountant',
    permit: 'critical_skills',
    socCode: '2421',
    sectorName: 'K - Financial & Insurance Activities',
    salary: '€40,904 Critical Skills minimum with a degree, as shown on the eligibility page.',
    summary: 'Chartered and certified accountant is on the Critical Skills Occupation List. Accounting and audit firms are the clearest name matches in the permit data.',
    nameKw: ['accountant', 'accountancy', 'audit'],
    slugParts: ['ernst-young', 'deloitte', 'kpmg', 'pwc', 'pricewaterhouse', 'mazars', 'grant-thornton', 'bdo-'],
  },
  {
    slug: 'chef',
    title: 'Chef',
    permit: 'general',
    socCode: '',
    sectorName: 'I - Accommodation & Food Services Activities',
    salary: '€36,605 General Employment Permit minimum, as shown on the eligibility page.',
    summary: 'Chef is not on the Critical Skills list. Commis and head chef roles are handled as General Employment Permits when the job is eligible. Catering and restaurant managers have a separate quota.',
    quotaNote: 'The quota for catering, bar, hotel and restaurant managers was full on 28 April 2026 and renewed on 29 May 2026. Check DETE before applying.',
    nameKw: ['hotel', 'restaurant', 'catering', 'hospitality'],
    slugParts: ['dalata', 'premo-group', 'mcdonald'],
  },
  {
    slug: 'meat-processing-operative',
    title: 'Meat processing operative',
    permit: 'general',
    socCode: '',
    sectorName: 'C - Manufacture of Food, Drink & Tobacco',
    salary: '€32,691 for this role, as noted on the eligibility page. That is below the standard General Permit minimum.',
    summary: 'Meat processing operatives can be hired on a General Employment Permit inside a quota. The quota is not the same thing as an open list.',
    quotaNote: 'Quota of 1,000 opened on 10 June 2026. By 26 August 2026 it was almost filled, and this site advises against new applications until DETE reopens it.',
    nameKw: ['meats', 'meat processing', 'meat processors'],
    slugParts: ['dawn-meats', 'kepak', 'liffey-meats', 'moyvalley-meats'],
  },
  {
    slug: 'electrician',
    title: 'Electrician',
    permit: 'general',
    socCode: '',
    sectorName: 'F - Construction',
    salary: '€36,605 General Employment Permit minimum, as shown on the eligibility page.',
    summary: 'Electrician is not on the Critical Skills list. A qualified electrician can be sponsored on a General Employment Permit. The ineligible list covers craft workers who do not meet the trade qualification, so the qualification is the deciding point.',
    nameKw: ['electric', 'electrical'],
    slugParts: ['esb-', 'suir-engineering'],
  },
  {
    slug: 'housekeeper',
    title: 'Housekeeper',
    permit: 'ineligible',
    socCode: '9233',
    sectorName: 'I - Accommodation & Food Services Activities',
    salary: 'No employment-permit salary floor applies, because this category is ineligible.',
    summary: 'Hotel room attendant and housekeeper are on the ineligible categories of employment. An employer cannot sponsor an employment permit for this job. Hotels still receive permits for other roles, such as managers and chefs.',
    hideEmployers: true,
    nameKw: [],
    slugParts: [],
  },
];

export function getOccupation(slug: string): OccupationGuide | undefined {
  return OCCUPATIONS.find(o => o.slug === slug);
}
