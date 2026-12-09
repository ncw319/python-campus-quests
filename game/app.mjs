import { LEVELS, byId, rules, canRun, setTyped } from './rules.mjs';
import { MODE, TOTAL, exercise, readProgress } from './exercises.mjs';
import { completion, footer, guide, header, map } from './map.mjs';
import { mission, testPanel, exerciseSuccess } from './mission.mjs';
import { lineNumbers } from './activities.mjs';
import { proofFor } from './submission.mjs';
import { campusSession } from './campus.mjs';
import { loginNotice, rankingFrame, rankingResults, schoolGate, sessionStatus } from './campus-view.mjs';

const school = document.documentElement.dataset.campusMode === 'school';
const app = document.querySelector('#app');
const statusBar = document.querySelector('#campus-status');
const announcer = document.querySelector('#announcement');
const dialog = document.querySelector('#help-dialog');
let dialogTrigger;
let dialogType = '';
let rankingRequest = 0;
let draggedRow = null;
let started = false;
let lastCloudPhase = '';

const kernel = window.GAKernel(rules);
const api = kernel.api;
const requestedSeed = new URLSearchParams(location.search).get('seed');
const seed = /^\d{1,10}$/.test(requestedSeed ?? '') ? Number(requestedSeed) : 1;
api.reset(seed);
const cloud = school ? campusSession({ notify: cloudChanged }) : null;
if (!school) window.__GA__ = api;

function say(message) {
  announcer.textContent = '';
  window.requestAnimationFrame(() => { announcer.textContent = message; });
}

function route() {
  if (school) return 'home';
  const url = new URLSearchParams(location.search);
  const id = url.get('task');
  const mode = url.get('practice');
  if (id && Object.hasOwn(byId, id)) return `level-${id}${mode && Object.hasOwn(MODE, mode) ? `-${mode}` : ''}`;
  return id === 'complete' && kernel.S.completed.length === TOTAL ? 'finish' : 'home';
}

function syncUrl() {
  if (school) return;
  const state = kernel.S;
  const url = new URL(location.href);
  if (state.finished) url.searchParams.set('task', 'complete');
  else if (state.active) url.searchParams.set('task', state.active);
  else url.searchParams.delete('task');
  if (state.active) url.searchParams.set('practice', state.mode);
  else url.searchParams.delete('practice');
  url.hash = '';
  if (url.href !== location.href) history.pushState(null, '', url);
}

function markLegal(scope) {
  const legalActions = new Set(api.legalActions().map(item => item.id));
  for (const control of scope.querySelectorAll('button[data-action]')) {
    if (!control.disabled && legalActions.has(control.dataset.action)) control.dataset.gaAction = control.dataset.action;
  }
}

function syncCodeScroll(field) {
  const gutter = field.closest('.write-area')?.querySelector('.write-gutter');
  if (gutter) gutter.scrollTop = field.scrollTop;
}

function render() {
  const view = cloud?.state();
  if (school && view.phase !== 'ready') {
    app.innerHTML = schoolGate(view) + footer(school);
    app.setAttribute('aria-busy', String(view.phase === 'loading'));
    return;
  }
  const state = kernel.S;
  const active = document.activeElement;
  const focus = active?.dataset.key;
  const textPosition = active?.matches?.('textarea[data-typed]') ? [active.selectionStart, active.selectionEnd, active.selectionDirection] : null;
  const previousText = app.querySelector('textarea[data-typed="write"]');
  const textScroll = previousText && [previousText.scrollLeft, previousText.scrollTop];
  const codeScroll = app.querySelector('.code-inner')?.scrollLeft ?? 0;
  app.innerHTML = header(state, school) + (state.finished ? completion() : state.active ? mission(state, byId[state.active], LEVELS) : map(state, LEVELS, { school, started })) + footer(school);
  app.setAttribute('aria-busy', 'false');
  markLegal(app);
  const code = app.querySelector('.code-inner');
  if (code) code.scrollLeft = codeScroll;
  const field = app.querySelector('textarea[data-typed="write"]');
  if (field && textScroll) {
    [field.scrollLeft, field.scrollTop] = textScroll;
    syncCodeScroll(field);
  }
  if (focus) {
    const controls = [...app.querySelectorAll('[data-key]')];
    const findUsable = key => controls.find(node => node.dataset.key === key && !node.disabled);
    const nextFocus = findUsable(focus) ||
      (focus.startsWith('trace-') ? controls.find(node => node.dataset.key.startsWith('trace-') && !node.disabled) : null) ||
      (focus.startsWith('move-') ? findUsable(focus.replace(/^move-(up|down)-/, (_, dir) => `move-${dir === 'up' ? 'down' : 'up'}-`)) : null);
    nextFocus?.focus({ preventScroll: true });
    if (nextFocus && textPosition && nextFocus.matches('textarea[data-typed]')) nextFocus.setSelectionRange(...textPosition);
  }
}

