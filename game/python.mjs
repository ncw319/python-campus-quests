// Deliberately limited Python 3 teaching interpreter. Never executes host code.
// Numeric tags preserve Python's distinction between int and float (e.g. 7.0).
const LIMITS = Object.freeze({ source: 20000, input: 4096, inputs: 128,
  text: 4096, sequence: 256, depth: 48, steps: 10000,
  variables: 128, valueChars: 16384, snapshotChars: 65536,
  traceEvents: 2048, traceChars: 1048576, outputChars: 65536 });
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const num = (value, type = 'int') => ({ type, value });
const isNum = v => v !== null && typeof v === 'object' &&
  (v.type === 'int' || v.type === 'float');
const isRange = v => v !== null && typeof v === 'object' && v.type === 'range';
const numeric = v => isNum(v) || typeof v === 'boolean';
const numberOf = v => typeof v === 'boolean' ? Number(v) : v.value;
const typeOf = v => isNum(v) ? v.type : Array.isArray(v) ? 'list' :
  isRange(v) ? 'range' : v === null ? 'NoneType' :
  typeof v === 'string' ? 'str' : typeof v === 'boolean' ? 'bool' : 'unknown';

class PythonFault extends Error {
  constructor(kind, name, line, message) {
    super(message); this.kind = kind; this.name = name; this.line = line;
  }
}
const fail = (name, line, message, kind = 'runtime') => {
  throw new PythonFault(kind, name, line, message);
};
const syntax = (line, message) => fail('SyntaxError', line, message, 'syntax');
const sizeFault = line => fail('SizeLimit', line,
  '資料太長了。請縮短文字、串列或 range()，每個序列最多 256 個項目，文字最多 4096 個字元。', 'limit');
function checkedNumber(value, type, line) {
  if (!Number.isFinite(value) || (type === 'int' && !Number.isSafeInteger(value)))
    fail('OverflowError', line, '數字超出這個入門練習的安全範圍，請用較小的數字。');
  return num(value, type);
}
function floatText(value) {
  if (Object.is(value, -0)) return '-0.0';
  const abs = Math.abs(value);
  let text = abs !== 0 && (abs < 0.0001 || abs >= 1e16)
    ? value.toExponential() : String(value);
  if (text.includes('e')) {
    const [mantissa, exponent] = text.split('e');
    const n = Number(exponent);
    return `${mantissa}e${n < 0 ? '-' : '+'}${String(Math.abs(n)).padStart(2, '0')}`;
  }
  return text.includes('.') ? text : `${text}.0`;
}
function quote(text) {
  // Python repr prefers double quotes if that avoids escaping single quotes.
  const q = text.includes("'") && !text.includes('"') ? '"' : "'";
  let result = q;
  for (const c of text) {
    const code = c.codePointAt(0);
    if (c === '\\' || c === q) result += '\\' + c;
    else if (c === '\n') result += '\\n';
    else if (c === '\r') result += '\\r';
    else if (c === '\t') result += '\\t';
    else if (code < 32 || (code >= 127 && code <= 159))
      result += '\\x' + code.toString(16).padStart(2, '0');
    else if (/\p{Z}|\p{Cf}|\p{Cs}/u.test(c) && c !== ' ')
      result += code <= 0xffff ? '\\u' + code.toString(16).padStart(4, '0')
        : '\\U' + code.toString(16).padStart(8, '0');
    else result += c;
  }
  return result + q;
}
function repr(v, seen = new Set(), depth = 0, budget = { chars: 0, nodes: 0 }) {
  if (++budget.nodes > 4096 || depth > LIMITS.depth)
    fail('SizeLimit', 1, '串列太大或巢狀太深，請使用較簡單的資料。', 'limit');
  const reserve = text => {
    budget.chars += text.length;
    if (budget.chars > LIMITS.valueChars)
      fail('SizeLimit', 1, '資料的顯示內容太長，請縮短文字或串列。', 'limit');
    return text;
  };
  if (typeof v === 'string') return reserve(quote(v));
  if (typeof v === 'boolean') return reserve(v ? 'True' : 'False');
  if (v === null) return reserve('None');
  if (isNum(v)) return reserve(v.type === 'float' ? floatText(v.value) : String(v.value));
  if (isRange(v)) return reserve(v.step === 1 ? `range(${v.start}, ${v.stop})`
    : `range(${v.start}, ${v.stop}, ${v.step})`);
  if (Array.isArray(v)) {
    if (seen.has(v)) return reserve('[...]');
    reserve('[]' + ', '.repeat(Math.max(0, v.length - 1)));
    seen.add(v);
    const text = '[' + v.map(x => repr(x, seen, depth + 1, budget)).join(', ') + ']';
    seen.delete(v); return text;
  }
  return 'None';
}
const display = v => typeof v === 'string' ? v : repr(v);
const truth = v => v === null ? false : numeric(v) ? numberOf(v) !== 0 :
  typeof v === 'string' || Array.isArray(v) ? v.length !== 0 :
  isRange(v) ? v.length !== 0 : false;

