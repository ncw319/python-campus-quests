import { byId, makeEdit, passCase } from './rules.mjs';
import { MODE, TEXT_LIMIT, PREDICT_LIMIT, exercise, exerciseKey } from './exercises.mjs';

const own = (value, key) => Object.prototype.hasOwnProperty.call(value, key);
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value) &&
  (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);
const exactKeys = (value, keys) => record(value) && Object.keys(value).length === keys.length && keys.every(key => own(value, key));
const dense = (value, length, check) => Array.isArray(value) && value.length === length &&
  Array.from({ length }, (_, index) => own(value, index) && check(value[index], index)).every(Boolean);

// Validate all untrusted values before materialising code or invoking the bounded
// teaching interpreter. Neither eval nor a real Python/host runtime is used.
function validated(proof) {
  if (!exactKeys(proof, ['lesson', 'mode', 'answer']) || typeof proof.lesson !== 'string' ||
      typeof proof.mode !== 'string' || !own(byId, proof.lesson) || !own(MODE, proof.mode)) return null;
  const level = byId[proof.lesson];
  const item = exercise(level, proof.mode);
  const answer = proof.answer;
  const edit = makeEdit(level, proof.mode);
  if (proof.mode === 'repair') {
    if (!exactKeys(answer, item.slots.map(slot => slot.id)) || !item.slots.every(slot =>
      Number.isInteger(answer[slot.id]) && answer[slot.id] >= 0 && answer[slot.id] < slot.options.length)) return null;
    edit.selection = Object.fromEntries(item.slots.map(slot => [slot.id, answer[slot.id]]));
  } else if (proof.mode === 'sort') {
    if (!dense(answer, item.rows.length, row => Number.isInteger(row) && row >= 0 && row < item.rows.length) ||
        new Set(answer).size !== item.rows.length) return null;
    edit.order = [...answer];
  } else if (proof.mode === 'predict') {
    if (!dense(answer, item.cases.length, text => typeof text === 'string' && text.length <= PREDICT_LIMIT)) return null;
    edit.answers = [...answer];
  } else {
    if (typeof answer !== 'string' || answer.length > TEXT_LIMIT || !answer.trim()) return null;
    edit.text = answer;
  }
  return { item, edit, key: exerciseKey(proof.lesson, proof.mode) };
}

export function proofFor(state) {
  try {
    if (!record(state) || !record(state.edit)) return null;
    const answer = state.mode === 'repair' ? state.edit.selection : state.mode === 'sort' ? state.edit.order :
      state.mode === 'predict' ? state.edit.answers : state.edit.text;
    const proof = { lesson: state.active, mode: state.mode, answer };
    const valid = validated(proof);
    if (!valid || !dense(state.edit.results, valid.item.cases.length, result => record(result) && result.pass === true)) return null;
    // Copy mutable answers; subsequent edits must not change an in-flight proof.
    return { ...proof, answer: state.mode === 'repair' ? { ...valid.edit.selection } :
      state.mode === 'sort' ? [...valid.edit.order] : state.mode === 'predict' ? [...valid.edit.answers] : valid.edit.text };
  } catch { return null; }
}

export function gradeSubmission(proof) {
  try {
    const valid = validated(proof);
    return valid && valid.item.cases.every((_, index) => passCase(valid.item, proof.mode, valid.edit, index).pass === true)
      ? valid.key : null;
  } catch { return null; }
}
