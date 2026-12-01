import { track } from '@vercel/analytics';

/** Custom event for Vercel Analytics. No-ops quietly if analytics is unavailable. */
export function trackEvent(name: string, properties: Record<string, string>) {
  try {
    track(name, properties);
  } catch {
    /* analytics must never block a click or a form */
  }
}