function warnBeforeLeave(event) {
  event.preventDefault();
  event.returnValue = '';
}

function cloudChanged(view) {
  const changedPhase = view.phase !== lastCloudPhase;
  lastCloudPhase = view.phase;
  if (view.pending) window.addEventListener('beforeunload', warnBeforeLeave);
  else window.removeEventListener('beforeunload', warnBeforeLeave);
  if (view.phase === 'ready') {
    statusBar.innerHTML = sessionStatus(view);
    const merged = readProgress([...kernel.S.completed, ...view.completed]);
    if (merged.length !== kernel.S.completed.length) api.restore({ ...api.snapshot(), completed: merged });
    else if (changedPhase) render();
  } else {
    statusBar.innerHTML = '';
    if (view.phase === 'expired' && changedPhase) {
      if (dialog.open) dialog.close();
      api.reset(seed);
    } else if (changedPhase) render();
  }
  if (changedPhase && view.phase !== 'loading') app.querySelector('#main')?.focus({ preventScroll: true });
}

function dispatch(id, { updateUrl = true } = {}) {
  if (!id || (school && cloud.state().phase !== 'ready')) return;
  const changedView = /^(?:home|level-.+|finish)$/.test(id);
  const changedMode = id.startsWith('mode-');
  const focusKey = document.activeElement?.dataset.key;
  if (kernel.S.finished && changedView) {
    api.restore({ ...api.snapshot(), finished: false, active: null, mode: null, edit: null });
  }
  const beforeSlot = kernel.S.edit?.slot;
  if (id.startsWith('level-')) started = true;
  if (!api.step(id)) return;
  if (id === 'run' || id === 'run-all') {
    if (school) cloud.submit(proofFor(kernel.S));
    const { edit, mode } = kernel.S;
    const result = edit.results[edit.test];
    const message = edit.results.every(item => item?.pass) ? '此練習已完成。' : mode === 'predict'
      ? (result.pass ? '預測正確。' : '預測有出入。' + result.feedback)
      : result.pass ? `測試 ${edit.test + 1} 通過。` : `測試 ${edit.test + 1} 未通過。${result.feedback}`;
    const testTitle = app.querySelector('#test-title');
    if (focusKey === 'code-draft' || focusKey === 'prediction') {
      testTitle?.setAttribute('tabindex', '-1');
      testTitle?.focus({ preventScroll: true });
      testTitle?.scrollIntoView({ block: 'nearest' });
    }
    say(message);
  }
  if (id.startsWith('trace-')) {
    const edit = kernel.S.edit;
    const current = edit.results[edit.test].trace[edit.traceAt];
    say(`步驟 ${edit.traceAt + 1}。${current.text}`);
  }
  if (id.startsWith('option-') && kernel.S.edit.slot !== beforeSlot) {
    const slot = byId[kernel.S.active].slots.find(item => item.id === kernel.S.edit.slot);
    say(`已填寫。下一格：${slot.label}。`);
  }
  if (id.startsWith('sort-')) {
    const row = Number(id.split('-')[2]);
    const index = kernel.S.edit.order.indexOf(row);
    say(`程式行已移到排序區第 ${index + 1} 個位置。`);
  }
  if (changedMode || changedView) {
    if (updateUrl) syncUrl();
    if (changedView) {
      window.scrollTo(0, 0);
      app.querySelector('#main')?.focus({ preventScroll: true });
    } else if (focusKey === 'next-practice') {
      const heading = app.querySelector('#exercise-title');
      heading?.focus({ preventScroll: true });
      heading?.scrollIntoView({ block: 'start' });
    }
  }
}

