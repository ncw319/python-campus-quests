import { LEVELS } from './levels.mjs';
import { runProgram } from './python.mjs';
import { MODES, MODE, TOTAL, TEXT_LIMIT, PREDICT_LIMIT, exercise, exerciseKey, pendingMode, literal, expand, joinCode, predictReady } from './exercises.mjs';

export { LEVELS, literal };
export const byId = Object.fromEntries(LEVELS.map(level => [level.id, level]));

export function materialize(level, selected, index) {
  return expand(level.source, level.cases[index]).replace(/\{\{(\w+)\}\}/g, (marker, key) => {
    const slot = level.slots.find(item => item.id === key);
    return slot.options[selected[key]]?.code ?? marker;
  });
}

function runExercise(code, sample, maxSteps) {
  const details = runProgram(code, sample.inputs ?? [], { maxSteps });
  // A single print() may produce several lines. Keep trace events per call.
  return { ...details, output: details.output.flatMap(text => text.split('\n')) };
}

function prefixMatch(output, expected) {
  const mismatch = expected.findIndex((line, index) => output[index] !== line);
  return mismatch < 0 ? expected.length : mismatch;
}

function diagnose(level, selected, index, details) {
  const example = level.cases[index];
  let best = { score: 0, hint: level.hint };
  const before = prefixMatch(details.output, example.expected);
  for (const slot of level.slots) {
    if (selected[slot.id] === slot.answer) continue;
    const candidate = materialize(level, { ...selected, [slot.id]: slot.answer }, index);
    const changed = runExercise(candidate, example, 95);
    const after = prefixMatch(changed.output, example.expected);
    const reachesExpected = !changed.error && after === example.expected.length && changed.output.length === after;
    let score = 0;
    if (reachesExpected) score = 5;
    else if (details.error?.kind === 'syntax' && changed.error?.kind !== 'syntax') score = 4;
    else if (details.error && !changed.error) score = 3;
    else if (after > before) score = 2;
    else if (details.error?.line && level.source.split('\n')[details.error.line - 1]?.includes(`{{${slot.id}}}`)) score = 1;
    const hint = slot.options[selected[slot.id]]?.hint;
    if (hint && score > best.score) best = { score, hint };
  }
  return best.hint;
}

function compareProgram(code, sample, getHint, maxSteps) {
  const details = runExercise(code, sample, maxSteps);
  const prefix = prefixMatch(details.output, sample.expected);
  const pass = !details.error && prefix === sample.expected.length && details.output.length === prefix;
  let feedback = `「${sample.label}」的實際輸出與預期一致。`;
  if (!pass) {
    const hint = getHint(details);
    if (details.error) {
      const location = details.error.line ? `第 ${details.error.line} 行：` : '';
      feedback = `${location}${details.error.message} ${hint}`;
    } else if (prefix < sample.expected.length) {
      feedback = `先比較第 ${prefix + 1} 行的輸出。${hint}`;
    } else {
      feedback = `輸出比預期多。${hint}`;
    }
  }
  return { ...details, code, pass, feedback };
}

export function attempt(level, selected, index) {
  return compareProgram(materialize(level, selected, index), level.cases[index], details => diagnose(level, selected, index, details), 95);
}

export function programFor(item, mode, edit, index) {
  const sample = item.cases[index];
  if (mode === 'repair') return materialize(item, edit.selection, index);
  if (mode === 'predict') return expand(item.source, sample);
  const prefix = expand(item.prefix, sample);
  const body = mode === 'sort' ? edit.order.map(row => expand(item.rows[row], sample)).join('\n') : edit.text;
  return joinCode(prefix, body);
}

function predictionLines(value, noOutput) {
  const trimmed = value.replaceAll('\r\n', '\n').trim();
  if (!trimmed || (noOutput && trimmed === '沒有輸出')) return [];
  return trimmed.split('\n').map(line => line.trim());
}

