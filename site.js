// =====================================================================
//  ★ゲームの住所はここだけ変えればOK★  url を空 '' にすると「近日公開」表示
// =====================================================================
const GAMES = {
  'emoji-clash':  { url: 'https://emojiclash.com/' },
  'soba':         { url: 'https://soba.emojiclash.com/' },
  'hitokata':     { url: 'https://hitokata.emojiclash.com/' },
  'tuktuk':       { url: 'https://tuktuk.emojiclash.com/' },
  'pikotto':      { url: 'https://pikotto.emojiclash.com/' },
  'jinsei':       { url: 'https://jinsei.emojiclash.com/' },
  'anayomi':      { url: 'https://yomi.emojiclash.com/' },
  'phnompenh':    { url: 'https://dead.emojiclash.com/' },
  'kusobato':     { url: 'https://kusobato.emojiclash.com/' },
};

// =====================================================================
//  アクセス集計（EMOJI CLASH の Firebase の portal/pv に保存）
//  見るとき → /stats.html   ※stats.html を開いたブラウザは以後カウントしない
// =====================================================================
(function(){
  const DB = 'https://emoji1clash-default-rtdb.asia-southeast1.firebasedatabase.app/portal/pv';
  try{
    if (navigator.webdriver || /bot|crawl|spider|slurp|preview|lighthouse|headless/i.test(navigator.userAgent)) return;
    if (localStorage.getItem('yg_me')) return;
  }catch(e){}
  const day = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Tokyo' });
  const INC = { '.sv': { increment: 1 } };
  function send(paths){
    const body = {}; paths.forEach(p => body[day + '/' + p] = INC);
    const url = DB + '.json?x-http-method-override=PATCH', data = JSON.stringify(body);
    try{ if (navigator.sendBeacon && navigator.sendBeacon(url, data)) return; }catch(e){}
    try{ fetch(url, { method: 'POST', body: data, keepalive: true, mode: 'no-cors' }); }catch(e){}
  }
  const page = (location.pathname.replace(/^\/+|\/+$/g, '').replace(/\.html$/, '') || 'top').replace(/[.#$\[\]\/]/g, '_').slice(0, 30);
  const paths = ['total', 'pages/' + page];
  try{
    if (localStorage.getItem('yg_day') !== day){ localStorage.setItem('yg_day', day); paths.push('uu'); }
  }catch(e){}
  send(paths);
  // 「遊ぶ」ボタンが押されたらゲームごとに数える
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    const k = a.dataset.play || Object.keys(GAMES).find(g => GAMES[g].url && a.href.startsWith(GAMES[g].url))
      || (/^https:\/\/([a-z0-9-]+)\.emojiclash\.com/.exec(a.href) || [])[1];
    if (k && k !== 'game-site') send(['play/' + k.replace(/[.#$\[\]\/]/g, '_').slice(0, 30)]);
  }, true);
})();

// =====================================================================
//  来訪者カウンター（トップの見出し下と、全ページのフッターに表示）
// =====================================================================
(function(){
  const DB = 'https://emoji1clash-default-rtdb.asia-southeast1.firebasedatabase.app/portal/pv.json';
  const st = document.createElement('style');
  st.textContent = '.vcount{display:inline-flex;flex-wrap:wrap;gap:6px 14px;align-items:center;margin-top:16px;padding:8px 14px;border:1px solid rgba(255,201,74,.45);border-radius:10px;background:rgba(18,13,31,.6);font-family:var(--dot,monospace);font-size:13px;letter-spacing:.06em;color:#f6f1ff}'
    + '.vcount b{color:#ffc94a;font-size:18px;font-variant-numeric:tabular-nums;margin-left:6px}.vcount .lbl{opacity:.8}'
    + 'footer .vcount{margin:0 0 12px;font-size:12px;padding:6px 12px}footer .vcount b{font-size:15px}';
  document.head.appendChild(st);
  const L = (ja, en, km) => '<span class="ja">' + ja + '</span><span class="en hk">' + en + '</span><span class="km">' + km + '</span>';
  function box(){
    const d = document.createElement('div'); d.className = 'vcount'; d.setAttribute('aria-live', 'polite');
    d.innerHTML = '<span class="lbl">' + L('累計来訪者', 'TOTAL VISITORS', 'អ្នកទស្សនាសរុប') + '<b data-v="total">…</b></span>'
      + '<span class="lbl">' + L('今日', 'TODAY', 'ថ្ងៃនេះ') + '<b data-v="today">…</b></span>';
    return d;
  }
  const spots = [];
  const row = document.querySelector('.hero-grid .row');
  if (row){ const b = box(); row.insertAdjacentElement('afterend', b); spots.push(b); }
  const ft = document.querySelector('footer .wrap');
  if (ft){ const b = box(); ft.insertBefore(b, ft.firstChild); spots.push(b); }
  if (!spots.length) return;
  const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Tokyo' });
  fetch(DB).then(r => r.json()).then(D => {
    D = D || {}; let total = 0;
    Object.keys(D).forEach(k => { if (k >= '2026') total += (D[k] && D[k].uu) || 0; });
    const t = (D[today] && D[today].uu) || 0;
    spots.forEach(b => {
      b.querySelector('[data-v="total"]').textContent = total.toLocaleString();
      b.querySelector('[data-v="today"]').textContent = t.toLocaleString();
    });
  }).catch(() => spots.forEach(b => b.remove()));
})();

(function(){
  // ---- 言語 ----
  const html = document.documentElement;
  let lang;
  try{ lang = localStorage.getItem('bh_lang'); }catch(e){}
  if (!['ja','en','km'].includes(lang)){
    const nl = (navigator.language || 'ja').toLowerCase();
    lang = nl.startsWith('ja') ? 'ja' : nl.startsWith('km') ? 'km' : 'en';
  }
  function setLang(l){
    lang = l; html.lang = l;
    try{ localStorage.setItem('bh_lang', l); }catch(e){}
    document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === l));
    const t = document.querySelector('meta[name="title-' + l + '"]') || document.querySelector('meta[name="title-en"]');
    if (t) document.title = t.content;
  }
  document.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.l)));
  setLang(lang);

  // ---- 遊ぶボタン ----
  document.querySelectorAll('[data-play]').forEach(a => {
    const g = GAMES[a.dataset.play];
    if (g && g.url){ a.href = g.url; }
    else {
      a.removeAttribute('href'); a.classList.remove('play'); a.classList.add('soon');
      a.setAttribute('aria-disabled', 'true');
      a.innerHTML = '<span class="ja">近日公開</span><span class="en hk">Coming soon</span><span class="km">ឆាប់ៗនេះ</span>';
    }
  });
  document.querySelectorAll('[data-lamp]').forEach(el => {
    const g = GAMES[el.dataset.lamp]; if (g && g.url) el.remove();
  });

  // ---- 花火（読み込み時に一度だけ。空をタップするともう一発） ----
  const cv = document.getElementById('sky');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const COLORS = ['#ffc94a','#ff7a8a','#3fd2c0','#f6f1ff','#b98cff'];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W, H, parts = [], rockets = [], running = false;
  function size(){ const r = cv.getBoundingClientRect(), d = devicePixelRatio || 1; W = r.width; H = r.height; cv.width = W*d; cv.height = H*d; ctx.setTransform(d,0,0,d,0,0); }
  size(); addEventListener('resize', () => { size(); if (reduce) still(); });
  // 星
  const stars = Array.from({length: 70}, () => ({x: Math.random(), y: Math.random()*.7, r: Math.random()*1.2 + .3}));
  function bg(){
    ctx.clearRect(0,0,W,H); ctx.globalCompositeOperation='source-over';
    ctx.fillStyle = '#f6f1ff';
    stars.forEach(s => { ctx.globalAlpha = .5; ctx.beginPath(); ctx.arc(s.x*W, s.y*H, s.r, 0, 7); ctx.fill(); });
    ctx.globalAlpha = 1;
  }
  function burst(x, y, big){
    const c1 = COLORS[Math.floor(Math.random()*COLORS.length)], c2 = COLORS[Math.floor(Math.random()*COLORS.length)];
    const n = big ? 130 : 80, sp = big ? 5.2 : 3.8;
    for (let i=0;i<n;i++){
      const a = i/n*Math.PI*2, v = sp*(.55 + Math.random()*.45);
      parts.push({x, y, vx: Math.cos(a)*v, vy: Math.sin(a)*v, life: 1, c: i%3 ? c1 : c2});
    }
  }
  function launch(tx, ty, delay, big){
    setTimeout(() => { rockets.push({x: tx, y: H, ty, big}); if (!running) loop(); }, delay);
  }
  function loop(){
    running = true;
    bg();
    rockets = rockets.filter(r => {
      r.y -= 9; ctx.fillStyle = '#ffc94a'; ctx.fillRect(r.x-1, r.y, 2, 10);
      if (r.y <= r.ty){ burst(r.x, r.y, r.big); return false; } return true;
    });
    parts = parts.filter(p => {
      p.x += p.vx; p.y += p.vy; p.vx *= .965; p.vy = p.vy*.965 + .05; p.life -= .011;
      ctx.globalAlpha = Math.max(0, p.life); ctx.strokeStyle = p.c; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(p.x - p.vx*4, p.y - p.vy*4); ctx.lineTo(p.x, p.y); ctx.stroke();
      return p.life > 0;
    });
    ctx.globalAlpha = 1;
    if (parts.length || rockets.length) requestAnimationFrame(loop);
    else { running = false; bg(); }
  }
  function still(){ // 動きを減らす設定の人には止まった花火を描く
    ctx.clearRect(0,0,W,H); bg();
    const cx = W*.78, cy = H*.32;
    for (let i=0;i<90;i++){ const a = i/90*Math.PI*2, d = 40 + (i%3)*22;
      ctx.fillStyle = COLORS[i%COLORS.length]; ctx.beginPath(); ctx.arc(cx + Math.cos(a)*d, cy + Math.sin(a)*d, 2, 0, 7); ctx.fill(); }
  }
  if (reduce){ still(); return; }
  bg();
  launch(W*.30, H*.22, 300, true);
  launch(W*.62, H*.16, 850, false);
  launch(W*.88, H*.30, 1300, true);
  cv.addEventListener('pointerdown', e => {
    const r = cv.getBoundingClientRect();
    launch(e.clientX - r.left, Math.min(e.clientY - r.top, H*.6), 0, true);
  });
})();
