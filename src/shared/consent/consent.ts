/**
 * Consent for optional third-party scripts, such as analytics.
 *
 * Add a script here and nowhere else. It isn't downloaded, and can't set a
 * cookie, until the visitor agrees to it. While the list is empty the site has
 * nothing to ask about, so no banner appears.
 */
export interface OptionalScript { id: string; name: string; provider: string; purpose: string; src: string }
export const OPTIONAL_SCRIPTS: OptionalScript[] = [
  // { id: 'analytics', name: 'Visitor statistics', provider: 'Example Inc.', purpose: 'Counts visits so we know which pages are used.', src: 'https://example.com/script.js' },
];

export interface Consent { allowed: string[]; asked: string[]; at: string }
/** Asks again after a year. */
const LASTS = 365 * 24 * 60 * 60 * 1000;

export function readConsent(raw: string | null, now = Date.now()): Consent | null {
  try {
    const c = JSON.parse(raw ?? 'null') as Consent | null;
    const strings = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string');
    return c && strings(c.allowed) && strings(c.asked) && now - Date.parse(c.at) < LASTS ? c : null;
  } catch { return null; }
}

/** A script added since the last answer has never been asked about, so ask again. */
export const mustAsk = (scripts: OptionalScript[], consent: Consent | null) => scripts.some((s) => !consent?.asked.includes(s.id));
/** Only a recorded yes counts. No answer means no. */
export const allowedScripts = (scripts: OptionalScript[], consent: Consent | null) => scripts.filter((s) => consent?.allowed.includes(s.id));