function openDialog(type, contents) {
  if (!dialog.open) dialogTrigger = document.activeElement?.dataset.key;
  dialogType = type;
  dialog.innerHTML = contents;
  dialog.setAttribute('aria-labelledby', 'help-title');
  if (!dialog.open) dialog.showModal();
  else dialog.querySelector('button')?.focus({ preventScroll: true });
}

async function loadRanking() {
  if (!school || cloud.state().phase !== 'ready') return;
  if (dialogType !== 'ranking' || !dialog.open) openDialog('ranking', rankingFrame());
  const results = dialog.querySelector('[data-ranking-results]');
  const ticket = ++rankingRequest;
  results.innerHTML = rankingResults();
  const result = await cloud.ranking();
  if (ticket === rankingRequest && dialog.open && dialogType === 'ranking') results.innerHTML = rankingResults(result);
}

function refreshTyped(field) {
  if (!setTyped(kernel.S, field.dataset.typed, field.value)) return;
  const state = kernel.S;
  const level = byId[state.active];
  const item = exercise(level, state.mode);
  const oldPanel = app.querySelector('.test-panel');
  oldPanel.outerHTML = testPanel(item, state);
  markLegal(app.querySelector('.test-panel'));
  const finish = app.querySelector('#exercise-finish');
  finish.innerHTML = exerciseSuccess(state, level, LEVELS);
  markLegal(finish);
  app.querySelector('.write-location')?.remove();
  if (state.mode === 'predict') {
    const previous = app.querySelector('.predict-source .line-current');
    previous?.classList.remove('line-current');
  }
  if (state.mode === 'write') {
    const gutter = app.querySelector('.write-gutter');
    gutter.textContent = lineNumbers(field.value.split('\n').length, Number(gutter.dataset.first));
    syncCodeScroll(field);
  }
}

function replaceText(field, value, start, end, selection = 'end') {
  if (field.value.length - (end - start) + value.length > field.maxLength) return;
  field.setRangeText(value, start, end, selection);
  refreshTyped(field);
}

function indent(remove = false) {
  const field = app.querySelector('#code-draft');
  if (!field) return;
  const { value, selectionStart, selectionEnd } = field;
  const start = selectionStart === 0 ? 0 : value.lastIndexOf('\n', selectionStart - 1) + 1;
  const lineEnd = value.indexOf('\n', selectionEnd);
  const end = selectionEnd > selectionStart && value[selectionEnd - 1] === '\n' ? selectionEnd - 1 : lineEnd < 0 ? value.length : lineEnd;
  const oldCode = value.slice(start, end);
  const code = oldCode.split('\n').map(line => remove ? line.replace(/^ {1,4}|^\t/, '') : `    ${line}`).join('\n');
  if (code !== oldCode) {
    const firstLine = oldCode.split('\n')[0];
    const leadingChange = remove ? -(firstLine.match(/^ {1,4}|^\t/)?.[0].length || 0) : 4;
    replaceText(field, code, start, end, 'select');
    if (selectionStart === selectionEnd) {
      const cursor = Math.max(start, selectionStart + leadingChange);
      field.setSelectionRange(cursor, cursor);
    }
  }
  field.focus({ preventScroll: true });
}

function ui(id) {
  if (id === 'indent' || id === 'outdent') { indent(id === 'outdent'); return; }
  if (id === 'help' || (id === 'reset' && !school)) openDialog(id, guide(id, kernel.S.completed.length > 0, school));
  if (id === 'login-notice' && !school) openDialog(id, loginNotice());
  if (id === 'ranking' || id === 'reload-ranking') void loadRanking();
  if (id === 'reconnect') void cloud?.connect();
  if (id === 'retry-save') void cloud?.flush();
  if (id === 'close') dialog.close();
  if (id === 'confirm-reset' && !school) {
    if (!dialog.open) return;
    started = false;
    api.reset(seed);
    syncUrl();
    dialog.close();
    say('已清除本頁的練習進度。');
    window.scrollTo(0, 0);
    app.querySelector('#main')?.focus({ preventScroll: true });
  }
}