export function comparePrediction(item, edit, index) {
  const sample = item.cases[index];
  const code = programFor(item, 'predict', edit, index);
  const details = runExercise(code, sample, 130);
  const variable = sample.ask === 'variable';
  const rawValue = variable ? details.trace[details.trace.length - 1]?.vars[sample.variable] : undefined;
  const actual = variable ? (rawValue === undefined ? [] : [rawValue]) : details.output;
  const response = predictionLines(edit.answers[index], !variable && actual.length === 0);
  const normalized = actual.map(line => line.trim());
  const numeric = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;
  const sameValue = variable && actual.length === 1 && response.length === 1 && numeric.test(actual[0]) && numeric.test(response[0]) &&
    Number.isFinite(Number(response[0])) && Number(response[0]) === Number(actual[0]);
  const matched = response.length === actual.length && response.every((line, i) => line === normalized[i]);
  const pass = !details.error && (sameValue || matched);
  const feedback = details.error ? `程式未能執行：${details.error.message}` : pass ? '你的預測與實際執行結果一致。' : `你的預測與執行結果不同。${item.hint} 可逐步追蹤後再試。`;
  return { ...details, code, pass, feedback, response, actual };
}

export function passCase(item, mode, edit, index) {
  if (mode === 'repair') return attempt(item, edit.selection, index);
  if (mode === 'predict') return comparePrediction(item, edit, index);
  return compareProgram(programFor(item, mode, edit, index), item.cases[index],
    details => mode === 'sort' && details.error?.name === 'NameError' ? `先找出這個變量在哪一行賦值。${item.hint}` : item.hint, 140);
}

export function makeEdit(level, mode) {
  const item = exercise(level, mode);
  const shared = { test: 0, results: item.cases.map(() => null), traceAt: 0, hint: false, panel: 'output' };
  if (mode === 'repair') return { ...shared, selection: {}, slot: item.slots[0].id };
  if (mode === 'sort') return { ...shared, order: item.rows.map((_, index) => index) };
  if (mode === 'write') return { ...shared, text: item.starter ?? '' };
  return { ...shared, answers: item.cases.map(() => '') };
}

const current = state => byId[state.active];
const activeResult = state => state.edit.results[state.edit.test];
const action = (id, type, extra) => ({ id, type, ...extra });

export function canRun(state, item) {
  const { edit, mode } = state;
  if (mode === 'repair') return item.slots.every(slot => Number.isInteger(edit.selection[slot.id]));
  if (mode === 'write') return Boolean(edit.text.trim());
  if (mode === 'predict') return predictReady(edit.answers[edit.test], item.cases[edit.test]);
  return true;
}

function resetResults(edit) {
  edit.results = edit.results.map(() => null);
  edit.traceAt = 0;
  edit.panel = 'output';
}

// Drafts stay in memory. The school frontend sends proof only after all cases pass.
export function setTyped(state, mode, value) {
  if (!state.active || state.mode !== mode || typeof value !== 'string') return false;
  const edit = state.edit;
  if (mode === 'write') {
    const next = value.slice(0, TEXT_LIMIT);
    if (edit.text === next) return false;
    edit.text = next;
    resetResults(edit);
    return true;
  }
  if (mode === 'predict') {
    const next = value.slice(0, PREDICT_LIMIT);
    if (edit.answers[edit.test] === next) return false;
    edit.answers[edit.test] = next;
    edit.results[edit.test] = null;
    edit.traceAt = 0;
    edit.panel = 'output';
    return true;
  }
  return false;
}

function storeDraft(state) {
  if (state.active) state.drafts[exerciseKey(state.active, state.mode)] = state.edit;
}

export function focusExercise(state, id, mode) {
  if (state.active === id && state.mode === mode) return;
  storeDraft(state);
  state.active = id;
  state.mode = mode;
  if (!id) { state.edit = null; return; }
  const key = exerciseKey(id, mode);
  state.edit = state.drafts[key] ?? makeEdit(byId[id], mode);
  delete state.drafts[key];
}

function passExercise(state) {
  const key = exerciseKey(state.active, state.mode);
  if (state.edit.results.every(result => result?.pass) && !state.completed.includes(key)) state.completed.push(key);
}

