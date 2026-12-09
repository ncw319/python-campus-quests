// Set this to the school-only, production Apps Script /exec URL after verification.
// Never add spreadsheet IDs, account lists or credentials to the public site.
export const CAMPUS_EXEC_URL = 'https://script.google.com/a/macros/wcbss.edu.hk/s/AKfycbyCUb-p_nXF404jRe0uysdPJ4E4voEX84Tjy2iyIRG6Y2cwP6n-_AmSNa_aNHQoWVxR/exec';
export const PUBLIC_HOME = 'https://ncw319.github.io/python-campus-quests/';

export function assetUrl(name, school = globalThis.document?.documentElement.dataset.campusMode === 'school') {
  return `${school ? PUBLIC_HOME : './'}assets/${name}`;
}

export function schoolLoginUrl(value = CAMPUS_EXEC_URL) {
  if (!value) return '';
  try {
    const url = new URL(value);
    const productionPath = /^\/(?:macros\/s|a\/macros\/[a-z0-9.-]+\/s)\/[\w-]+\/exec$/i;
    if (url.origin === 'https://script.google.com' && !url.username && !url.password &&
        !url.search && !url.hash && productionPath.test(url.pathname)) return url.href;
  } catch { /* No deployed link. */ }
  return '';
}