function tokenize(text, line) {
  const tokens = [];
  let i = 0;
  const push = (kind, value) => tokens.push({ kind, value });
  while (i < text.length) {
    const c = text[i];
    if (/\s/.test(c)) { i++; continue; }
    if (c === '#') break;
    if (c === "'" || c === '"') {
      const q = c; let value = ''; let closed = false; i++;
      while (i < text.length) {
        let ch = text[i++];
        if (ch === q) { closed = true; break; }
        if (ch === '\\') {
          if (i === text.length) syntax(line, '字串未完成，請檢查引號。');
          ch = text[i++];
          const escapes = { n: '\n', r: '\r', t: '\t', b: '\b', f: '\f',
            v: '\v', a: '\x07', '\\': '\\', "'": "'", '"': '"' };
          if (own(escapes, ch)) value += escapes[ch];
          else if ('xuU'.includes(ch)) {
            const count = ch === 'x' ? 2 : ch === 'u' ? 4 : 8;
            const digits = text.slice(i, i + count);
            if (digits.length !== count || !/^[0-9a-fA-F]+$/.test(digits))
              syntax(line, '字串的跳脫字元不完整，請檢查反斜線後的內容。');
            const code = parseInt(digits, 16);
            if (code > 0x10ffff) syntax(line, '字串的 Unicode 編碼超出範圍。');
            value += String.fromCodePoint(code); i += count;
          } else if (/[0-7]/.test(ch)) {
            let digits = ch;
            while (digits.length < 3 && /[0-7]/.test(text[i] || 'x')) digits += text[i++];
            value += String.fromCodePoint(parseInt(digits, 8));
          } else value += '\\' + ch;
        } else value += ch;
      }
      if (!closed) syntax(line, '字串未完成，請加上配對的引號。');
      if (Array.from(value).length > LIMITS.text) sizeFault(line);
      push('string', value); continue;
    }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(text[i + 1] || ''))) {
      const match = text.slice(i).match(/^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?/);
      const literal = match[0];
      if (/^0\d+$/.test(literal) && /[1-9]/.test(literal))
        syntax(line, '整數前面不可加多餘的 0；例如請寫 7，而不是 07。');
      const type = /[.eE]/.test(literal) ? 'float' : 'int';
      push('number', checkedNumber(Number(literal), type, line)); i += literal.length;
      continue;
    }
    if (/[A-Za-z_\p{L}]/u.test(c)) {
      let word = c; i++;
      while (i < text.length && /[A-Za-z_0-9\p{L}\p{M}]/u.test(text[i])) word += text[i++];
      push('name', word); continue;
    }
    const two = text.slice(i, i + 2);
    if (['==', '!=', '<=', '>=', '//'].includes(two)) { push('op', two); i += 2; continue; }
    if ('+-*/%<>=()[],:.'.includes(c)) { push('op', c); i++; continue; }
    syntax(line, `暫不支援「${c}」，請使用這關提供的 Python 指令。`);
  }
  tokens.push({ kind: 'end', value: '' });
  return tokens;
}

