const paths = {
  terminal: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m7 10 2 2-2 2m5 0h4"/>',
  shop: '<path d="M4 10v10h16V10M3 10l2-6h14l2 6a3 3 0 0 1-4.5 1.5A3 3 0 0 1 12 11a3 3 0 0 1-4.5.5A3 3 0 0 1 3 10Zm7 10v-5h4v5"/>',
  shelf: '<path d="M3 4h18v16H3zM3 12h18m-14 0V7m3 5V7m3 5V6m3 6 2-5M7 20v-4m3 4v-4m4 4v-5m3 5v-4"/>',
  award: '<circle cx="12" cy="8" r="5"/><path d="m8 12-2 9 6-3 6 3-2-9m-6-4 1.3 1.3L14 7"/>',
  box: '<path d="M4 7l8-4 8 4v10l-8 4-8-4V7Zm0 0 8 4 8-4m-8 4v10M8 5l8 4v4"/>',
  cycle: '<path d="M3 11a9 9 0 0 1 16-5l2 3m0-5v5h-5m5 4a9 9 0 0 1-16 5l-2-3m0 5v-5h5"/>',
  chart: '<path d="M4 4v16h17M8 16v-4m4 4V8m4 8v-6m4 6V5"/>',
  thermo: '<path d="M14 13.8V5a2 2 0 0 0-4 0v8.8a4 4 0 1 0 4 0ZM12 9v7m5-10h3m-3 4h2"/><circle cx="12" cy="17" r="1"/>',
  flag: '<path d="M5 21V4m0 1c4-4 7 3 12 0v10c-5 3-8-4-12 0"/>',
  bug: '<rect x="7" y="8" width="10" height="12" rx="5"/><path d="M12 11v9M9 8l-2-4m8 4 2-4M3 9l4 3m-4 3h4m-3 5 4-2m13-9-4 3m4 3h-4m3 5-4-2"/>',
  right: '<path d="M4 12h15m-6-6 6 6-6 6"/>', left: '<path d="M20 12H5m6 6-6-6 6-6"/>',
  check: '<path d="m5 12 4 4 10-10"/>', play: '<path d="m8 5 11 7-11 7z"/>',
  question: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.1 2.4c-.6.2-.6.7-.6 1.6m0 3h.01"/>',
  reset: '<path d="M4 11a8 8 0 1 1 2 6M4 6v5h5"/>',
  map: '<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2V5Zm6-2v16m6-14v16"/>',
  spark: '<path d="M12 2c.5 6 3.5 9 10 10-6.5 1-9.5 4-10 10-.5-6-3.5-9-10-10 6.5-1 9.5-4 10-10Z"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  bulb: '<path d="M9 18h6m-5 3h4m-5-6c0-2-3-3-3-6a6 6 0 0 1 12 0c0 3-3 4-3 6"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
  book: '<path d="M12 6c-3-2-5-2-9-1v14c4-1 7-1 9 1 2-2 5-2 9-1V5c-4-1-6-1-9 1Zm0 0v14"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  warning: '<path d="m11 4-8 15h18L13 4a1.1 1.1 0 0 0-2 0Zm1 6v4m0 2h.01"/>',
  grid: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>',
  report: '<path d="M6 3h9l3 3v15H6zM9 10h6m-6 4h6m-6 4h4"/>',
  sort: '<path d="m4 7 3-3 3 3M7 4v16m7-3 3 3 3-3M17 20V4"/>',
  up: '<path d="M12 20V4m-6 6 6-6 6 6"/>',
  down: '<path d="M12 4v16m-6-6 6 6 6-6"/>',
  grip: '<path d="M9 5h.1M15 5h.1M9 12h.1M15 12h.1M9 19h.1M15 19h.1" stroke-width="3"/>',
  indent: '<path d="M4 5h16M4 19h16m-7-9h7m-7 4h7M4 9l4 3-4 3"/>',
  key: '<circle cx="8" cy="8" r="4.5"/><path d="m11.3 11.3 8.2 8.2m-3.5-3.5 2.5-2.5m.1 5.1 2.4-2.4"/>',
};

export function icon(name, className = '') {
  return `<svg class="icon ${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths[name] || paths.terminal}</svg>`;
}

export function safe(value = '') {
  const chars = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(value).replace(/[&<>"']/g, char => chars[char]);
}

export const pad = value => String(value).padStart(2, '0');

export function syntax(value) {
  const token = /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|#[^\n]*|\b(?:if|elif|else|for|in|while|True|False|not|and|or)\b|\b(?:len|range|print|input|int|str|append)\b|\b\d+(?:\.\d+)?\b)/g;
  let last = 0;
  let result = '';
  for (const match of value.matchAll(token)) {
    const text = match[0];
    const kind = /^["']/.test(text) ? 'string' : text[0] === '#' ? 'comment' : /^\d/.test(text) ? 'number' : /^(len|range|print|input|int|str|append)$/.test(text) ? 'builtin' : 'keyword';
    result += safe(value.slice(last, match.index)) + `<span class="syn-${kind}">${safe(text)}</span>`;
    last = match.index + text.length;
  }
  return result + safe(value.slice(last));
}
