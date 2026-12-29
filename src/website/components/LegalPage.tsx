import type { ReactNode } from 'react';
import { LEGAL, legalIsDraft } from '@/shared/data/legal';
import { useTitle } from '@/shared/hooks';

/** A fact from legal.ts, or a visible gap where it is missing. */
export const Fact = ({ of, missing }: { of: 'operator' | 'governingLaw' | 'host'; missing: string }) => (LEGAL[of] ? <>{LEGAL[of]}</> : <mark>[{missing}]</mark>);
export function Contact() {
  const { contact } = LEGAL;
  if (!contact) return <mark>[a way to contact you]</mark>;
  if (!contact.startsWith('https://')) return <a href={`mailto:${contact}`}>{contact}</a>;
  return <a href={contact} target="_blank" rel="noopener">{contact.slice(8)}<span className="sr-only"> (opens in a new tab)</span></a>;
}

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  useTitle(title);
  return (
    <div className="page page--narrow">
      <header className="page__head"><h1>{title}</h1></header>
      {legalIsDraft && <p className="notice notice--bad">Draft. The highlighted details still need to be filled in.</p>}
      <article className="legal"><p>Last updated {LEGAL.updated}</p>{children}</article>
    </div>
  );
}