export const rules = {
  init() { return { active: null, mode: null, edit: null, drafts: {}, completed: [], finished: false }; },
  phase(state) { return state.finished ? 'finished' : state.active ?? 'map'; },
  status(state) { return state.finished ? 'won' : 'playing'; },
  progress(state) { return state.completed.length / TOTAL; },
  actions(state) {
    const list = [action('wait', 'wait', { idle: true }), action('home', 'navigation')];
    for (const level of LEVELS) {
      list.push(action(`level-${level.id}`, 'navigation'));
      for (const mode of MODES) list.push(action(`level-${level.id}-${mode.id}`, 'navigation'));
    }
    if (state.completed.length === TOTAL) list.push(action('finish', 'finish'));
    if (!state.active) return list;
    const item = exercise(current(state), state.mode);
    const edit = state.edit;
    MODES.forEach(mode => list.push(action(`mode-${mode.id}`, 'navigation')));
    list.push(action('again', 'again'), action('hint', 'hint'), action('view-output', 'view'), action('view-trace', 'view'));
    if (state.mode === 'repair') {
      for (const slot of item.slots) list.push(action(`slot-${slot.id}`, 'slot'));
      const slot = item.slots.find(part => part.id === edit.slot);
      slot.options.forEach((_, index) => list.push(action(`option-${index}`, 'option')));
    }
    if (state.mode === 'sort') {
      const order = edit.order;
      order.forEach((row, i) => {
        if (i > 0) list.push(action(`sort-up-${row}`, 'sort'));
        if (i < order.length - 1) list.push(action(`sort-down-${row}`, 'sort'));
        for (const target of order) if (target !== row) list.push(action(`sort-drop-${row}-${target}`, 'sort'));
      });
    }
    item.cases.forEach((_, index) => list.push(action(`case-${index}`, 'case')));
    if (canRun(state, item)) {
      list.push(action('run', 'run'));
      if (state.mode === 'sort' || state.mode === 'write') list.push(action('run-all', 'run'));
    }
    const trace = activeResult(state)?.trace;
    if (trace?.length) {
      if (edit.traceAt > 0) list.push(action('trace-prev', 'trace'), action('trace-start', 'trace'));
      if (edit.traceAt < trace.length - 1) list.push(action('trace-next', 'trace'));
    }
    return list;
  },
  apply(state, move) {
    const id = move.id;
    if (id === 'wait') return;
    if (id === 'finish') { focusExercise(state, null, null); state.finished = true; return; }
    if (id === 'home') { focusExercise(state, null, null); return; }
    if (id.startsWith('level-')) {
      const [, levelId, mode] = id.split('-');
      focusExercise(state, levelId, MODE[mode] ? mode : pendingMode(state, levelId));
      return;
    }
    if (id.startsWith('mode-')) { focusExercise(state, state.active, id.slice(5)); return; }
    const level = current(state);
    const edit = state.edit;
    const mode = state.mode;
    const item = exercise(level, mode);
    if (id === 'again') { state.edit = makeEdit(level, mode); return; }
    if (id === 'hint') { edit.hint = !edit.hint; return; }
    if (id === 'view-output' || id === 'view-trace') { edit.panel = id.slice(5); return; }
    if (id.startsWith('slot-')) { edit.slot = id.slice(5); return; }
    if (id.startsWith('option-')) {
      const option = Number(id.slice(7));
      if (edit.selection[edit.slot] === option) return;
      edit.selection[edit.slot] = option;
      resetResults(edit);
      const pending = item.slots.find(slot => !(slot.id in edit.selection));
      if (pending) edit.slot = pending.id;
      return;
    }
    if (id.startsWith('sort-')) {
      const [, how, rowText, targetText] = id.split('-');
      const row = Number(rowText);
      const from = edit.order.indexOf(row);
      const to = how === 'up' ? from - 1 : how === 'down' ? from + 1 : edit.order.indexOf(Number(targetText));
      edit.order.splice(from, 1);
      edit.order.splice(to, 0, row);
      resetResults(edit);
      return;
    }
    if (id.startsWith('case-')) { edit.test = Number(id.slice(5)); edit.traceAt = 0; return; }
    if (id === 'trace-next') { edit.traceAt++; return; }
    if (id === 'trace-prev') { edit.traceAt--; return; }
    if (id === 'trace-start') { edit.traceAt = 0; return; }
    if (id === 'run' || id === 'run-all') {
      edit.traceAt = 0;
      edit.panel = 'output';
      if (id === 'run-all') {
        edit.results = item.cases.map((_, index) => passCase(item, mode, edit, index));
        const failed = edit.results.findIndex(result => !result.pass);
        if (failed >= 0) edit.test = failed;
      } else {
        edit.results[edit.test] = passCase(item, mode, edit, edit.test);
      }
      passExercise(state);
    }
  },
};