app.addEventListener('click', event => {
  const control = event.target.closest('button[data-action], button[data-ui]');
  if (!control || control.disabled) return;
  if (control.dataset.ui) ui(control.dataset.ui);
  else dispatch(control.dataset.action);
});
statusBar?.addEventListener('click', event => {
  const control = event.target.closest('button[data-ui]');
  if (control && !control.disabled) ui(control.dataset.ui);
});
app.addEventListener('input', event => {
  if (event.target.matches('textarea[data-typed]')) refreshTyped(event.target);
});
app.addEventListener('keydown', event => {
  const field = event.target;
  if (!field.matches('textarea[data-typed]') || event.isComposing || event.key === 'Process') return;
  if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
    if (canRun(kernel.S, exercise(byId[kernel.S.active], kernel.S.mode))) {
      event.preventDefault();
      dispatch(kernel.S.mode === 'write' ? 'run-all' : 'run');
    }
    return;
  }
  if (field.dataset.typed === 'write' && event.key === 'Enter' && !event.altKey) {
    const pos = field.selectionStart;
    const start = pos === 0 ? 0 : field.value.lastIndexOf('\n', pos - 1) + 1;
    const left = field.value.slice(start, pos);
    const leading = left.match(/^ */)[0];
    const extra = /^(?:if|elif|else|for|while)\b[^#]*:\s*(?:#.*)?$/.test(left.trimStart()) ? '    ' : '';
    event.preventDefault();
    replaceText(field, `\n${leading}${extra}`, pos, field.selectionEnd);
  }
});
app.addEventListener('scroll', event => {
  if (event.target.matches?.('textarea[data-typed="write"]')) syncCodeScroll(event.target);
}, true);
app.addEventListener('dragstart', event => {
  const row = event.target.closest('[data-sort-row]');
  if (!row || event.target.closest('button') || kernel.S.mode !== 'sort') { if (row) event.preventDefault(); return; }
  draggedRow = row.dataset.sortRow;
  event.dataTransfer.effectAllowed = 'move';
  event.dataTransfer.setData('text/plain', draggedRow);
  row.classList.add('dragging');
});
app.addEventListener('dragover', event => {
  const row = event.target.closest('[data-sort-row]');
  if (draggedRow === null || !row || row.dataset.sortRow === draggedRow) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = 'move';
  app.querySelector('.drop-target')?.classList.remove('drop-target');
  row.classList.add('drop-target');
});
app.addEventListener('dragleave', event => {
  const row = event.target.closest('[data-sort-row]');
  if (row && !row.contains(event.relatedTarget)) row.classList.remove('drop-target');
});
function clearDrag() {
  draggedRow = null;
  app.querySelectorAll('.dragging, .drop-target').forEach(row => row.classList.remove('dragging', 'drop-target'));
}
app.addEventListener('drop', event => {
  const row = event.target.closest('[data-sort-row]');
  if (draggedRow === null || !row) return;
  event.preventDefault();
  const move = `sort-drop-${draggedRow}-${row.dataset.sortRow}`;
  clearDrag();
  dispatch(move);
});
app.addEventListener('dragend', clearDrag);
dialog.addEventListener('click', event => {
  const control = event.target.closest('button[data-ui]');
  if (control) ui(control.dataset.ui);
});
dialog.addEventListener('close', () => {
  dialogType = '';
  rankingRequest++;
  if (dialogTrigger) [...app.querySelectorAll('[data-key]')].find(node => node.dataset.key === dialogTrigger)?.focus({ preventScroll: true });
});
kernel.on(render);
if (school) {
  const revalidate = () => { if (!document.hidden) void cloud.revalidate(); };
  window.addEventListener('focus', revalidate);
  window.addEventListener('pageshow', event => { if (event.persisted) revalidate(); });
  document.addEventListener('visibilitychange', revalidate);
  void cloud.connect();
} else {
  window.addEventListener('popstate', () => dispatch(route(), { updateUrl: false }));
  const entry = route();
  started = entry !== 'home';
  if (started) api.step(entry);
  else render();
}
window.__GA_READY__ = true;
