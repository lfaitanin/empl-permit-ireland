import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  // Vercel blocks saving env vars with recognized "public" prefixes (VITE_, NEXT_PUBLIC_, etc.)
  // unless explicitly marked as safe. To avoid that friction, the AdSense client ID can be set
  // on Vercel as plain `ADSENSE_CLIENT_ID` (no prefix) and gets mapped here at build time.
  const adsenseClientId = env.ADSENSE_CLIENT_ID || process.env.ADSENSE_CLIENT_ID || env.VITE_ADSENSE_CLIENT_ID || '';
  // Same reason: the radar waitlist form endpoint is set on Vercel as plain WAITLIST_ENDPOINT.
  // Not a secret — it's visible in the page either way. Env var overrides the default.
  const waitlistEndpoint = env.WAITLIST_ENDPOINT || process.env.WAITLIST_ENDPOINT || env.VITE_WAITLIST_ENDPOINT || 'https://formspree.io/f/xrperoej';
  // Leads reuse the waitlist inbox unless LEAD_ENDPOINT points at its own form.
  const leadEndpoint = env.LEAD_ENDPOINT || process.env.LEAD_ENDPOINT || env.VITE_LEAD_ENDPOINT || waitlistEndpoint;
  const affiliateUrl = (plain: string) => env[plain] || process.env[plain] || env[`VITE_${plain}`] || '';

  return {
    plugins: [react(), tailwindcss()],
    define: {
      'import.meta.env.VITE_ADSENSE_CLIENT_ID': JSON.stringify(adsenseClientId),
      'import.meta.env.VITE_WAITLIST_ENDPOINT': JSON.stringify(waitlistEndpoint),
      'import.meta.env.VITE_LEAD_ENDPOINT': JSON.stringify(leadEndpoint),
      'import.meta.env.VITE_AIRALO_URL': JSON.stringify(affiliateUrl('AIRALO_URL')),
      'import.meta.env.VITE_HOLAFLY_URL': JSON.stringify(affiliateUrl('HOLAFLY_URL')),
      'import.meta.env.VITE_HOUSING_ANYWHERE_URL': JSON.stringify(affiliateUrl('HOUSING_ANYWHERE_URL')),
      'import.meta.env.VITE_SPOTAHOME_URL': JSON.stringify(affiliateUrl('SPOTAHOME_URL')),
      'import.meta.env.VITE_COURSERA_URL': JSON.stringify(affiliateUrl('COURSERA_URL')),
      'import.meta.env.VITE_UDEMY_URL': JSON.stringify(affiliateUrl('UDEMY_URL')),
    },
  };
})
