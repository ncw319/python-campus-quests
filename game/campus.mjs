import { exerciseKey, readProgress, TOTAL } from './exercises.mjs';

const errors = new Set(['identity', 'config', 'busy', 'invalid', 'unavailable']);
export const isAlias = value => typeof value === 'string' && /^同學-[0-9A-F]{8}$/.test(value);
const failure = (error = 'unavailable') => ({ ok: false, error });
const errorOf = result => errors.has(result?.error) ? result.error : 'unavailable';

export function appsScriptRequest(action, payload, { runner = globalThis.google?.script?.run, timeoutMs = 24000 } = {}) {
  return new Promise(resolve => {
    const timeout = setTimeout(() => resolve(failure()), timeoutMs);
    function done(result) {
      clearTimeout(timeout);
      resolve(result?.ok === true ? result : failure(errorOf(result)));
    }
    try {
      runner.withSuccessHandler(done).withFailureHandler(() => done(failure())).campusRequest(action, payload);
    } catch { done(failure()); }
  });
}

function profileOf(reply) {
  if (reply?.ok !== true || !Array.isArray(reply.completed)) return null;
  const completed = readProgress(reply.completed);
  if (completed.length !== reply.completed.length || (completed.length ? !isAlias(reply.alias) : reply.alias !== '')) return null;
  return { completed, alias: reply.alias };
}

function rankItem(value) {
  if (!isAlias(value?.alias) || !Number.isSafeInteger(value.rank) || value.rank < 1 ||
      !Number.isInteger(value.count) || value.count < 1 || value.count > TOTAL) return null;
  return { rank: value.rank, count: value.count, alias: value.alias };
}

export function campusSession({ request = appsScriptRequest, notify = () => {} } = {}) {
  const waiting = new Map();
  let accountKey = '';
  let phase = 'loading', error = '', saveError = '';
  let profile = { completed: [], alias: '' };
  let opening = null, sending = null, verifying = null;
  let saving = false;
  const state = () => ({ phase, error, saveError, saving, pending: waiting.size, completed: [...profile.completed], alias: profile.alias });
  const update = () => notify(state());
  const rpc = async (action, payload) => {
    try { return await request(action, payload); }
    catch { return failure(); }
  };

  function expire() {
    phase = 'expired';
    error = 'identity';
    accountKey = '';
    waiting.clear();
    profile = { completed: [], alias: '' };
    update();
  }

  function connect() {
    if (phase === 'expired' || phase === 'ready') return Promise.resolve(state());
    if (opening) return opening;
    phase = 'loading';
    error = '';
    opening = (async () => {
      const reply = await rpc('profile', null);
      const next = profileOf(reply);
      if (next && typeof reply.accountKey === 'string' && reply.accountKey.length > 0 && reply.accountKey.length <= 512) {
        phase = 'ready';
        accountKey = reply.accountKey;
        profile = next;
      } else {
        phase = 'blocked';
        error = errorOf(reply);
      }
      return state();
    })().finally(() => { opening = null; update(); });
    update();
    return opening;
  }

  function flush() {
    if (phase !== 'ready' || !waiting.size) return Promise.resolve(state());
    if (sending) return sending;
    saving = true;
    saveError = '';
    sending = (async () => {
      while (phase === 'ready' && waiting.size) {
        const [key, proof] = waiting.entries().next().value;
        const reply = await rpc('submit', { accountKey, proof });
        if (phase !== 'ready') break;
        if (errorOf(reply) === 'identity') { expire(); break; }
        const next = profileOf(reply);
        if (!next?.completed.includes(key)) {
          saveError = errorOf(reply);
          break;
        }
        profile = { alias: next.alias, completed: readProgress([...profile.completed, ...next.completed]) };
        for (const savedKey of profile.completed) waiting.delete(savedKey);
        if (waiting.size) update();
      }
    })().finally(() => {
      sending = null;
      saving = false;
      update();
    });
    update();
    return sending;
  }

  function submit(proof) {
    if (phase !== 'ready' || !proof) return;
    const key = exerciseKey(proof.lesson, proof.mode);
    if (!readProgress([key]).length || profile.completed.includes(key)) return;
    waiting.set(key, proof);
    if (saveError) update();
    else void flush();
  }

  function revalidate() {
    if (phase !== 'ready') return Promise.resolve(state());
    if (verifying) return verifying;
    verifying = (async () => {
      const reply = await rpc('verify', { accountKey });
      if (phase === 'ready' && reply?.ok !== true && errorOf(reply) === 'identity') expire();
      return state();
    })().finally(() => { verifying = null; });
    return verifying;
  }

  async function ranking() {
    if (phase !== 'ready') return failure('identity');
    const reply = await rpc('ranking', { accountKey });
    if (phase !== 'ready') return failure('identity');
    if (reply?.ok !== true) {
      const code = errorOf(reply);
      if (code === 'identity') expire();
      return failure(code);
    }
    if (!Array.isArray(reply.entries) || reply.entries.length > 20) return failure();
    const entries = reply.entries.map(rankItem);
    const me = reply.me === null ? null : rankItem(reply.me);
    if (entries.some(item => !item) || (reply.me !== null && !me)) return failure();
    return { ok: true, entries, me };
  }

  return { state, connect, submit, flush, revalidate, ranking };
}
