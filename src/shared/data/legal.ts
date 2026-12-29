/**
 * Facts only the site's owner knows. The legal pages are marked as drafts, and
 * the production build warns, until every one of these is filled in.
 */
export const LEGAL = {
  /** Who runs the site: your full name or registered company name. */
  operator: '',
  /** Where privacy, copyright and accessibility requests go: a web page people can write to you on (https://…), or an email address. */
  contact: '',
  /** Whose law applies, such as "the State of California, USA". In the USA, naming a state is clearer, because contract law is mostly state law. */
  governingLaw: 'the United States',
  /** The company that serves the site's files, such as "Netlify, Inc." */
  host: '',
  /** When these pages last changed. */
  updated: 'December 29, 2026',
  /** First year of publication, for the copyright notice. */
  since: 2026,
};
export const legalIsDraft = Object.values(LEGAL).some((v) => v === '');