// Recursive-descent expression grammar; calls resolve only to the whitelist below.
class Expressions {
  constructor(tokens, line) { this.tokens = tokens; this.line = line; this.i = 0; this.depth = 0; }
  get token() { return this.tokens[this.i] || { kind: 'end', value: '' }; }
  at(v) { return this.token.value === v; }
  take(v) { if (this.at(v)) { this.i++; return true; } return false; }
  expect(v) { if (!this.take(v)) syntax(this.line, `這裏需要「${v}」，請檢查括號和標點。`); }
  parse() { return this.or(); }
  or() {
    let node = this.and();
    while (this.take('or')) node = { type: 'binary', op: 'or', a: node, b: this.and() };
    return node;
  }
  and() {
    let node = this.not();
    while (this.take('and')) node = { type: 'binary', op: 'and', a: node, b: this.not() };
    return node;
  }
  not() {
    if (++this.depth > LIMITS.depth) syntax(this.line, '運算式太複雜，請拆成幾行。');
    const node = this.take('not') ? { type: 'unary', op: 'not', a: this.not() } : this.compare();
    this.depth--; return node;
  }
  compare() {
    const values = [this.add()]; const ops = [];
    while (['==', '!=', '<', '>', '<=', '>='].includes(this.token.value)) {
      ops.push(this.token.value); this.i++; values.push(this.add());
    }
    return ops.length ? { type: 'compare', values, ops } : values[0];
  }
  add() {
    let node = this.multiply();
    while (['+', '-'].includes(this.token.value)) {
      const op = this.token.value; this.i++;
      node = { type: 'binary', op, a: node, b: this.multiply() };
    }
    return node;
  }
  multiply() {
    let node = this.unary();
    while (['*', '/', '//', '%'].includes(this.token.value)) {
      const op = this.token.value; this.i++;
      node = { type: 'binary', op, a: node, b: this.unary() };
    }
    return node;
  }
  unary() {
    if (++this.depth > LIMITS.depth) syntax(this.line, '運算式太複雜，請拆成幾行。');
    let node;
    if (this.at('+') || this.at('-')) {
      const op = this.token.value; this.i++; node = { type: 'unary', op, a: this.unary() };
    } else node = this.postfix();
    this.depth--; return node;
  }
  args(close) {
    const args = [];
    if (!this.at(close)) do {
      if (args.length >= LIMITS.sequence) sizeFault(this.line);
      args.push(this.parse());
    } while (this.take(',') && !this.at(close));
    this.expect(close); return args;
  }
  postfix() {
    let node = this.atom();
    while (this.at('(') || this.at('[') || this.at('.')) {
      if (this.take('(')) {
        if (node.type !== 'name') syntax(this.line, '這裏只可呼叫練習提供的函數。');
        node = { type: 'call', name: node.name, args: this.args(')') };
      } else if (this.take('[')) {
        const index = this.parse(); this.expect(']'); node = { type: 'index', a: node, index };
      } else {
        this.expect('.');
        if (!this.take('append')) syntax(this.line, '串列方法只支援 .append()。');
        this.expect('('); node = { type: 'append', a: node, args: this.args(')') };
      }
    }
    return node;
  }
  atom() {
    const token = this.token;
    if (token.kind === 'number' || token.kind === 'string') {
      this.i++; return { type: 'literal', value: token.value };
    }
    if (this.take('(')) { const node = this.parse(); this.expect(')'); return node; }
    if (this.take('[')) return { type: 'list', items: this.args(']') };
    if (token.kind === 'name' && !['and', 'or', 'not', 'in', 'if', 'elif', 'else', 'for', 'while', 'pass'].includes(token.value)) {
      this.i++;
      if (['True', 'False', 'None'].includes(token.value))
        return { type: 'literal', value: token.value === 'None' ? null : token.value === 'True' };
      return { type: 'name', name: token.value };
    }
    syntax(this.line, '這裏需要一個數字、字串、變數或運算式。');
  }
  end() { if (this.token.kind !== 'end') syntax(this.line, `「${this.token.value}」的位置不正確，請檢查這行指令。`); }
}
const reserved = new Set(['True', 'False', 'None', 'and', 'or', 'not', 'in', 'if', 'elif', 'else', 'for', 'while', 'pass']);
function parseProgram(source) {
  const lines = [];
  source.replace(/\r\n?/g, '\n').split('\n').forEach((raw, index) => {
    const prefix = raw.match(/^[ \t]*/)[0];
    let indent = 0;
    for (const c of prefix) indent = c === '\t' ? indent + (8 - indent % 8) : indent + 1;
    const tokens = tokenize(raw.slice(prefix.length), index + 1);
    if (tokens.length > 1) lines.push({ indent, tokens, line: index + 1 });
  });
  let cursor = 0;
  function body(parent, depth) {
    if (cursor >= lines.length || lines[cursor].indent <= parent.indent)
      syntax(parent.line, '冒號後面需要縮排的指令，請把下一行向右縮排。');
    return block(lines[cursor].indent, depth + 1);
  }
  function block(indent, depth = 0) {
    if (depth > LIMITS.depth) syntax(lines[cursor].line, '巢狀指令太多，請把程式簡化。');
    const result = [];
    while (cursor < lines.length && lines[cursor].indent >= indent) {
      const row = lines[cursor];
      if (row.indent !== indent) syntax(row.line, '縮排不一致，請對齊同一組的指令。');
      const p = new Expressions(row.tokens, row.line);
      const first = p.token.value;
      if (first === 'elif' || first === 'else') syntax(row.line, `${first} 必須緊接同一縮排的 if。`);
      if (first === 'if' || first === 'while' || first === 'for') {
        p.i++;
        let condition, name, iterable;
        if (first === 'for') {
          if (p.token.kind !== 'name' || reserved.has(p.token.value)) syntax(row.line, 'for 後面需要一個變數名稱。');
          name = p.token.value; p.i++; p.expect('in'); iterable = p.parse();
        } else condition = p.parse();
        if (!p.take(':')) syntax(row.line, `${first} 這行末尾漏了冒號「:」。`);
        p.end(); cursor++;
        const node = { type: first, line: row.line, condition, name, iterable, body: body(row, depth) };
        if (first === 'if') {
          node.branches = [{ line: row.line, condition, body: node.body }];
          while (cursor < lines.length && lines[cursor].indent === indent &&
            ['elif', 'else'].includes(lines[cursor].tokens[0].value)) {
            const next = lines[cursor]; const ep = new Expressions(next.tokens, next.line);
            const keyword = ep.token.value; ep.i++;
            const cond = keyword === 'elif' ? ep.parse() : null;
            if (!ep.take(':')) syntax(next.line, `${keyword} 這行末尾漏了冒號「:」。`);
            ep.end(); cursor++;
            node.branches.push({ line: next.line, condition: cond, body: body(next, depth) });
            if (keyword === 'else') break;
          }
        }
        result.push(node); continue;
      }
      let node;
      if (first === 'pass') { p.i++; node = { type: 'pass', line: row.line }; }
      else if (p.token.kind === 'name' && row.tokens[1]?.value === '=') {
        if (reserved.has(first)) syntax(row.line, '這個字是 Python 的保留字，不可用作變數名稱。');
        p.i += 2; node = { type: 'assign', name: first, value: p.parse(), line: row.line };
      } else node = { type: 'expression', value: p.parse(), line: row.line };
      p.end(); result.push(node); cursor++;
    }
    return result;
  }
  if (!lines.length) return [];
  if (lines[0].indent !== 0) syntax(lines[0].line, '第一行不需要縮排，請移除前面的空格。');
  return block(0);
}

