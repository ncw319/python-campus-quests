import { LEVELS } from './levels.mjs';
import { SORT } from './sort-levels.mjs';
import { PREDICT } from './predict-levels.mjs';
import { WRITE } from './write-levels.mjs';

export const MODES = [
  { id: 'repair', name: '選擇片段', role: '熱身', icon: 'target', description: '選出合適的程式片段。' },
  { id: 'sort', name: '程式排序', role: '重組', icon: 'sort', description: '移動程式行，重組正確流程。' },
  { id: 'predict', name: '預測結果', role: '追蹤', icon: 'chart', description: '先讀程式，鍵入你預測的輸出或變量值。' },
  { id: 'write', name: '親手編程', role: '實作', icon: 'terminal', description: '自行鍵入 Python，並以多組資料驗證。' },
];

export const MODE = Object.fromEntries(MODES.map(mode => [mode.id, mode]));
export const TOTAL = LEVELS.length * MODES.length;
export const TEXT_LIMIT = 1800;
export const PREDICT_LIMIT = 360;

const content = { sort: SORT, predict: PREDICT, write: WRITE };

export function exercise(level, mode) {
  return mode === 'repair' ? level : content[mode][level.id];
}

// The original version stored the lesson ID when its choice exercise was passed.
export const exerciseKey = (id, mode) => mode === 'repair' ? id : `${id}:${mode}`;
export const earned = (state, id, mode) => state.completed.includes(exerciseKey(id, mode));
export const lessonCount = (state, id) => MODES.reduce((count, mode) => count + Number(earned(state, id, mode.id)), 0);
export const pendingMode = (state, id) => MODES.find(mode => !earned(state, id, mode.id))?.id ?? 'repair';

const validKeys = new Set(LEVELS.flatMap(level => MODES.map(mode => exerciseKey(level.id, mode.id))));
export function readProgress(value) {
  return Array.isArray(value) ? [...new Set(value.filter(key => validKeys.has(key)))] : [];
}

export function literal(value) {
  if (typeof value === 'string') return JSON.stringify(value);
  if (Array.isArray(value)) return '[' + value.map(literal).join(', ') + ']';
  if (typeof value === 'boolean') return value ? 'True' : 'False';
  if (Number.isFinite(value)) return String(value);
  throw new TypeError('不支援的測試資料');
}

export const expand = (source = '', sample) => source.replace(/\{\{@(\w+)\}\}/g, (_, key) => literal(sample.data?.[key]));
export const joinCode = (prefix, body) => prefix && body ? `${prefix}\n${body}` : prefix || body;
export const predictReady = (text, sample) => Boolean(text?.trim()) || (sample.ask === 'output' && sample.expected.length === 0);
