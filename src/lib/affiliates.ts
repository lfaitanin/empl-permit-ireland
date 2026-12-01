// Affiliate / referral links shown in the "Moving to Ireland" resources block.
// Paste a referral or affiliate URL into `url`. Entries with an empty url are
// hidden, and the whole block stays hidden until at least one is set.
// eSIM and housing URLs come from env (see .env.example) so a program id can
// be added without a code change. Wise and Revolut are already set.

export type AffiliateCategory = 'banking' | 'esim' | 'housing' | 'courses';

export interface AffiliateLink {
  id: string;
  name: string;
  category: AffiliateCategory;
  url: string;
}

function fromEnv(value: string | undefined): string {
  return value?.trim() ?? '';
}

export const AFFILIATE_LINKS: AffiliateLink[] = [
  { id: 'wise', name: 'Wise', category: 'banking', url: 'https://wise.com/invite/ilpc/luizo478' },
  { id: 'revolut', name: 'Revolut', category: 'banking', url: 'https://revolut.com/referral/?referral-code=faitanin!SEP2-26-AR-L3&geo-redirect' },
  { id: 'airalo', name: 'Airalo', category: 'esim', url: fromEnv(import.meta.env.VITE_AIRALO_URL) },
  { id: 'holafly', name: 'Holafly', category: 'esim', url: fromEnv(import.meta.env.VITE_HOLAFLY_URL) },
  { id: 'housing-anywhere', name: 'Housing Anywhere', category: 'housing', url: fromEnv(import.meta.env.VITE_HOUSING_ANYWHERE_URL) },
  { id: 'spotahome', name: 'Spotahome', category: 'housing', url: fromEnv(import.meta.env.VITE_SPOTAHOME_URL) },
  { id: 'coursera', name: 'Coursera', category: 'courses', url: fromEnv(import.meta.env.VITE_COURSERA_URL) },
  { id: 'udemy', name: 'Udemy', category: 'courses', url: fromEnv(import.meta.env.VITE_UDEMY_URL) },
];
