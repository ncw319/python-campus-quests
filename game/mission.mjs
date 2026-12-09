import { icon, safe, syntax } from './ui.mjs';
import { canRun } from './rules.mjs';
import { modeRail, activityEditor, windowTop } from './activities.mjs';
import { MODES, MODE, TOTAL, exercise, earned, lessonCount, literal, pendingMode } from './exercises.mjs';
import { assetUrl } from './campus-config.mjs';

const eventNames = {
  assign: '更新變量', input: '讀取輸入', output: '顯示輸出', condition: '檢查條件',
  iteration: '執行迴圈', stop: '執行狀態', list: '更新列表', note: '執行步驟',
};

function gap(level, edit, id, line) {
  const slot = level.slots.find(item => item.id === id);
  const index = level.slots.indexOf(slot) + 1;
  const value = slot.options[edit.selection[id]];
  return `<button class="code-gap${edit.slot === id ? ' gap-active' : ''}${value ? ' gap-filled' : ''}" type="button" data-action="slot-${id}" data-key="slot-${id}-${line}" aria-pressed="${edit.slot === id}" aria-label="空格 ${index}：${safe(slot.label)}${value ? `，${safe(value.label ?? value.code)}` : '，未填寫'}">${value ? syntax(value.code || '∅') : `<span>${index}</span> 選擇片段`}</button>`;
}

function codeLines(level, edit, result) {
  const selectedLine = edit.panel === 'trace' ? result?.trace[edit.traceAt]?.line : result?.error?.line;
  return level.source.split('\n').map((line, index) => {
    let html = '', end = 0;
    for (const match of line.matchAll(/\{\{(@?)(\w+)\}\}/g)) {
      html += syntax(line.slice(end, match.index));
      html += match[1] ? syntax(literal(level.cases[edit.test].data[match[2]])) : gap(level, edit, match[2], index + 1);
      end = match.index + match[0].length;
    }
    html += syntax(line.slice(end));
    return `<div class="code-line${selectedLine === index + 1 ? ' line-current' : ''}" data-line="${index + 1}"${selectedLine === index + 1 && edit.panel === 'trace' ? ' aria-current="step"' : ''}><span class="line-number" aria-hidden="true">${index + 1}</span><code>${html || ' '}</code></div>`;
  }).join('');
}

function editor(level, edit, result) {
  const slot = level.slots.find(item => item.id === edit.slot);
  const number = level.slots.indexOf(slot) + 1;
  const filled = level.slots.filter(item => Number.isInteger(edit.selection[item.id])).length;
  return `<section class="panel editor-panel" aria-label="修補程式">
    ${windowTop(level.id, 'repair')}
    <div class="code-inner" tabindex="0" aria-label="Python 程式碼">${codeLines(level, edit, result)}</div>
    <div class="option-area">
      <div class="option-head"><strong><span class="option-number">${number}</span> ${safe(slot.label)}</strong><span>已填寫 ${filled} / ${level.slots.length}</span></div>
      <div class="options" role="group" aria-label="空格 ${number} 的選項">${slot.options.map((option, index) => `<button class="option${edit.selection[slot.id] === index ? ' option-selected' : ''}" type="button" data-action="option-${index}" data-key="option-${index}" aria-pressed="${edit.selection[slot.id] === index}"><span class="option-letter" aria-hidden="true">${'ABCD'[index]}</span><code>${safe(option.label ?? option.code)}</code></button>`).join('')}</div>
      <div class="editor-tools"><button class="text-button hint-button" type="button" data-action="hint" data-key="hint" aria-expanded="${edit.hint}">${icon('bulb')} ${edit.hint ? '收起提示' : '查看提示'}</button><button class="text-button" type="button" data-action="again" data-key="again">${icon('reset')} 重新填寫</button></div>
      ${edit.hint ? `<div class="hint-note">${safe(level.hint)}</div>` : ''}
    </div>
  </section>`;
}

function testTabs(item, edit, mode) {
  const name = mode === 'predict' ? '題目' : '測試';
  return `<div class="cases" style="--case-count:${item.cases.length}" role="group" aria-label="選擇${name}">${item.cases.map((sample, index) => {
    const didRun = edit.results[index];
    return `<button class="case-button${edit.test === index ? ' is-active' : ''}" type="button" aria-pressed="${edit.test === index}" data-action="case-${index}" data-key="case-${index}" aria-label="${name} ${index + 1}：${safe(sample.label)}${didRun ? didRun.pass ? '，已通過' : '，未通過' : '，未作答'}"><span>${name} ${index + 1}</span>${didRun ? icon(didRun.pass ? 'check' : 'warning', didRun.pass ? 'case-pass' : 'case-fail') : '<i class="case-dot" aria-hidden="true"></i>'}</button>`;
  }).join('')}</div>`;
}

function outputBlock(lines, empty = '沒有輸出') {
  return lines.length ? `<pre class="output-code" tabindex="0">${safe(lines.join('\n'))}</pre>` : `<span class="output-empty">${safe(empty)}</span>`;
}

