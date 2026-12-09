import { icon, safe } from './ui.mjs';
import { TOTAL } from './exercises.mjs';
import { PUBLIC_HOME, schoolLoginUrl, assetUrl } from './campus-config.mjs';

export function heroActions(school, started, action, title, login = schoolLoginUrl()) {
  const help = `<button class="hero-guide" type="button" data-ui="help" data-key="hero-help">${icon('question')}怎樣玩</button>`;
  const start = (style, label) => `<button class="${style}" type="button" data-action="${safe(action)}" data-key="hero-start">${icon('play')}${safe(label)}${icon('right', 'cta-arrow')}</button>`;
  if (school) return `<div class="hero-actions">${start('primary', title)}${help}</div>`;
  const guest = started ? '繼續遊玩（訪客）' : '以訪客身分遊玩';
  const link = login
    ? `<a class="primary campus-login" href="${safe(login)}" target="_blank" rel="noopener noreferrer" data-key="campus-login">${icon('key')}使用學校 Google 帳戶登入</a>`
    : `<button class="secondary campus-login" type="button" data-ui="login-notice" data-key="campus-login">${icon('key')}使用學校 Google 帳戶登入</button>`;
  return `<div class="hero-actions campus-actions">${login ? link + start('secondary', guest) : start('primary', guest) + link}${help}</div>
    <p class="entry-note">${login ? '登入後可跨裝置續玩及查看排行榜。' : '校內登入尚未開放。'}訪客不會保存進度。</p>`;
}

export const policyText = school => school
  ? '教師可在私人試算表查看你的學校電郵、完成題數、已完成的練習和最後完成時間。通過測試的作答會送往伺服器核對，但不寫入試算表。校內排行榜只顯示代號及題數。使用共用裝置時，完成後請關閉校內版並登出 Google。'
  : '訪客的進度和草稿只在本頁保留，不會傳到試算表，也不會計入排行榜。重新載入或關閉頁面後，這些資料便會清除。';

function dialogHead(heading) {
  return `<div class="dialog-head"><div><div class="eyebrow">Python 校園任務</div><h2 id="help-title">${heading}</h2></div><button class="icon-button" type="button" data-ui="close" aria-label="關閉">${icon('close')}</button></div>`;
}

export function loginNotice() {
  return `${dialogHead('校內登入尚未開放')}<p>校內版正在等候部署。你仍可用訪客身分完成全部 ${TOTAL} 個練習，進度只在本頁保留。</p><div class="dialog-actions"><button class="primary" type="button" data-ui="close">繼續遊玩</button></div>`;
}

const connectionMessages = {
  identity: 'Google 未能確認你的校內帳戶。請在 Google 選用學校帳戶後再試。',
  config: '校內版的試算表尚未設定。請通知老師，或先用訪客身分遊玩。',
  busy: '系統正在處理其他學習紀錄，請稍後再試。',
  invalid: '伺服器未能核對作答。請重做該練習，再試存檔。',
  unavailable: '暫時無法連接校內版，請稍後再試。',
};

const guestLink = (label = '前往訪客首頁') => `<a class="secondary campus-link" href="${PUBLIC_HOME}" target="_top">${icon('left')}${label}</a>`;

export function schoolGate(view) {
  const loading = view.phase === 'loading';
  const expired = view.phase === 'expired';
  const title = loading ? '正在讀取你的進度' : expired ? '需要重新開啟校內版' : '暫時無法進入校內版';
  const text = loading ? '請稍候，Google 正在確認你的校內帳戶。' : expired
    ? 'Google 帳戶或登入狀態已改變。請重新開啟校內版。未存檔的進度不會轉到另一個帳戶。'
    : connectionMessages[view.error] ?? connectionMessages.unavailable;
  return `<main class="wrap campus-gate" id="main" tabindex="-1">
    <section aria-labelledby="campus-gate-title"><img src="${assetUrl('mark.svg', true)}" referrerpolicy="no-referrer" width="48" height="48" alt=""><p class="eyebrow">Python 校園任務 · 校內版</p>
    <h1 id="campus-gate-title">${title}</h1><p aria-live="polite">${text}</p>
    <div class="campus-gate-actions">${loading || expired ? '' : `<button class="primary" type="button" data-ui="reconnect" data-key="reconnect">${icon('reset')}再試一次</button>`}${guestLink(expired ? '返回首頁重新登入' : '以訪客身分遊玩')}</div></section></main>`;
}

export function sessionStatus(view) {
  if (!view || view.phase !== 'ready') return '';
  const { saving, pending, saveError, completed, alias } = view;
  const label = saving ? `正在存檔（${pending} 個練習）` : pending
    ? `有 ${pending} 個練習尚未存檔。請先保留本頁。` : `已存檔 ${completed.length} / ${TOTAL}`;
  return `<div class="campus-state${pending && !saving ? ' campus-state-warn' : ''}">
    <span class="campus-state-copy"><span class="campus-chip">校內模式</span><span>${label}${alias ? ` · ${safe(alias)}` : ''}</span>${saveError ? `<span class="campus-error-detail">${connectionMessages[saveError] ?? connectionMessages.unavailable}</span>` : ''}</span>
    <span class="campus-state-tools">${pending && !saving ? `<button class="text-button" type="button" data-ui="retry-save" data-key="retry-save">${icon('reset')}重試存檔</button>` : ''}
    <a href="${PUBLIC_HOME}" target="_top">返回訪客首頁</a></span>
  </div>`;
}

export const rankingFrame = () => `${dialogHead('校內排行榜')}
  <p class="ranking-note">按已存檔的完成題數列出前 20 位，同分並列。只顯示代號。</p>
  <div data-ranking-results aria-live="polite"></div>`;

export function rankingResults(result) {
  if (!result) return '<p class="ranking-empty">正在讀取排行榜…</p>';
  if (result.ok !== true) return `<p class="ranking-empty">${connectionMessages[result.error] ?? connectionMessages.unavailable}</p><button class="secondary" type="button" data-ui="reload-ranking">再試一次</button>`;
  const me = result.me;
  const myRank = me ? `<p class="ranking-me">我的排名 <strong>第 ${me.rank} 名</strong><span>${safe(me.alias)} · 已完成 ${me.count} 題</span></p>`
    : '<p class="ranking-me">完成並存檔一個練習後，便可查看自己的排名。</p>';
  const list = result.entries.length ? `<table class="ranking-table"><caption class="sr-only">按完成題數排列的校內排行榜</caption>
    <thead><tr><th scope="col">名次</th><th scope="col">代號</th><th scope="col">已完成</th></tr></thead>
    <tbody>${result.entries.map(({ rank, alias, count }) => `<tr${alias === me?.alias ? ' class="ranking-mine"' : ''}><td>${rank}</td><th scope="row">${safe(alias)}${alias === me?.alias ? '<small>你</small>' : ''}</th><td>${count} / ${TOTAL}</td></tr>`).join('')}</tbody></table>`
    : '<p class="ranking-empty">暫時沒有已存檔的紀錄。</p>';
  return `${myRank}${list}<div class="ranking-tools"><button class="text-button" type="button" data-ui="reload-ranking">${icon('reset')}更新排行榜</button></div>`;
}
