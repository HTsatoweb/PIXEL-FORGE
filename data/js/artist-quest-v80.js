/* PIXEL FORGE STUDIO v80 — local, action-based Artist Quest for the advanced workspace. */
(() => {
  'use strict';
  if (window.PF_ARTIST_QUEST_V80) return;
  const STORAGE_KEY = 'pf-artist-quest-v80';
  const REWARDS = { pens: 30, palette: 20, mix: 30, dilute: 20, micro: 20, strokes: 30 };
  const LEVELS = ['見習い画家', '色彩ハンター', '顔料クラフター', '筆跡マスター', 'アトリエの達人', 'ARTIST LEGEND'];
  const $ = (id) => document.getElementById(id);
  let state = load();
  let lastRemaining = null;
  let observer = null;

  function load() {
    const base = { pens: [], paletteSlots: [], mixed: false, diluted: false, fineStroke: false, strokes: 0, claimed: [] };
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return {
        ...base,
        pens: Array.isArray(saved.pens) ? saved.pens.filter(x => ['fine', 'rainbow-flow', 'rainbow-field'].includes(x)) : [],
        paletteSlots: Array.isArray(saved.paletteSlots) ? saved.paletteSlots.filter(x => x === 'a' || x === 'b') : [],
        mixed: !!saved.mixed,
        diluted: !!saved.diluted,
        fineStroke: !!saved.fineStroke,
        strokes: Math.max(0, Math.min(10000, Math.floor(Number(saved.strokes) || 0))),
        claimed: Array.isArray(saved.claimed) ? [...new Set(saved.claimed.filter(x => Object.prototype.hasOwnProperty.call(REWARDS, x)))] : []
      };
    } catch (_) { return base; }
  }
  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
    catch (error) { console.warn('[PF v80] quest progress could not be saved', error); }
  }
  function complete(id) {
    if (!Object.prototype.hasOwnProperty.call(REWARDS, id) || state.claimed.includes(id)) return;
    state.claimed.push(id);
    save();
    updatePanel();
  }
  function xp() { return state.claimed.reduce((sum, id) => sum + (REWARDS[id] || 0), 0); }
  function questRows() {
    return [
      { id: 'pens', title: '三本のペンを使い分ける', desc: '超微細ペンと2種類の虹色ペン', n: state.pens.length, max: 3, done: state.pens.length >= 3 },
      { id: 'palette', title: 'A/Bパレットを完成させる', desc: '基本色をAとBの両方にセット', n: state.paletteSlots.length, max: 2, done: state.paletteSlots.length >= 2 },
      { id: 'mix', title: '自分だけの顔料を作る', desc: '2色を混ぜて顔料を補充', n: state.mixed ? 1 : 0, max: 1, done: state.mixed },
      { id: 'dilute', title: '水量を調整して薄める', desc: '水を加えて色の濃さを変える', n: state.diluted ? 1 : 0, max: 1, done: state.diluted },
      { id: 'micro', title: '極細線にチャレンジ', desc: '0.50px以下のペンで1本描く', n: state.fineStroke ? 1 : 0, max: 1, done: state.fineStroke },
      { id: 'strokes', title: '筆跡を10回重ねる', desc: '画材を実際に使って描く', n: Math.min(10, state.strokes), max: 10, done: state.strokes >= 10 }
    ];
  }
  function updatePanel() {
    const panel = $('pfArtistQuestV80');
    if (!panel) return;
    const currentXP = xp();
    const level = Math.min(LEVELS.length - 1, Math.floor(currentXP / 30));
    const within = currentXP >= 150 ? 100 : currentXP % 30 / 30 * 100;
    const claimedCount = state.claimed.length;
    const rows = questRows();
    const title = panel.querySelector('[data-quest-level]');
    const xpNode = panel.querySelector('[data-quest-xp]');
    const bar = panel.querySelector('[data-quest-progress]');
    const list = panel.querySelector('[data-quest-list]');
    const count = panel.querySelector('[data-quest-count]');
    if (title) title.textContent = 'LV.' + (level + 1) + ' · ' + LEVELS[level];
    const rank = panel.querySelector('[data-quest-rank]');
    if (rank) rank.textContent = '称号：' + LEVELS[level];
    if (xpNode) xpNode.textContent = currentXP + ' / 150 XP';
    if (bar) bar.style.width = within + '%';
    if (count) count.textContent = claimedCount + ' / 6 ミッション達成';
    if (list) {
      list.replaceChildren();
      rows.forEach(row => {
        const item = document.createElement('div');
        item.className = 'pf-quest-item' + (row.done ? ' is-done' : '');
        const top = document.createElement('div'); top.className = 'pf-quest-item-top';
        const name = document.createElement('strong'); name.textContent = row.title;
        const status = document.createElement('span'); status.textContent = row.done ? 'CLEAR' : `${row.n}/${row.max}`;
        const desc = document.createElement('small'); desc.textContent = row.desc;
        const track = document.createElement('div'); track.className = 'pf-quest-track';
        const fill = document.createElement('i'); fill.style.width = Math.min(100, row.n / row.max * 100) + '%'; track.append(fill);
        top.append(name, status); item.append(top, desc, track); list.append(item);
      });
    }
    panel.dataset.questLevel = String(level + 1);
    panel.dataset.questComplete = claimedCount === 6 ? 'true' : 'false';
    const finish = panel.querySelector('[data-quest-finish]');
    if (finish) finish.textContent = claimedCount === 6 ? '🏆 ARTIST LEGEND 解放！ 全ミッション達成！' : `次のランクまで ${Math.max(0, 30 - currentXP % 30)} XP · 描いて進めよう`;
  }
  function buildPanel() {
    const workbench = $('pfModeWorkbench');
    if (!workbench || workbench.dataset.mode !== 'pro') return;
    const artist = workbench.querySelector('.pf-artist-studio');
    if (!artist || $('pfArtistQuestV80')) return;
    const panel = document.createElement('section');
    panel.id = 'pfArtistQuestV80';
    panel.className = 'pf-artist-quest';
    panel.setAttribute('aria-label', '上級者モードのミッション');
    panel.innerHTML = '<header class="pf-quest-head"><div><span class="pf-quest-kicker">STUDIO CAMPAIGN · LOCAL SAVE</span><strong>ARTIST QUEST</strong><small data-quest-level>LV.1 · 見習い画家</small><span class="pf-quest-rank" data-quest-rank>称号：見習い画家</span></div><b data-quest-xp>0 / 150 XP</b></header><div class="pf-quest-meter"><i data-quest-progress></i></div><div class="pf-quest-meta"><span data-quest-count>0 / 6 ミッション達成</span><span>報酬はこの端末に保存</span></div><div class="pf-quest-list" data-quest-list></div><div class="pf-quest-finish" data-quest-finish>ミッションをクリアして称号とランクを解放しよう！</div>';
    artist.insertAdjacentElement('afterend', panel);
    updatePanel();
  }
  function recordStroke(event) {
    const remaining = Number(event.detail?.remaining);
    if (!Number.isFinite(remaining)) return;
    if (lastRemaining !== null && remaining < lastRemaining - 0.000001) {
      state.strokes = Math.min(10000, state.strokes + 1);
      const pen = document.querySelector('#pfModeWorkbench [data-pf-artist-pen].is-active')?.dataset.pfArtistPen;
      const fine = Number($('pfArtistFineSizeNumber')?.value || $('pfArtistFineSize')?.value || 1);
      if (pen === 'fine' && fine <= 0.5) state.fineStroke = true;
      save();
      if (state.strokes >= 10) complete('strokes');
      if (state.fineStroke) complete('micro');
      updatePanel();
    }
    lastRemaining = remaining;
  }
  function onClick(event) {
    const root = event.target.closest?.('#pfModeWorkbench');
    if (!root || root.dataset.mode !== 'pro') return;
    const pen = event.target.closest?.('[data-pf-artist-pen]');
    if (pen) {
      if (!state.pens.includes(pen.dataset.pfArtistPen)) state.pens.push(pen.dataset.pfArtistPen);
      save(); if (state.pens.length >= 3) complete('pens');
    }
    const swatch = event.target.closest?.('[data-pf-artist-color]');
    if (swatch) {
      const slot = root.querySelector('[data-pf-artist-slot].is-active')?.dataset.pfArtistSlot;
      if (slot && !state.paletteSlots.includes(slot)) state.paletteSlots.push(slot);
      save(); if (state.paletteSlots.length >= 2) complete('palette');
    }
    const action = event.target.closest?.('[data-pf-artist-action]')?.dataset.pfArtistAction;
    if (action === 'mix-refill') {
      state.mixed = true;
      const water = Number($('pfArtistWater')?.value || 0);
      if (water > 0) state.diluted = true;
      save(); complete('mix'); if (state.diluted) complete('dilute');
    }
    updatePanel();
  }

  function onPaletteAction(event) {
    if (document.body?.dataset?.pfModeEngine !== 'pro') return;
    const detail = event.detail || {};
    if (detail.action === 'slot' && (detail.slot === 'a' || detail.slot === 'b')) {
      if (!state.paletteSlots.includes(detail.slot)) state.paletteSlots.push(detail.slot);
      save(); if (state.paletteSlots.length >= 2) complete('palette');
    }
    if (detail.action === 'mix') {
      state.mixed = true; save(); complete('mix');
      if (Number(detail.water) > 0) { state.diluted = true; save(); complete('dilute'); }
    }
    if (detail.action === 'water' && Number(detail.water) > 0) {
      state.diluted = true; save(); complete('dilute');
    }
    updatePanel();
  }
  function boot() {
    if (observer) return;
    observer = new MutationObserver(buildPanel);
    observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-mode'] });
    buildPanel();
  }
  document.addEventListener('click', onClick);
  window.addEventListener('pf:artist-paint-change', recordStroke);
  window.addEventListener('pf:artist-palette-action', onPaletteAction);
  window.addEventListener('DOMContentLoaded', boot, { once: true });
  if (document.readyState !== 'loading') boot();
  window.PF_ARTIST_QUEST_V80 = Object.freeze({ version: '80.0.0', getProgress: () => ({ ...state, xp: xp(), level: Math.min(6, Math.floor(xp() / 30) + 1) }) });
})();