function feedback(result, isPrediction = false) {
  if (!result) return '';
  const title = result.pass ? (isPrediction ? '預測正確' : '測試通過') : result.error?.kind === 'syntax' ? '語法錯誤' : result.error?.kind === 'runtime' ? '執行時錯誤' : result.error?.kind === 'limit' ? '已停止執行' : isPrediction ? '預測有出入' : '輸出不符';
  return `<div class="feedback ${result.pass ? 'pass' : 'fail'}" data-ga-feedback>${icon(result.pass ? 'check' : 'warning')}<div><strong>${title}${result.error ? ` <code>${safe(result.error.name)}</code>` : ''}</strong><p>${safe(result.feedback)}</p></div></div>`;
}

function output(sample, result, mode) {
  if (mode === 'predict') {
    if (!result) return `<div class="screen-body empty-trace">${icon('info')} 先寫下你的預測。提交後，這裏會顯示實際結果。</div>`;
    const value = sample.ask === 'variable';
    return `<div class="screen-body"><div class="output-panes"><div class="output-pane"><h3>你的預測</h3>${outputBlock(result.response, value ? '沒有填寫' : '沒有輸出')}</div><div class="output-pane"><h3>${value ? '實際變量值' : '實際輸出'}</h3>${outputBlock(result.actual, value ? '沒有變量值' : '沒有輸出')}</div></div>${feedback(result, true)}</div>`;
  }
  return `<div class="screen-body">
    <div class="output-panes"><div class="output-pane"><h3>預期輸出</h3>${outputBlock(sample.expected)}</div><div class="output-pane"><h3>實際輸出</h3>${result ? outputBlock(result.output) : '<span class="output-empty">等候執行</span>'}</div></div>
    ${feedback(result)}
  </div>`;
}

function trace(edit, result, mode) {
  if (!result) return `<div class="screen-body empty-trace">${mode === 'predict' ? '先提交預測，即可逐步查看程式。' : '先執行本項測試，即可逐步查看程式。'}</div>`;
  if (!result.trace.length || (result.error?.kind === 'syntax' && result.trace.every(step => step.kind === 'stop'))) return `<div class="screen-body empty-trace"><p>程式未能開始執行，沒有追蹤步驟。</p>${feedback(result)}</div>`;
  const at = edit.traceAt;
  const event = result.trace[at];
  const vars = Object.entries(event.vars);
  const lines = result.trace.slice(0, at + 1).filter(item => item.kind === 'output').map(item => item.added);
  const round = Number.isInteger(event.round) && event.round > 0 ? ` · 第 ${event.round} 輪` : '';
  return `<div class="screen-body trace-body">
    <div class="trace-heading"><span>第 ${event.line} 行 · ${eventNames[event.kind] ?? '執行步驟'}${round}</span>${typeof event.condition !== 'boolean' ? '' : `<strong class="condition-pill${event.condition ? '' : ' condition-false'}">${event.condition ? '成立' : '不成立'}</strong>`}</div>
    <p class="trace-message">${safe(event.text)}</p>
    <div class="trace-state"><div><h3>此步的變量</h3>${vars.length ? `<dl class="trace-vars">${vars.map(([key, value]) => `<div><dt>${safe(key)}</dt><dd>${safe(value)}</dd></div>`).join('')}</dl>` : '<span class="output-empty">尚未設定</span>'}</div><div><h3>累計輸出</h3>${outputBlock(lines)}</div></div>
    <div class="trace-actions"><button type="button" class="icon-button" data-action="trace-start" data-key="trace-start" ${at === 0 ? 'disabled' : ''} aria-label="回到第一步">${icon('reset')}</button><button type="button" class="icon-button" data-action="trace-prev" data-key="trace-prev" ${at === 0 ? 'disabled' : ''} aria-label="上一步">${icon('left')}</button><span>步驟 ${at + 1} / ${result.trace.length}</span><button type="button" class="secondary trace-next" data-action="trace-next" data-key="trace-next" ${at === result.trace.length - 1 ? 'disabled' : ''}>下一步 ${icon('right')}</button></div>
    ${result.error && at === result.trace.length - 1 ? feedback(result) : ''}
  </div>`;
}

