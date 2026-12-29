import { create } from 'zustand';
import { allowedScripts, mustAsk, OPTIONAL_SCRIPTS, readConsent, type Consent } from './consent';

const KEY = 'corner-consent';
const stored = () => { try { return readConsent(localStorage.getItem(KEY)); } catch { return null; } };
const save = (c: Consent) => { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch { /* Asked again next visit. */ } };

/** Browsers can send a standing "don't track or sell" signal. It counts as a no until the visitor says otherwise. */
const optedOut = () => (navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl === true;

const loaded = new Set<string>();
function load(consent: Consent | null) {
  for (const s of allowedScripts(OPTIONAL_SCRIPTS, consent)) {
    if (loaded.has(s.id)) continue;
    loaded.add(s.id);
    document.head.append(Object.assign(document.createElement('script'), { src: s.src, async: true }));
  }
}

interface ConsentState { consent: Consent | null; asking: boolean; /** A script already running can only be removed by a reload. */ needsReload: boolean; choose: (allowed: string[]) => void }
export const useConsent = create<ConsentState>()((set) => {
  const consent = stored();
  load(consent);
  return {
    consent, needsReload: false,
    asking: mustAsk(OPTIONAL_SCRIPTS, consent) && !optedOut(),
    choose: (allowed) => {
      const next = { allowed, asked: OPTIONAL_SCRIPTS.map((s) => s.id), at: new Date().toISOString() };
      save(next); load(next);
      set({ consent: next, asking: false, needsReload: [...loaded].some((id) => !allowed.includes(id)) });
    },
  };
});
