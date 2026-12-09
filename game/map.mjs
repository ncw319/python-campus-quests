import { icon, safe } from './ui.mjs';
import { MODES, TOTAL, lessonCount, pendingMode } from './exercises.mjs';
import { assetUrl } from './campus-config.mjs';
import { heroActions, policyText } from './campus-view.mjs';

function mark() {
  return `<img class="brand-mark" src="${assetUrl('mark.svg')}" referrerpolicy="no-referrer" width="38" height="38" alt="">`;
}

export function header(state, school = false) {
  return `<header class="site-header${school ? ' school-header' : ''}"><div class="wrap header-inner">
    <button class="brand" type="button" data-action="home" data-key="brand" aria-label="Python 校園任務：返回任務地圖">${mark()}<span>Python <strong>校園任務</strong></span></button>
    <div class="header-right">
      <button class="header-nav${state.active || state.finished ? '' : ' current'}" type="button" data-action="home" data-key="header-map">${icon('map')}<span>任務地圖</span></button>
      <button class="header-nav help-nav" type="button" data-ui="help" data-key="header-help">${icon('question')}<span>玩法</span></button>
      ${school ? `<button class="header-nav rank-nav" type="button" data-ui="ranking" data-key="header-ranking">${icon('chart')}<span>排行榜</span></button>` : ''}
      <div class="header-score" title="已完成練習" aria-label="已完成 ${state.completed.length} 個練習，共 ${TOTAL} 個">${icon('award')}<strong>${state.completed.length}<small> / ${TOTAL}</small></strong></div>
    </div>
  </div></header>`;
}

function card(level, state, integration = false) {
  const count = lessonCount(state, level.id);
  const completed = count === MODES.length;
  const index = integration ? `挑戰 ${level.id === '09' ? '01' : '02'}` : `第 ${level.id} 課`;
  return `<button class="mission-card" data-tone="${safe(level.tone)}" type="button" data-action="level-${level.id}" data-key="level-${level.id}">
    <span class="card-top"><span class="mission-icon">${icon(level.icon)}</span><span class="mission-index${completed ? ' earned' : ''}">${completed ? `${icon('check')} ${index}已完成` : index}</span></span>
    <span class="card-topic">${safe(level.topic)}</span>
    <span class="card-location">${safe(level.name)}</span>
    <span class="card-bottom"><span class="card-steps" aria-label="已完成 ${count} 個練習，共 ${MODES.length} 個">${MODES.map((_, i) => `<i class="${i < count ? 'earned-step' : ''}" aria-hidden="true"></i>`).join('')}<span>${count} / ${MODES.length}</span></span><span class="card-arrow">${icon('right')}</span></span>
  </button>`;
}

export function map(state, levels, { school = false, started = false } = {}) {
  const progress = state.completed.length;
  const next = levels.find(level => lessonCount(state, level.id) < MODES.length);
  const ctaAction = next ? `level-${next.id}-${pendingMode(state, next.id)}` : 'finish';
  const ctaTitle = progress === 0 ? '開始任務' : next ? '繼續練習' : '查看完成記錄';
  return `<main class="wrap map-main" id="main" tabindex="-1">
    <section class="hero" aria-labelledby="hero-title">
      <img class="hero-art" src="${assetUrl('campus.webp')}" referrerpolicy="no-referrer" width="1440" height="810" alt="" fetchpriority="high">
      <div class="hero-copy">
        <span class="hero-kicker"><span></span> 初中電腦科 · Python 入門</span>
        <h1 id="hero-title"><span>Python</span><br>校園任務<span class="hero-punctuation">.</span></h1>
        <p>化身校園程式小助手。<br class="hero-break">重組程式、預測結果，再親手編程修好設施。</p>
        ${heroActions(school, started, ctaAction, ctaTitle)}
      </div>
      <div class="scene-tag" aria-hidden="true"><span></span> 四種玩法 · ${TOTAL} 個練習</div>
    </section>
    <section class="map-section" aria-labelledby="map-title" id="mission-map">
      <div class="section-head">
        <div><div class="eyebrow"><span>01</span> 課程任務</div><h2 id="map-title">任務地圖</h2><p>每課有四個練習。選擇地點後，可按自己的進度切換。</p></div>
        <div class="progress-card"><div><span>練習進度</span><strong>${progress}<small> / ${TOTAL}</small></strong></div><progress value="${progress}" max="${TOTAL}" aria-label="已完成練習">${progress} / ${TOTAL}</progress></div>
      </div>
      <div class="mission-grid">${levels.slice(0, 8).map(level => card(level, state)).join('')}</div>
    </section>
    <section class="map-section integration-section" aria-labelledby="integration-title">
      <div class="section-head"><div><div class="eyebrow"><span>02</span> 綜合應用</div><h2 id="integration-title">整合挑戰</h2><p>在小賣部和課室應用多課所學，測試界線及找出錯誤。</p></div></div>
      <div class="integration-grid">${levels.slice(8).map(level => card(level, state, true)).join('')}</div>
    </section>
  </main>`;
}

export function completion() {
  return `<main class="wrap completion-wrap" id="main" tabindex="-1">
    <section class="completion" aria-labelledby="complete-title">
      <div class="completion-badge">${icon('award')}</div>
      <div class="eyebrow">${TOTAL} / ${TOTAL} 個練習已完成</div><h1 id="complete-title">校園程式全數修復</h1>
      <p>你已完成八課 Python 任務和兩項整合挑戰。回到地圖後，仍可重玩任何練習。</p>
      <button class="primary" type="button" data-action="home" data-key="return-map">${icon('map')}返回任務地圖</button>
    </section>
  </main>`;
}

export function footer(school) {
  return `<footer class="site-footer"><div class="wrap footer-inner">
    <span>按《初中電腦科 Python 入門》編寫</span>
    <span>${school ? '校內模式 · 只保存已確認的完成紀錄' : '訪客模式 · 重新載入或關閉頁面後不保留進度'}</span>
  </div></footer>`;
}

export function guide(mode, hasProgress, school) {
  const heading = mode === 'reset' ? '清除練習記錄？' : '玩法說明';
  return `<div class="dialog-head"><div><div class="eyebrow">Python 校園任務</div><h2 id="help-title">${heading}</h2></div><button class="icon-button" type="button" data-ui="close" aria-label="關閉">${icon('close')}</button></div>
  ${mode === 'reset' ? `<p>這會清除本頁的遊戲進度及草稿。你仍可重新挑戰所有練習。</p><div class="dialog-actions"><button class="secondary" type="button" data-ui="help">返回玩法</button><button class="danger-button" type="button" data-ui="confirm-reset">清除進度</button></div>` : `
    <ol class="guide-steps">
      ${MODES.map(item => `<li><strong>${item.name}</strong><span>${item.description}</span></li>`).join('')}
    </ol>
    <p class="guide-note">用工作台檢查結果，也可以逐步追蹤程式。編程只支援教材用到的入門指令。</p>
    <p class="guide-note campus-guide-note">${policyText(school)}</p>
    <div class="dialog-footer"><a href="https://github.com/HKUDS/Game-Anything" target="_blank" rel="noopener noreferrer">採用 Game-Anything 遊戲核心</a>${hasProgress && !school ? '<button class="text-button danger-text" type="button" data-ui="reset">清除本頁進度</button>' : ''}</div>`}`;
}