export function testPanel(item, state) {
  const { edit, mode } = state;
  const prediction = mode === 'predict';
  const all = mode === 'write' || mode === 'sort';
  const sample = item.cases[edit.test];
  const result = edit.results[edit.test];
  const ready = canRun(state, item);
  return `<section class="panel test-panel" aria-labelledby="test-title">
    <div class="test-header"><span class="test-icon">${icon(prediction ? 'chart' : 'terminal')}</span><div><h2 id="test-title">${prediction ? '預測工作台' : '測試工作台'}</h2><p>${prediction ? '先預測，再執行程式驗證' : '以多組資料檢查程式'}</p></div></div>
    ${testTabs(item, edit, mode)}
    <div class="test-input"><div><span>${safe(sample.label)}</span><strong>${safe(sample.detail)}</strong></div><button class="primary run-button" type="button" data-action="run" data-key="run" ${ready ? '' : 'disabled aria-describedby="run-help"'}>${icon(prediction ? 'check' : 'play')}${prediction ? '提交預測' : '執行測試'}</button></div>
    ${ready ? '' : `<p class="run-help" id="run-help">${prediction ? '鍵入預測後即可提交。' : mode === 'write' ? '先鍵入程式，即可執行。' : '填妥所有空格後，即可執行。'}</p>`}
    ${all ? `<div class="run-all-row"><button class="text-button" type="button" data-action="run-all" data-key="run-all" ${ready ? '' : 'disabled'}>${icon('check')} 執行全部測試</button></div>` : ''}
    <div class="screen-tabs" role="group" aria-label="測試結果視圖"><button type="button" data-action="view-output" data-key="view-output" aria-pressed="${edit.panel === 'output'}">${icon('terminal')} ${prediction ? '預測比較' : '輸出比較'}</button><button type="button" data-action="view-trace" data-key="view-trace" aria-pressed="${edit.panel === 'trace'}">${icon('chart')} 逐步追蹤</button></div>
    ${edit.panel === 'trace' ? trace(edit, result, mode) : output(sample, result, mode)}
  </section>`;
}

function station(level, count) {
  const shop = level.icon === 'shop' || level.id === '09';
  return `<aside class="station" data-tone="${safe(level.tone)}" aria-label="本課進度">
    ${shop ? `<img src="${assetUrl('shop.webp')}" referrerpolicy="no-referrer" alt="" width="880" height="495">` : `<div class="station-emblem">${icon(level.icon)}</div>`}
    <div class="station-content"><span class="station-label">本課練習進度</span><strong>${count === MODES.length ? safe(level.effect) : count ? '逐步修復中' : '等候修復'}</strong><div class="station-meter" aria-label="已完成 ${count} 個練習">${MODES.map((_, index) => `<i class="${count > index ? 'lit' : ''}"></i>`).join('')} <span>${count} / ${MODES.length}</span></div></div>
  </aside>`;
}

export function exerciseSuccess(state, level, levels) {
  if (!state.edit.results.every(result => result?.pass)) return '';
  const nextMode = MODES.find(mode => !earned(state, level.id, mode.id));
  const nextLevel = levels.find(candidate => lessonCount(state, candidate.id) < MODES.length);
  const action = state.completed.length === TOTAL ? 'finish' : nextMode ? `mode-${nextMode.id}` : nextLevel ? `level-${nextLevel.id}-${pendingMode(state, nextLevel.id)}` : 'home';
  const actionTitle = state.completed.length === TOTAL ? '查看完成記錄' : nextMode ? `前往${nextMode.name}` : nextLevel ? '前往下一個未完成任務' : '返回任務地圖';
  const title = state.mode === 'predict' ? '兩項預測均正確' : '全部測試已通過';
  const description = state.mode === 'repair' ? level.success : nextMode ? '這個練習已完成。' : '本課四個練習已完成。';
  return `<div class="success-banner" data-ga-feedback>${icon('award')}<div><strong>${title}</strong><p>${safe(description)}</p></div><button class="secondary" type="button" data-action="${action}" data-key="next-practice">${actionTitle}${icon('right')}</button></div>`;
}

export function mission(state, level, levels) {
  const { edit, mode } = state;
  const item = exercise(level, mode);
  const result = edit.results[edit.test];
  const count = lessonCount(state, level.id);
  const modeLabel = MODE[mode];
  return `<main class="wrap mission-main" id="main" tabindex="-1">
    <nav class="breadcrumb" aria-label="目前位置"><button class="text-button" type="button" data-action="home" data-key="back">${icon('left')} 任務地圖</button><span class="breadcrumb-divider">/</span><span>${level.id <= '08' ? `第 ${level.id} 課` : '整合挑戰'}</span></nav>
    <section class="mission-intro" aria-labelledby="mission-title">
      <div class="intro-copy"><div class="intro-tags"><span class="topic-chip">${safe(level.topic)}</span><span class="page-chip">${icon('book')} 教材 ${safe(level.pages)}</span></div><h1 id="mission-title">${safe(level.name)}</h1><p>${safe(level.story)}</p></div>
      ${station(level, count)}
    </section>
    ${modeRail(state, level)}
    <section class="exercise-intro" aria-labelledby="exercise-title"><div class="exercise-heading"><span class="exercise-kicker">${modeLabel.role}練習</span><h2 id="exercise-title" tabindex="-1">${safe(mode === 'repair' ? '修補校園程式' : item.title)}</h2></div><p>${icon('target')}<span>${safe(mode === 'repair' ? level.goal : item.mission)}</span></p></section>
    <div class="workbench">${mode === 'repair' ? editor(level, edit, result) : activityEditor(level, item, state, result)}${testPanel(item, state)}</div>
    <div id="exercise-finish">${exerciseSuccess(state, level, levels)}</div>
    <div class="mission-foot"><span>${icon('info')} ${mode === 'predict' ? '先獨立作答，再用逐步追蹤查找答案。' : '只比對程式顯示的輸出，輸入提示會在逐步追蹤中顯示。'}</span></div>
  </main>`;
}
