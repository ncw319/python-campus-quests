import { icon, safe, syntax } from './ui.mjs';
import { MODE, MODES, earned, expand, PREDICT_LIMIT, TEXT_LIMIT } from './exercises.mjs';

export function modeRail(state, level) {
  return `<nav class="practice-rail" aria-label="本課練習">${MODES.map((mode, index) => {
    const done = earned(state, level.id, mode.id);
    const selected = state.mode === mode.id;
    return `<button class="practice-tab${selected ? ' practice-active' : ''}${done ? ' practice-done' : ''}" type="button" data-action="mode-${mode.id}" data-key="mode-${mode.id}" aria-pressed="${selected}"><span class="practice-symbol">${icon(mode.icon)}</span><span class="practice-label"><span class="practice-role">${String(index + 1).padStart(2, '0')} · ${mode.role}</span><strong>${mode.name}</strong></span>${done ? `<span class="practice-tick" title="已完成">${icon('check')}<span class="sr-only">已完成</span></span>` : ''}</button>`;
  }).join('')}</nav>`;
}

export function windowTop(id, mode) {
  return `<div class="window-top"><div class="window-identity"><span class="window-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="window-filename">mission_${id}${mode === 'repair' ? '' : '_' + mode}.py</span></div><span class="window-language">Python</span></div>`;
}

export function lineNumbers(length, first = 1) {
  return Array.from({ length }, (_, index) => String(first + index)).join('\n');
}

export function displayCode(source, current = -1) {
  return source.split('\n').map((line, index) => `<div class="code-line${current === index + 1 ? ' line-current' : ''}" data-line="${index + 1}"><span class="line-number" aria-hidden="true">${index + 1}</span><code>${syntax(line) || ' '}</code></div>`).join('');
}

function tools(item, edit, resetLabel) {
  return `<div class="option-area exercise-tools"><div class="editor-tools"><button class="text-button hint-button" type="button" data-action="hint" data-key="hint" aria-expanded="${edit.hint}">${icon('bulb')} ${edit.hint ? '收起提示' : '查看提示'}</button><button class="text-button" type="button" data-action="again" data-key="again">${icon('reset')} ${resetLabel}</button></div>${edit.hint ? `<div class="hint-note">${safe(item.hint)}</div>` : ''}</div>`;
}

function sortEditor(item, edit, result, sample) {
  const prefix = expand(item.prefix, sample);
  const shift = prefix ? prefix.split('\n').length : 0;
  const current = edit.panel === 'trace' ? result?.trace[edit.traceAt]?.line : result?.error?.line;
  return `<div class="exercise-editor-body">
    ${prefix ? `<div class="fixed-code-label">已提供的程式碼 · 不參與排序</div><div class="code-inner fixed-code" tabindex="0" aria-label="已提供的程式碼">${displayCode(prefix, current)}</div>` : ''}
    <p class="editor-instruction">拖放程式行，或按上、下箭頭調整次序。行內縮排已保留。</p>
    <ol class="sort-rows" aria-label="可排序的程式行">${edit.order.map((rowId, index) => {
      const line = shift + index + 1;
      const code = expand(item.rows[rowId], sample);
      return `<li class="sort-row${line === current ? ' sort-highlight' : ''}" data-sort-row="${rowId}" draggable="true"><span class="sort-grip" aria-hidden="true">${icon('grip')}</span><span class="sort-line-num">${line}</span><code>${syntax(code)}</code><span class="sort-buttons"><button type="button" data-action="sort-up-${rowId}" data-key="move-up-${rowId}" aria-label="上移第 ${line} 行" ${index === 0 ? 'disabled' : ''}>${icon('up')}</button><button type="button" data-action="sort-down-${rowId}" data-key="move-down-${rowId}" aria-label="下移第 ${line} 行" ${index === edit.order.length - 1 ? 'disabled' : ''}>${icon('down')}</button></span></li>`;
    }).join('')}</ol>
  </div>${tools(item, edit, '重設排序')}`;
}

function predictEditor(item, edit, result, sample) {
  const shownLine = edit.panel === 'trace' ? result?.trace[edit.traceAt]?.line : undefined;
  const expectsValue = sample.ask === 'variable';
  const prompt = expectsValue ? '請鍵入變量值。' : '每行填寫一項輸出，不用寫輸入提示。';
  return `<div class="code-inner predict-source" tabindex="0" aria-label="要閱讀的 Python 程式碼">${displayCode(expand(item.source, sample), shownLine)}</div>
    <div class="prediction-answer"><label for="prediction">${safe(sample.question)}</label><p id="predict-guide">${prompt}</p><textarea id="prediction" data-typed="predict" data-key="prediction" aria-describedby="predict-guide" spellcheck="false" autocapitalize="off" autocomplete="off" rows="${expectsValue ? 2 : 3}" maxlength="${PREDICT_LIMIT}" placeholder="${expectsValue ? '鍵入預測值' : '鍵入預測輸出'}">\n${safe(edit.answers[edit.test])}</textarea></div>
    ${tools(item, edit, '清除本練習')}`;
}

function writeEditor(item, edit, result, sample) {
  const prefix = expand(item.prefix, sample);
  const first = prefix ? prefix.split('\n').length + 1 : 1;
  const line = edit.panel === 'trace' ? result?.trace[edit.traceAt]?.line : result?.error?.line;
  const located = result?.code.split('\n')[line - 1];
  return `<div class="exercise-editor-body">
    ${prefix ? `<div class="fixed-code-label">已提供的程式碼 · 無須重寫</div><div class="code-inner fixed-code" tabindex="0" aria-label="已提供的程式碼">${displayCode(prefix, line)}</div>` : ''}
    <div class="write-label"><label for="code-draft">你的 Python 程式</label><div><button type="button" class="text-button" data-ui="outdent" data-key="outdent">減少縮排</button><button type="button" class="text-button" data-ui="indent" data-key="indent">${icon('indent')} 縮排四格</button></div></div>
    <div class="write-area"><pre class="write-gutter" aria-hidden="true" data-first="${first}">${lineNumbers(edit.text.split('\n').length, first)}</pre><textarea id="code-draft" data-key="code-draft" data-typed="write" aria-describedby="write-guide" spellcheck="false" autocapitalize="off" autocomplete="off" wrap="off" rows="${item.starter?.split('\n').length > 6 ? 10 : 7}" maxlength="${TEXT_LIMIT}" placeholder="在此鍵入程式">\n${safe(edit.text)}</textarea></div>
    <p class="editor-instruction write-guide" id="write-guide">按 Enter 可沿用縮排。用半形符號，程式只在此頁執行。</p>
    ${line && located !== undefined && (edit.panel === 'trace' || result?.error) ? `<div class="write-location"><span>第 ${line} 行</span><code>${syntax(located.trim()) || '（空行）'}</code></div>` : ''}
  </div>${tools(item, edit, '還原起始程式')}`;
}

export function activityEditor(level, item, state, result) {
  const { mode, edit } = state;
  const sample = item.cases[edit.test];
  const body = mode === 'sort' ? sortEditor(item, edit, result, sample) : mode === 'predict' ? predictEditor(item, edit, result, sample) : writeEditor(item, edit, result, sample);
  return `<section class="panel editor-panel activity-editor" aria-label="${MODE[mode].name}">${windowTop(level.id, mode)}${body}</section>`;
}