/**
 * Execute the teaching subset, returning output, immutable-at-event trace snapshots,
 * and a structured error. Limits are enforced even when maxSteps is increased.
 * input() prompts appear only in trace; output contains print() results only.
 */
export function runProgram(source, inputs = [], options = {}) {
  const output = [], trace = [], vars = Object.create(null);
  let steps = 0, inputIndex = 0, currentLine = 1, maxSteps = 100;
  let traceChars = 0, outputChars = 0;
  const snapshot = (candidateName, candidateValue) => {
    const entries = Object.entries(vars);
    if (candidateName !== undefined) {
      const index = entries.findIndex(([key]) => key === candidateName);
      if (index < 0) entries.push([candidateName, candidateValue]);
      else entries[index] = [candidateName, candidateValue];
    }
    if (entries.length > LIMITS.variables)
      fail('SizeLimit', currentLine, '變數太多，這個練習最多使用 128 個變數。', 'limit');
    let chars = 0;
    return Object.fromEntries(entries.map(([key, value]) => {
      const text = repr(value); chars += key.length + text.length;
      if (chars > LIMITS.snapshotChars)
        fail('SizeLimit', currentLine, '變數資料太多，請縮短文字或串列。', 'limit');
      return [key, text];
    }));
  };
  const event = (line, kind, text, extra = {}) => {
    const copy = snapshot();
    const chars = text.length + Object.entries(copy).reduce((n, [k, v]) => n + k.length + v.length, 0);
    if (trace.length >= LIMITS.traceEvents || traceChars + chars > LIMITS.traceChars)
      fail('TraceLimit', line, '執行紀錄太多，已安全停止。請減少迴圈次數或資料大小。', 'limit');
    traceChars += chars;
    trace.push({ line, kind, text, vars: copy, ...extra });
  };
  const tick = line => {
    currentLine = line;
    if (++steps > maxSteps) fail('StepLimit', line,
      `程式超過 ${maxSteps} 個執行步驟，已安全停止。迴圈可能一直重複：請檢查 while 條件、變數更新或停止條件。`, 'limit');
  };
  const boundedText = (text, line) => {
    if (Array.from(text).length > LIMITS.text) sizeFault(line);
    return text;
  };
  const intValue = (v, line, context = '這個位置') => {
    if (!numeric(v) || (isNum(v) && v.type !== 'int'))
      fail('TypeError', line, `${context}需要整數，不能使用 ${typeOf(v)}。`);
    return numberOf(v);
  };
  const arity = (name, args, min, max, line) => {
    if (args.length < min || args.length > max) fail('TypeError', line,
      `${name}() 需要 ${min === max ? min : `${min} 至 ${max}`} 個參數；目前有 ${args.length} 個。`);
  };
  function equal(a, b, depth = 0) {
    if (numeric(a) && numeric(b)) return numberOf(a) === numberOf(b);
    if (a === b) return true;
    if (Array.isArray(a) && Array.isArray(b)) {
      if (depth > LIMITS.depth) fail('RecursionError', currentLine, '串列互相包含，無法比較；請使用簡單串列。');
      return a.length === b.length && a.every((x, i) => equal(x, b[i], depth + 1));
    }
    if (isRange(a) && isRange(b)) return a.length === b.length &&
      (a.length === 0 || (a.start === b.start && (a.length === 1 || a.step === b.step)));
    return false;
  }
  function compare(a, b, op, line) {
    if (op === '==') return equal(a, b);
    if (op === '!=') return !equal(a, b);
    let order;
    if (numeric(a) && numeric(b)) order = numberOf(a) < numberOf(b) ? -1 : numberOf(a) > numberOf(b) ? 1 : 0;
    else if (typeof a === 'string' && typeof b === 'string') {
      const ac = Array.from(a, c => c.codePointAt(0)), bc = Array.from(b, c => c.codePointAt(0));
      let i = 0; while (i < ac.length && i < bc.length && ac[i] === bc[i]) i++;
      order = i === Math.min(ac.length, bc.length) ? Math.sign(ac.length - bc.length) : Math.sign(ac[i] - bc[i]);
    } else if (Array.isArray(a) && Array.isArray(b)) {
      let i = 0; while (i < a.length && i < b.length && equal(a[i], b[i])) i++;
      if (i === Math.min(a.length, b.length)) order = Math.sign(a.length - b.length);
      else order = compare(a[i], b[i], '<', line) ? -1 : 1;
    } else fail('TypeError', line, `不能比較 ${typeOf(a)} 和 ${typeOf(b)} 的大小，請先確認資料型別。`);
    return op === '<' ? order < 0 : op === '>' ? order > 0 : op === '<=' ? order <= 0 : order >= 0;
  }
  function binary(a, b, op, line) {
    if (op === '+' && typeof a === 'string' && typeof b === 'string') return boundedText(a + b, line);
    if (op === '+' && Array.isArray(a) && Array.isArray(b)) {
      if (a.length + b.length > LIMITS.sequence) sizeFault(line);
      return [...a, ...b];
    }
    if (op === '*' && ((typeof a === 'string' || Array.isArray(a)) && numeric(b) ||
      (typeof b === 'string' || Array.isArray(b)) && numeric(a))) {
      const seq = typeof a === 'string' || Array.isArray(a) ? a : b;
      const count = Math.max(0, intValue(seq === a ? b : a, line, '重複次數'));
      const length = typeof seq === 'string' ? Array.from(seq).length : seq.length;
      if (length * count > (typeof seq === 'string' ? LIMITS.text : LIMITS.sequence)) sizeFault(line);
      if (!length || !count) return typeof seq === 'string' ? '' : [];
      return typeof seq === 'string' ? seq.repeat(count) : Array.from({ length: count }, () => seq).flat();
    }
    if (!numeric(a) || !numeric(b)) fail('TypeError', line,
      `「${op}」不能用於 ${typeOf(a)} 和 ${typeOf(b)}。文字與數字不同，請按需要用 int() 或 str() 轉換。`);
    const x = numberOf(a), y = numberOf(b);
    const type = op === '/' || (isNum(a) && a.type === 'float') || (isNum(b) && b.type === 'float') ? 'float' : 'int';
    if (['/', '//', '%'].includes(op) && y === 0)
      fail('ZeroDivisionError', line, '不能除以 0，請檢查除數或輸入的數字。');
    let value;
    if (op === '+') value = x + y;
    else if (op === '-') value = x - y;
    else if (op === '*') value = x * y;
    else if (op === '/') value = x / y;
    else if (op === '//') {
      let mod = x % y;
      let quotient = (x - mod) / y;
      if (mod !== 0 && Math.sign(mod) !== Math.sign(y)) {
        mod += y; quotient--;
      }
      value = Math.floor(quotient);
      if (quotient - value > 0.5) value++;
      if (value === 0 && type === 'float') value = (x / y) < 0 || Object.is(x / y, -0) ? -0 : 0;
    } else {
      value = x % y;
      if (value !== 0 && Math.sign(value) !== Math.sign(y)) value += y;
      if (value === 0 && type === 'float') value = y < 0 ? -0 : 0;
    }
    return checkedNumber(value, type, line);
  }
  function call(name, args, line) {
    if (own(vars, name)) fail('TypeError', line, `「${name}」現在是 ${typeOf(vars[name])}，不是可呼叫的函數。`);
    if (name === 'input') {
      arity(name, args, 0, 1, line);
      if (inputIndex >= inputs.length) fail('EOFError', line, '沒有更多輸入了，請先填好這行需要的答案。');
      const value = inputs[inputIndex++];
      event(line, 'input', `輸入提示：${quote(args.length ? display(args[0]) : '')}；收到：${repr(value)}`);
      return value;
    }
    if (name === 'print') {
      const text = boundedText(args.map(display).join(' '), line);
      if (outputChars + text.length > LIMITS.outputChars || output.length >= 512)
        fail('OutputLimit', line, '顯示內容太多，已安全停止。請減少 print() 或迴圈次數。', 'limit');
      event(line, 'output', `顯示：${text}`, { added: text });
      outputChars += text.length; output.push(text); return null;
    }
    if (name === 'int') {
      arity(name, args, 0, 1, line); const v = args.length ? args[0] : num(0);
      if (numeric(v)) return checkedNumber(Math.trunc(numberOf(v)), 'int', line);
      if (typeof v !== 'string') fail('TypeError', line, `int() 不能把 ${typeOf(v)} 轉成整數。`);
      const text = v.trim();
      if (!/^[+-]?\p{Nd}(?:_?\p{Nd})*$/u.test(text))
        fail('ValueError', line, `int() 無法把 ${repr(v)} 轉成整數。請輸入整數文字，例如 0、7 或 -3；不要輸入小數或其他文字。`);
      // Unicode decimal-digit runs consist of groups of ten (including fullwidth digits).
      const decimal = Array.from(text, c => {
        if (!/\p{Nd}/u.test(c)) return c === '_' ? '' : c;
        const code = c.codePointAt(0); let start = code;
        while (start > 0 && /\p{Nd}/u.test(String.fromCodePoint(start - 1))) start--;
        return String((code - start) % 10);
      }).join('');
      return checkedNumber(Number(decimal), 'int', line);
    }
    if (name === 'str') { arity(name, args, 0, 1, line); return boundedText(args.length ? display(args[0]) : '', line); }
    if (name === 'bool') { arity(name, args, 0, 1, line); return args.length ? truth(args[0]) : false; }
    if (name === 'float') {
      arity(name, args, 0, 1, line); const v = args.length ? args[0] : num(0);
      if (numeric(v)) return checkedNumber(numberOf(v), 'float', line);
      if (typeof v !== 'string') fail('TypeError', line, `float() 不能把 ${typeOf(v)} 轉成小數。`);
      const text = v.trim();
      if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(text))
        fail('ValueError', line, `float() 無法把 ${repr(v)} 轉成小數，請輸入數字文字。`);
      return checkedNumber(Number(text), 'float', line);
    }
    if (name === 'len') {
      arity(name, args, 1, 1, line); const v = args[0];
      if (typeof v === 'string') return num(Array.from(v).length);
      if (Array.isArray(v) || isRange(v)) return num(v.length);
      fail('TypeError', line, `len() 需要字串或序列，不能計算 ${typeOf(v)} 的長度。`);
    }
    if (name === 'range') {
      arity(name, args, 1, 3, line);
      const numbers = args.map(v => intValue(v, line, 'range() 的參數'));
      const start = numbers.length === 1 ? 0 : numbers[0];
      const stop = numbers.length === 1 ? numbers[0] : numbers[1];
      const step = numbers.length === 3 ? numbers[2] : 1;
      if (step === 0) fail('ValueError', line, 'range() 的步幅不能是 0，請用 1、-1 或其他非零整數。');
      const length = Math.max(0, Math.ceil((stop - start) / step));
      if (length > LIMITS.sequence) sizeFault(line);
      return { type: 'range', start, stop, step, length };
    }
    fail('NameError', line, `找不到函數「${name}」。這個練習只支援 input、print、int、str、float、bool、len 和 range。`);
  }
  function evaluate(node, line, depth = 0) {
    if (depth > LIMITS.depth) fail('ExpressionLimit', line, '運算式太複雜，請拆成幾行。', 'limit');
    const ev = n => evaluate(n, line, depth + 1);
    if (node.type === 'literal') return node.value;
    if (node.type === 'name') {
      if (!own(vars, node.name)) fail('NameError', line, `變數「${node.name}」還未有值，請先賦值並檢查拼字。`);
      return vars[node.name];
    }
    if (node.type === 'list') return node.items.map(ev);
    if (node.type === 'call') return call(node.name, node.args.map(ev), line);
    if (node.type === 'unary') {
      const a = ev(node.a);
      if (node.op === 'not') return !truth(a);
      if (!numeric(a)) fail('TypeError', line, `「${node.op}」需要數字，不能用於 ${typeOf(a)}。`);
      return checkedNumber(node.op === '-' ? -numberOf(a) : numberOf(a), isNum(a) ? a.type : 'int', line);
    }
    if (node.type === 'binary') {
      const a = ev(node.a);
      if (node.op === 'and') return truth(a) ? ev(node.b) : a;
      if (node.op === 'or') return truth(a) ? a : ev(node.b);
      return binary(a, ev(node.b), node.op, line);
    }
    if (node.type === 'compare') {
      let a = ev(node.values[0]);
      for (let i = 0; i < node.ops.length; i++) {
        const b = ev(node.values[i + 1]);
        if (!compare(a, b, node.ops[i], line)) return false;
        a = b;
      }
      return true;
    }
    if (node.type === 'index') {
      const a = ev(node.a), index = intValue(ev(node.index), line, '索引');
      if (!(typeof a === 'string' || Array.isArray(a) || isRange(a)))
        fail('TypeError', line, `${typeOf(a)} 不是序列，不能使用方括號索引。`);
      const seq = typeof a === 'string' ? Array.from(a) : a;
      const i = index < 0 ? seq.length + index : index;
      if (i < 0 || i >= seq.length) fail('IndexError', line,
        `索引 ${index} 超出範圍。這個序列有 ${seq.length} 個項目；索引由 0 開始。`);
      return isRange(a) ? checkedNumber(a.start + i * a.step, 'int', line) : seq[i];
    }
    if (node.type === 'append') {
      const a = ev(node.a), args = node.args.map(ev);
      if (!Array.isArray(a)) fail('AttributeError', line, `.append() 只可用於串列，這裏是 ${typeOf(a)}。`);
      arity('append', args, 1, 1, line);
      if (a.length >= LIMITS.sequence) sizeFault(line);
      a.push(args[0]);
      try { repr(a); snapshot(); }
      catch (error) { a.pop(); throw error; }
      event(line, 'list', `串列加入 ${repr(args[0])}，現在是 ${repr(a)}。`); return null;
    }
    fail('SyntaxError', line, '這個運算式暫未支援。', 'syntax');
  }
  function execute(statements) {
    for (const node of statements) {
      tick(node.line);
      if (node.type === 'assign') {
        const value = evaluate(node.value, node.line);
        snapshot(node.name, value); vars[node.name] = value;
        event(node.line, 'assign', `${node.name} = ${repr(value)}`);
      } else if (node.type === 'expression') evaluate(node.value, node.line);
      else if (node.type === 'pass') event(node.line, 'note', 'pass：這一行不做任何操作。');
      else if (node.type === 'if') {
        for (let i = 0; i < node.branches.length; i++) {
          const branch = node.branches[i];
          if (i > 0) tick(branch.line);
          const condition = branch.condition === null ? true : truth(evaluate(branch.condition, branch.line));
          event(branch.line, 'condition', branch.condition === null ? 'else：執行其餘情況。' :
            `條件結果是 ${condition ? 'True' : 'False'}。`, { condition });
          if (condition) { execute(branch.body); break; }
        }
      } else if (node.type === 'while') {
        let round = 0;
        while (true) {
          tick(node.line);
          const condition = truth(evaluate(node.condition, node.line));
          event(node.line, 'condition', `while 條件是 ${condition ? 'True，繼續迴圈' : 'False，離開迴圈'}。`,
            { condition, round: condition ? round + 1 : round });
          if (!condition) break;
          round++; execute(node.body);
        }
      } else if (node.type === 'for') {
        const seq = evaluate(node.iterable, node.line);
        if (!(Array.isArray(seq) || typeof seq === 'string' || isRange(seq)))
          fail('TypeError', node.line, `for 需要序列，不能逐項讀取 ${typeOf(seq)}。`);
        const values = typeof seq === 'string' ? Array.from(seq) : seq;
        let round = 0;
        // Lists are intentionally read live, like Python (append still has a size cap).
        for (let i = 0; i < values.length; i++) {
          tick(node.line); round++;
          const value = isRange(values) ? checkedNumber(values.start + i * values.step, 'int', node.line) : values[i];
          snapshot(node.name, value); vars[node.name] = value;
          event(node.line, 'iteration', `for 第 ${round} 次：${node.name} = ${repr(vars[node.name])}`, { round });
          execute(node.body);
        }
        event(node.line, 'note', `for 迴圈已完成，共執行 ${round} 次。`, { round });
      }
    }
  }
  try {
    if (typeof source !== 'string') syntax(1, '程式必須是文字。');
    if (source.length > LIMITS.source) fail('SourceLimit', 1, '程式太長了，請只執行這關的短程式。', 'limit');
    if (!Array.isArray(inputs))
      fail('TypeError', 1, '輸入資料必須是一組文字答案。');
    if (inputs.length > LIMITS.inputs)
      fail('InputLimit', 1, '輸入資料太長或太多，請縮短答案。', 'limit');
    if (Array.from(inputs).some(x => typeof x !== 'string'))
      fail('TypeError', 1, '輸入資料必須是一組文字答案。');
    if (inputs.some(x => x.length > LIMITS.input))
      fail('InputLimit', 1, '輸入資料太長或太多，請縮短答案。', 'limit');
    const requested = options?.maxSteps ?? 100;
    if (!Number.isFinite(requested) || requested < 1 || !Number.isInteger(requested))
      fail('ValueError', 1, 'maxSteps 必須是正整數。');
    maxSteps = Math.min(requested, LIMITS.steps);
    const program = parseProgram(source);
    execute(program);
    event(program.length ? program[program.length - 1].line : 1, 'stop', '程式執行完成。');
    return { output, trace, error: null };
  } catch (error) {
    const result = error instanceof PythonFault ? {
      kind: error.kind, name: error.name,
      line: error.name === 'SizeLimit' && error.line === 1 ? currentLine : error.line,
      message: error.message
    } : { kind: 'runtime', name: 'InterpreterError', line: currentLine,
      message: '這段程式超出入門練習支援的範圍，請使用這關提供的指令。' };
    // Reserve one final stop record even when the normal trace budget is exhausted.
    trace.push({ line: result.line, kind: 'stop', text: result.message, vars: snapshot() });
    return { output, trace, error: result };
  }
}
