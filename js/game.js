// 개인전: 화면, 진행, 저장, 상점
(function () {
  const KD = window.KD;
  const app = document.getElementById('app');
  const ov = document.getElementById('ov');
  const foot = document.getElementById('foot');
  const SAVE_KEY = 'kkochi-dict-v1';

  const LEVELS = [
    { xp: 0, name: '골목 노점', icon: '🏮' },
    { xp: 800, name: '포장마차', icon: '⛺' },
    { xp: 2500, name: '동네 꼬치집', icon: '🏠' },
    { xp: 5500, name: '소문난 맛집', icon: '🏪' },
    { xp: 10000, name: '꼬치 명가', icon: '🏯' },
    { xp: 17000, name: '사전 꼬치의 달인', icon: '👑' },
  ];
  // 손님 그림이 없을 때 쓰는 이모지 (c1~c8)
  const GUESTS = ['🧒', '👧', '👦', '👩', '👨', '👵', '👴', '🧑'];

  // assets 폴더에 그림이 있으면 쓰고, 없으면 기본 그림을 쓴다
  KD.ASSET = { bg: {}, guest: {} };
  // webp를 먼저 찾고, 없으면 png를 찾는다. 찾으면 확장자를 기록한다.
  function probe(base, ok, exts = ['webp', 'png']) {
    if (!exts.length) return;
    const im = new Image();
    im.onload = () => ok(exts[0]);
    im.onerror = () => probe(base, ok, exts.slice(1));
    im.src = `${base}.${exts[0]}`;
  }
  for (let l = 1; l <= LEVELS.length; l++) probe(`assets/bg/level-${l}`, (e) => { KD.ASSET.bg[l] = e; });
  for (let i = 1; i <= GUESTS.length; i++) {
    probe(`assets/customers/c${i}-happy`, (e) => {
      KD.ASSET.guest[`${i}-happy`] = e;
      ['normal', 'angry'].forEach((m) => probe(`assets/customers/c${i}-${m}`, (e2) => { KD.ASSET.guest[`${i}-${m}`] = e2; }));
    });
  }

  // 쓰면 사라지는 아이템 (영업 중 사용)
  const ITEMS = {
    hint: { ico: '🔍', name: '돋보기', desc: '다음에 끼울 재료가 반짝여요', short: '돋보기', price: 60 },
    time: { ico: '⏳', name: '모래시계', desc: '손님의 인내심을 절반 채워요', short: '모래시계', price: 80 },
    tea: { ico: '🍵', name: '보리차', desc: '손님이 차를 마시는 10초 동안 인내심이 줄지 않아요', short: '보리차', price: 100 },
    charm: { ico: '🧧', name: '행운 부적', desc: '다음 한 번은 틀려도 감점이 없고 연속 기록도 지켜요', short: '부적', price: 120 },
    sauce: { ico: '🍯', name: '황금 소스', desc: '지금 꼬치에 발라요. 이 꼬치 값이 2배!', short: '황금소스', price: 150 },
    master: { ico: '🧑‍🍳', name: '달인의 손', desc: '지금 꼬치를 한 번에 완성해요', short: '달인의 손', price: 200 },
  };
  const ITEM_KEYS = Object.keys(ITEMS);
  // 가게 꾸미기 (계속 유지, 화면에 보임)
  const UPS = {
    sign: { ico: '🪧', name: '간판', desc: '꼬치 값 +10%', look: '종이 → 나무 → 페인트 → 전구 → 네온 → 황금 간판', price: 400, max: 5 },
    radio: { ico: '📻', name: '라디오', desc: '손님 인내심 +12%', look: '라디오가 들썩들썩, 음표가 퐁퐁 (단계마다 음표가 늘고 빨라져요)', price: 300, max: 3 },
    balloon: { ico: '🎈', name: '풍선', desc: '빨리 내면 받는 팁 +10%', look: '카운터에 풍선이 둥실둥실 (단계마다 1개씩)', price: 250, max: 3 },
    grill: { ico: '🔥', name: '숯불 그릴', desc: '빨리 내면 받는 팁 +25%', look: '그릴 아래에서 불꽃이 피어올라요', price: 350, max: 3 },
    lights: { ico: '💡', name: '꼬마전구', desc: '연속 보너스 +50%', look: '가게 위에 전구 줄이 걸려요 (알록달록 → 반짝반짝)', price: 300, max: 3 },
    heart: { ico: '❤️', name: '단골 쿠폰', desc: '하루 하트 +1', look: '하트 칸이 하나 늘어나요', price: 800, max: 2 },
    bubble: { ico: '🫧', name: '비눗방울 기계', desc: '손님 인내심 +8%', look: '바람개비가 돌고 비눗방울이 가게를 둥둥 떠다녀요', price: 700, max: 1 },
    dog: { ico: '🐶', name: '강아지 점원', desc: '꼬치 값 +5%', look: '꼬리를 살랑살랑, 서빙하면 폴짝 뛰며 하트를 날려요', price: 1200, max: 1 },
    cat: { ico: '🐱', name: '행운 고양이', desc: '매일 아이템 1개를 선물해요', look: '손을 흔들며 눈을 깜빡이는 고양이', price: 1500, max: 1 },
  };

  // 서빙 성공 축하 효과(골라 쓰는 꾸미기, 효과 수치 없음)
  const FX = {
    confetti: { ico: '🎊', name: '꽃가루', desc: '오색 꽃가루가 팡!', price: 0 },
    star: { ico: '⭐', name: '반짝 별', desc: '별들이 사방으로 반짝반짝 튀어요', price: 300 },
    heart: { ico: '💖', name: '하트 뿅뿅', desc: '하트가 몽글몽글 떠올라요', price: 300 },
    bubble: { ico: '🫧', name: '비눗방울', desc: '무지개 비눗방울이 둥실 떠올라요', price: 400 },
    food: { ico: '🍢', name: '꼬치 재료 비', desc: '하늘에서 꼬치 재료가 우수수', price: 600 },
    firework: { ico: '🎆', name: '불꽃놀이', desc: '가게 하늘에 불꽃이 펑펑', price: 900 },
  };

  const fresh = () => ({
    name: '', day: 1, coins: 0, xp: 0,
    items: { hint: 1, time: 1, tea: 1, charm: 0, sauce: 0, master: 0 },
    up: { sign: 0, radio: 0, balloon: 0, grill: 0, lights: 0, heart: 0, bubble: 0, dog: 0, cat: 0 },
    stars: {}, mute: false, music: true,
    fx: { own: ['confetti'], cur: 'confetti' },
  });
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(SAVE_KEY));
      if (s && s.day) {
        const f = fresh();
        if (s.up && s.up.chair) s.up.radio = Math.min(3, s.up.chair); // 예전 '의자' → 라디오
        if (s.up) delete s.up.chair;
        const fx = s.fx && Array.isArray(s.fx.own) ? s.fx : f.fx;
        if (!fx.own.includes('confetti')) fx.own.unshift('confetti');
        if (!FX[fx.cur] || !fx.own.includes(fx.cur)) fx.cur = 'confetti';
        return Object.assign(f, s, { items: { ...f.items, ...s.items }, up: { ...f.up, ...s.up }, fx });
      }
    } catch (e) { /* 저장 불가 환경이면 새로 시작 */ }
    return fresh();
  }
  function save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* 무시 */ }
  }

  let S = load();
  let R = null; // 진행 중인 영업
  let screen = 'title';
  let overlayOpen = false;

  const levelIdx = (xp) => LEVELS.reduce((a, l, i) => (xp >= l.xp ? i : a), 0);
  const priceMult = () => (1 + 0.15 * levelIdx(S.xp)) * (1 + 0.1 * S.up.sign + 0.05 * S.up.dog);
  const maxHearts = () => 3 + S.up.heart;
  const ownerName = () => KD.esc(S.name);
  const pt = (w, a, b) => KD.josa(w, a, b).slice(w.length); // 조사만
  const won = (n) => n.toLocaleString('ko-KR') + '원';

  // ---------- 소리 ----------
  let actx = null;
  function beep(freq, dur, type, delay) {
    if (S.mute) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const t = actx.currentTime + (delay || 0);
      const o = actx.createOscillator();
      const g = actx.createGain();
      o.type = type || 'sine';
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.12, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g).connect(actx.destination);
      o.start(t);
      o.stop(t + dur);
    } catch (e) { /* 소리 없이 진행 */ }
  }
  const sfx = {
    tap: () => beep(520, 0.08, 'triangle'),
    off: () => beep(330, 0.08, 'triangle'),
    good: () => { beep(660, 0.12, 'triangle'); beep(880, 0.18, 'triangle', 0.1); },
    bad: () => beep(160, 0.3, 'sawtooth'),
    leave: () => { beep(300, 0.2, 'square'); beep(200, 0.3, 'square', 0.2); },
    clear: () => [523, 659, 784, 1047].forEach((f, i) => beep(f, 0.2, 'triangle', i * 0.12)),
  };

  // 배경음악: 브라우저 정책상 첫 터치·클릭 뒤에 재생을 시작한다
  const bgm = new Audio('assets/audio/bgm.mp3');
  bgm.loop = true;
  bgm.volume = 0.35;
  bgm.preload = 'auto';
  let unlocked = false;
  function applyBgm() {
    if (S.music && unlocked && !document.hidden) bgm.play().catch(() => {});
    else bgm.pause();
  }
  const musicLabel = (short) => (short ? (S.music ? '🎵' : '🔕') : S.music ? '🎵 음악 켜짐' : '🔕 음악 꺼짐');
  const soundLabel = () => (S.mute ? '🔇 효과음 꺼짐' : '🔊 효과음 켜짐');
  document.addEventListener('pointerdown', () => { if (!unlocked) { unlocked = true; applyBgm(); } }, true);
  document.addEventListener('keydown', () => { if (!unlocked) { unlocked = true; applyBgm(); } }, true);
  document.addEventListener('visibilitychange', applyBgm);

  // ---------- 공통 ----------
  let flyers = []; // 접시로 날아간 꼬치(화면을 바꾸면 치운다)
  function show(name, html) {
    flyers.forEach((f) => f.remove());
    flyers = [];
    screen = name;
    app.innerHTML = html;
    if (foot) foot.hidden = name === 'play'; // 영업 중에는 푸터를 숨긴다
    window.scrollTo(0, 0);
  }
  function openOv(html) {
    overlayOpen = true;
    ov.innerHTML = `<div class="card">${html}</div>`;
    ov.hidden = false;
  }
  function closeOv() {
    overlayOpen = false;
    ov.hidden = true;
    ov.innerHTML = '';
  }
  const chain = (words) =>
    `<div class="chain">${words.map((w) => `<span>${w}</span>`).join('<i>→</i>')}</div>`;

  // ---------- 타이틀 ----------
  // 첫 화면 대표 그림 + 통통 튀는 제목. pages가 있으면 그림 속 책 두 쪽에 가게 정보를 적는다.
  const GLOWS = [[4, 15], [10, 13], [16, 10], [21.5, 7], [78.5, 7], [84, 10], [90, 13], [96, 15], [11.5, 39], [31.5, 39]];
  const STARS = [[30, 6], [47, 3], [62, 9], [70, 4], [38, 17], [57, 21], [95, 5]];
  function hero(tagline, pages) {
    const words = ['사전', '꼬치', '가게'];
    let i = 0;
    const logo = words
      .map((w, k) => `<span class="w w${k}">${[...w].map((c) => `<b style="--i:${i++}">${c}</b>`).join('')}</span>`)
      .join('');
    return `
      <div class="hero">
        ${GLOWS.map(([x, y], k) => `<i class="glow" style="left:${x}%;top:${y}%;animation-delay:${(k % 4) * 0.4}s"></i>`).join('')}
        ${STARS.map(([x, y], k) => `<i class="twinkle" style="left:${x}%;top:${y}%;animation-delay:${k * 0.35}s">✦</i>`).join('')}
        <h1 class="logo">${logo}</h1>
        <div class="tagline">${tagline}</div>
        ${pages ? `<div class="page left">${pages[0]}</div><div class="page right">${pages[1]}</div>` : ''}
      </div>`;
  }

  function nameScreen() {
    R = null;
    show('name', `
      <div class="title">
        ${hero('새 꼬치 가게를 열어요!')}
        <div class="card center">
          <h2 style="margin:0 0 6px">사장님 이름이 뭐예요?</h2>
          <div class="muted">가게 간판에 이름이 들어가요. 이 기기에 저장돼요.</div>
          <input id="owner" class="name-input" maxlength="8" placeholder="예: 지니" value="${ownerName()}" autocomplete="off">
          <div id="nameErr" class="err"></div>
          <div class="menu"><button class="primary" data-a="setName">🍢 이 이름으로 시작</button>
          ${S.name ? '<button data-a="title">취소</button>' : ''}</div>
        </div>
      </div>`);
    const inp = document.getElementById('owner');
    inp.focus();
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') actions.setName(); });
    inp.addEventListener('input', () => { document.getElementById('nameErr').textContent = ''; });
  }

  function title() {
    if (!S.name) return nameScreen();
    R = null;
    const li = levelIdx(S.xp);
    const lv = LEVELS[li];
    const next = LEVELS[li + 1];
    const pct = next ? Math.round(((S.xp - lv.xp) / (next.xp - lv.xp)) * 100) : 100;
    const stars = Object.values(S.stars).reduce((a, b) => a + b, 0);
    show('title', `
      <div class="title">
        ${hero(`<b>${ownerName()}</b> 사장님, 어서 오세요!`, [
          `${lv.icon} ${lv.name}<small>${S.day}일째 영업</small>`,
          `💰 ${won(S.coins)}<small>⭐ 별 ${stars}개</small>`,
        ])}
        <div class="card progress">
          <div class="xpbar"><i style="width:${pct}%"></i></div>
          <div class="row">
            <span class="muted grow">${next ? `다음 가게 '${next.icon} ${next.name}'까지 ${won(next.xp - S.xp)}` : '최고 단계 가게예요! 👑'}</span>
            <button class="ghost dark" data-a="rename">이름 바꾸기</button>
          </div>
        </div>
        <div class="menu">
          <button class="primary big-start" data-a="intro">🏮 ${S.day}일째 영업 시작!</button>
          <div class="menu-row">
            <button data-a="shop">🛒 상점</button>
            <button data-a="chart">📖 순서표</button>
          </div>
          <button disabled>🤝 친구와 대결 (준비 중)</button>
        </div>
        <div class="row" style="justify-content:center">
          <button class="ghost" data-a="music">${musicLabel()}</button>
          <button class="ghost" data-a="mute">${soundLabel()}</button>
          <button class="ghost" data-a="reset">처음부터 다시</button>
        </div>
      </div>`);
  }

  // ---------- 오늘의 규칙 ----------
  function intro() {
    const cfg = KD.dayConfig(S.day);
    const L = cfg.lesson;
    show('intro', `
      <div class="title">
        <div class="card lesson center">
          <div class="muted">${S.day}일째 · 오늘의 규칙</div>
          <h2 style="margin:6px 0 10px;font-size:28px">${L.title}</h2>
          <div>${L.text}</div>
          <div class="order">${L.order}</div>
          ${chain(L.ex)}
          <div class="facts">
            <span>🧑‍🤝‍🧑 손님 ${cfg.customers}명</span>
            <span>🍢 재료 ${cfg.n}개</span>
            ${cfg.maxSkewers > 1 ? `<span>📦 손님당 꼬치 최대 ${cfg.maxSkewers}개</span>` : ''}
            <span>❤️ 하트 ${maxHearts()}개</span>
          </div>
          <div class="stack">
            <button class="primary" data-a="start" style="font-size:24px">가게 문 열기!</button>
            <button data-a="title">돌아가기</button>
          </div>
        </div>
      </div>`);
  }

  // ---------- 영업 ----------
  function startDay() {
    const cfg = KD.dayConfig(S.day);
    const seed = (Date.now() ^ (S.day * 7919)) >>> 0;
    R = {
      cfg, rng: KD.rng(seed),
      served: 0, hearts: maxHearts(), lost: 0,
      earned: 0, mistakes: 0, combo: 0, bestCombo: 0, skewers: 0,
      lock: false, pauseUntil: 0, freezeUntil: 0, shield: false, fb: null,
    };
    nextCustomer();
    if (S.up.cat) {
      // 행운 고양이: 싼 아이템일수록 잘 나온다
      const pool = ['hint', 'hint', 'time', 'time', 'tea', 'tea', 'charm', 'sauce', 'master'];
      const k = pool[Math.floor(R.rng() * pool.length)];
      S.items[k]++;
      save();
      R.fb = { type: 'good', html: `🐱 행운 고양이가 ${ITEMS[k].ico} ${ITEMS[k].name}${pt(ITEMS[k].name, '을', '를')} 선물했어요!` };
      renderPlay();
    }
  }

  function nextCustomer() {
    R.orders = KD.makeCustomer(R.cfg, R.rng);
    R.oi = 0;
    let g;
    do g = 1 + Math.floor(R.rng() * GUESTS.length); while (g === R.guest);
    R.guest = g;
    R.fb = null;
    loadOrder();
  }

  function loadOrder() {
    R.order = R.orders[R.oi];
    R.sk = [];
    R.hint = null;
    R.clean = true;
    R.lock = false;
    R.sauce = false;
    const foods = KD.shuffle(KD.FOOD_IDS, R.rng);
    R.food = {};
    R.order.words.forEach((w, i) => { R.food[w] = foods[i]; });
    const n = R.order.words.length;
    R.patMax = (10 + n * 5) * (1 + 0.12 * S.up.radio + 0.08 * S.up.bubble) * Math.max(0.7, 1 - 0.02 * (R.cfg.day - 1));
    R.pat = R.patMax;
    R.pauseUntil = performance.now() + 600;
    renderPlay();
  }

  const moodOf = (r) => (r > 0.6 ? 'happy' : r > 0.3 ? 'normal' : 'angry');
  const MOOD_EMOJI = { happy: '😊', normal: '😐', angry: '😠' };
  function guestHtml(i, mood) {
    const g = KD.ASSET.guest;
    if (g[`${i}-${mood}`]) return `<img src="assets/customers/c${i}-${mood}.${g[`${i}-${mood}`]}" alt="">`;
    if (g[`${i}-happy`]) return `<img src="assets/customers/c${i}-happy.${g[`${i}-happy`]}" alt=""><small>${MOOD_EMOJI[mood]}</small>`;
    return `<span class="emo">${GUESTS[i - 1]}</span><small>${MOOD_EMOJI[mood]}</small>`;
  }

  const ing = (w, cls, act, i) =>
    `<button class="ing ${cls}" data-a="${act}" data-v="${i}">${KD.foodSvg(R.food[w])}<span class="word">${w}</span></button>`;

  function renderPlay(anim) {
    const n = R.order.words.length;
    R.mood = moodOf(Math.max(0, R.pat / R.patMax));
    const lv = levelIdx(S.xp) + 1;
    const hearts = '❤️'.repeat(R.hearts) + '🖤'.repeat(maxHearts() - R.hearts);
    const many = R.orders.length > 1;
    const fb = R.fb
      ? `<div class="feedback ${R.fb.type}">${R.fb.html}</div>`
      : `<div class="feedback idle">재료를 눌러 꼬치에 끼우고, 꼬치의 재료를 누르면 다시 빠져요.</div>`;
    let slots = '';
    for (let i = 0; i < n; i++) {
      const alt = n >= 5 && i % 2 ? ' alt' : '';
      slots += R.sk[i]
        ? `<div class="slot${alt}">${ing(R.sk[i], '', 'unskew', i)}</div>`
        : `<div class="slot empty${alt}"></div>`;
    }
    const tray = R.order.words
      .map((w, i) => ing(w, (R.sk.includes(w) ? 'gone ' : '') + (R.hint === w ? 'hint' : ''), 'skew', i))
      .join('');
    const on = { tea: performance.now() < R.freezeUntil, charm: R.shield, sauce: R.sauce };
    const itemBtn = (k) =>
      `<button class="item${on[k] ? ' on' : ''}" id="it-${k}" data-a="use" data-v="${k}" ${S.items[k] > 0 && !on[k] ? '' : 'disabled'}><span>${ITEMS[k].ico}</span><em>${ITEMS[k].short}</em><b>${S.items[k]}</b></button>`;
    const bg = KD.ASSET.bg[lv];

    show('play', `
      <div class="hud">
        <span class="pill">${R.cfg.day}일째</span>
        <span class="pill">${hearts}</span>
        <span class="grow"></span>
        <span class="pill">💰 ${won(R.earned)}</span>
        <button data-a="music" data-v="short" title="배경음악 켜기/끄기">${musicLabel(true)}</button>
        <button data-a="chart">📖</button>
        <button data-a="quit">✕</button>
      </div>
      <div class="stage">
        <div class="scene lv${lv}${bg ? ' custom' : ''}"${bg ? ` style="background-image:url(assets/bg/level-${lv}.${bg})"` : ''}>
          <div class="lanterns"><i></i><i></i><i></i><i></i><i></i></div>
          ${KD.decorHtml(S)}
          <div class="guest" id="guest">${guestHtml(R.guest, R.mood)}</div>
          <div class="counter"></div>
          <div class="plate" id="plate"><svg viewBox="0 0 200 60" aria-hidden="true"><ellipse cx="100" cy="35" rx="96" ry="22" fill="#b9ae9c"/><ellipse cx="100" cy="30" rx="96" ry="22" fill="#fffaf0" stroke="#4a2a18" stroke-width="3"/><ellipse cx="100" cy="30" rx="68" ry="13" fill="none" stroke="#e6d9c3" stroke-width="3"/></svg></div>
          <div class="bubble">
            <b>사전 순서대로 끼워 주세요!</b>
            <div class="muted">손님 ${R.served + 1}/${R.cfg.customers}${many ? ` · 꼬치 ${R.oi + 1}/${R.orders.length}` : ''}${R.combo > 1 ? ` · 🔥 ${R.combo}연속` : ''}${R.shield ? ' · 🧧' : ''}${R.sauce ? ' · 🍯×2' : ''}</div>
            <div class="patience"><i id="pbar"></i></div>
          </div>
        </div>
        <div class="kitchen">
          ${fb}
          <div class="grill n${n}${anim === 'shake' ? ' shake' : ''}${R.sauce ? ' glazed' : ''}" id="grill">
            <div class="label"><span>◀ 사전에서 먼저</span><span>나중 ▶</span></div>
            <div class="skewer" id="skewer"><div class="stick"></div>${slots}</div>
            ${KD.flameHtml(S.up.grill)}
          </div>
          <div class="tray n${n}">${tray}</div>
          <div class="items">${ITEM_KEYS.map(itemBtn).join('')}</div>
          <div class="actions">
            <button class="primary serve" data-a="serve" ${R.sk.length === n && !R.lock ? '' : 'disabled'}>서빙!</button>
          </div>
        </div>
      </div>`);
    updateBar();
  }

  function updateBar() {
    const bar = document.getElementById('pbar');
    if (!bar) return;
    const ratio = Math.max(0, R.pat / R.patMax);
    bar.style.width = ratio * 100 + '%';
    const frozen = performance.now() < R.freezeUntil;
    bar.className = frozen ? 'frozen' : ratio > 0.6 ? '' : ratio > 0.3 ? 'mid' : 'low';
    const tea = document.getElementById('it-tea');
    if (tea && tea.classList.contains('on') && !frozen) {
      tea.classList.remove('on');
      tea.disabled = S.items.tea <= 0;
    }
    const m = moodOf(ratio);
    if (m !== R.mood) {
      R.mood = m;
      const g = document.getElementById('guest');
      if (g) g.innerHTML = guestHtml(R.guest, m);
    }
  }

  function skew(i) {
    if (R.lock) return;
    const w = R.order.words[i];
    if (R.sk.includes(w)) return;
    R.sk.push(w);
    R.hint = null;
    R.pauseUntil = 0;
    sfx.tap();
    renderPlay();
    slideIn(R.sk.length - 1);
  }

  // 새 재료가 꼬치 끝에서 제자리까지 미끄러져 들어간다
  function slideIn(k) {
    const sk = document.getElementById('skewer');
    const el = sk && sk.querySelectorAll('.slot')[k];
    if (!el || !el.firstElementChild || !el.animate) return;
    const dx = sk.getBoundingClientRect().right - el.getBoundingClientRect().right;
    el.firstElementChild.animate(
      [{ transform: `translateX(${dx}px)`, opacity: 0 }, { opacity: 1, offset: 0.15 }, { transform: 'translateX(0)' }],
      { duration: Math.min(420, 160 + dx * 0.5), easing: 'cubic-bezier(.25,.8,.35,1.15)' }
    );
  }

  // 축하 효과: 장면 위에 조각들을 뿌리고 1.6초 뒤 치운다
  const FX_COLORS = ['#ff5a5a', '#ffd23f', '#5ee07a', '#5ab4ff', '#ff8ad8'];
  function burst(scene, type) {
    const rnd = (a, b) => a + Math.random() * (b - a);
    const add = (cls, css, html) => {
      const e = document.createElement('i');
      e.className = 'fx ' + cls;
      e.style.cssText = css;
      if (html) e.innerHTML = html;
      scene.appendChild(e);
      setTimeout(() => e.remove(), 1800);
    };
    const col = (i) => FX_COLORS[i % FX_COLORS.length];
    if (type === 'star') {
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2, d = rnd(70, 140);
        add('fx-star', `left:55%;top:45%;color:${col(i)};--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d * 0.7}px;--r:${rnd(-200, 200)}deg;animation-delay:${rnd(0, 0.12)}s`, i % 3 ? '★' : '✦');
      }
    } else if (type === 'heart') {
      for (let i = 0; i < 12; i++) {
        add('fx-heart', `left:${rnd(25, 85)}%;top:${rnd(55, 80)}%;color:${['#ff5a7a', '#ff8ad8', '#ff3b5c'][i % 3]};font-size:${rnd(18, 34)}px;--dx:${rnd(-40, 40)}px;animation-delay:${rnd(0, 0.4)}s`, '♥');
      }
    } else if (type === 'bubble') {
      for (let i = 0; i < 12; i++) {
        const z = rnd(14, 34);
        add('fx-bubble', `left:${rnd(20, 90)}%;top:${rnd(60, 85)}%;width:${z}px;height:${z}px;--dx:${rnd(-50, 50)}px;animation-delay:${rnd(0, 0.4)}s`);
      }
    } else if (type === 'food') {
      for (let i = 0; i < 12; i++) {
        const id = KD.FOOD_IDS[Math.floor(Math.random() * KD.FOOD_IDS.length)];
        add('fx-food', `left:${rnd(10, 92)}%;--dx:${rnd(-30, 30)}px;--r:${rnd(-360, 360)}deg;animation-delay:${rnd(0, 0.45)}s`, KD.foodSvg(id));
      }
    } else if (type === 'firework') {
      [[35, 28], [72, 22], [55, 40]].forEach(([x, y], k) => {
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2, d = rnd(45, 70);
          add('fx-spark', `left:${x}%;top:${y}%;background:${col(k + i)};color:${col(k + i)};--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px;animation-delay:${k * 0.25}s`);
        }
      });
    } else {
      for (let i = 0; i < 18; i++) {
        add('confetti', `left:${30 + Math.random() * 50}%;background:${col(i)};--dx:${(Math.random() - 0.5) * 160}px;--r:${Math.random() * 720 - 360}deg;animation-delay:${Math.random() * 0.15}s`);
      }
    }
  }

  // 완성한 꼬치: 지글지글 연기 → 날아가서 손님 앞 접시에 내려앉는다
  function serveFx() {
    const grill = document.getElementById('grill');
    const sk = document.getElementById('skewer');
    const plate = document.getElementById('plate');
    if (!grill || !sk) return;
    grill.classList.add('cooked');
    for (let i = 0; i < 5; i++) {
      const s = document.createElement('span');
      s.className = 'smoke';
      s.style.left = 15 + i * 17 + '%';
      s.style.animationDelay = i * 0.07 + 's';
      grill.appendChild(s);
    }
    const scene = document.querySelector('.stage .scene');
    if (scene) {
      scene.classList.add('party');
      burst(scene, S.fx.cur);
    }
    const g = document.getElementById('guest');
    R.mood = 'happy';
    if (g) g.innerHTML = guestHtml(R.guest, 'happy');
    if (!plate || !sk.animate) return;

    // 꼬치를 복제해 화면 위에 띄운 뒤, 막대 가운데를 기준으로 접시까지 옮긴다
    const a = sk.getBoundingClientRect();
    const st = sk.querySelector('.stick').getBoundingClientRect();
    const p = plate.getBoundingClientRect();
    const fly = sk.cloneNode(true);
    fly.removeAttribute('id');
    fly.querySelectorAll('.word, .slot.empty').forEach((e) => e.remove());
    fly.classList.add('flyer');
    fly.style.setProperty('--fs', getComputedStyle(sk).getPropertyValue('--fs'));
    Object.assign(fly.style, { position: 'fixed', left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', margin: 0, zIndex: 50 });
    const ox = st.left + st.width / 2 - a.left;
    const oy = st.top + st.height / 2 - a.top;
    fly.style.transformOrigin = `${ox}px ${oy}px`;
    const s = (p.width * 1.3) / st.width;
    const dx = p.left + p.width / 2 - (a.left + ox);
    const dy = p.top + p.height * 0.3 - (a.top + oy);
    document.body.appendChild(fly);
    flyers.push(fly);
    sk.style.visibility = 'hidden';
    fly.animate(
      [
        { transform: 'none' },
        { transform: 'translateY(-26px)', offset: 0.3, easing: 'ease-in' },
        { transform: `translate(${dx}px, ${dy - 10}px) scale(${s})`, offset: 0.85, easing: 'ease-out' },
        { transform: `translate(${dx}px, ${dy}px) scale(${s})` },
      ],
      { duration: 850, delay: 250, fill: 'forwards' }
    );
  }

  function unskew(i) {
    if (R.lock) return;
    R.sk.splice(i, 1);
    R.pauseUntil = 0;
    sfx.off();
    renderPlay();
  }

  function prefixLen() {
    let p = 0;
    while (p < R.sk.length && R.sk[p] === R.order.answer[p]) p++;
    return p;
  }

  function serve() {
    const ans = R.order.answer;
    if (R.lock || R.sk.length < ans.length) return;
    if (R.sk.every((w, i) => w === ans[i])) return correct();

    // 순서가 처음 어긋난 이웃 두 낱말을 찾아 이유를 설명한다
    let i = 0;
    while (R.sk[i] < R.sk[i + 1]) i++;
    const late = R.sk[i];
    const early = R.sk[i + 1];
    const saved = R.shield;
    R.fb = {
      type: 'bad',
      html: `<div>${saved ? '🧧 <b>행운 부적이 지켜 줬어요! 감점 없음</b><br>' : ''}<b>'${early}'${pt(early, '이', '가')} '${late}'보다 먼저예요.</b><br>${KD.explain(early, late)}</div>`,
    };
    if (saved) {
      R.shield = false;
    } else {
      R.mistakes++;
      R.combo = 0;
      R.clean = false;
      R.pat = Math.max(1, R.pat - R.patMax * 0.15);
    }
    R.sk = R.sk.slice(0, prefixLen());
    R.pauseUntil = performance.now() + 5000; // 설명을 읽을 시간
    sfx.bad();
    renderPlay('shake');
  }

  function correct() {
    const n = R.order.answer.length;
    const base = Math.round((n * 20 * priceMult()) / 10) * 10;
    const tip = Math.round((base * 0.5 * (1 + 0.25 * S.up.grill + 0.1 * S.up.balloon) * (R.pat / R.patMax)) / 10) * 10;
    if (R.clean) R.combo++;
    R.bestCombo = Math.max(R.bestCombo, R.combo);
    const bonus = R.combo > 1 ? Math.round((base * 0.1 * (1 + 0.5 * S.up.lights) * Math.min(R.combo - 1, 5)) / 10) * 10 : 0;
    const total = (base + tip + bonus) * (R.sauce ? 2 : 1);
    R.earned += total;
    R.skewers++;
    R.lock = true;
    R.fb = {
      type: 'good',
      html: `맛있어요! +${won(total)}${R.sauce ? ' <span class="muted">&nbsp;(🍯 황금 소스 2배)</span>' : ''}${bonus ? ` <span class="muted">&nbsp;(🔥 연속 보너스)</span>` : ''}`,
    };
    sfx.good();
    renderPlay();
    serveFx();
    const run = R;
    setTimeout(() => {
      if (screen !== 'play' || R !== run) return;
      R.fb = null;
      if (R.oi + 1 < R.orders.length) {
        R.oi++;
        loadOrder();
      } else {
        R.served++;
        if (R.served >= R.cfg.customers) endDay(true);
        else nextCustomer();
      }
    }, 1800);
  }

  function timeout() {
    R.lock = true;
    R.hearts--;
    R.lost++;
    R.combo = 0;
    sfx.leave();
    const ans = R.order.answer;
    const why = ans.slice(1).map((w, i) => `<li>${KD.explain(ans[i], w)}</li>`).join('');
    openOv(`
      <div class="center">
        <div style="font-size:48px">😢</div>
        <h2 style="margin:4px 0 10px">손님이 기다리다 떠났어요</h2>
        <div class="muted" style="margin-bottom:8px">정답은 이 순서였어요</div>
        ${chain(ans)}
      </div>
      <ol style="font-size:15px;line-height:1.5;padding-left:20px">${why}</ol>
      <div class="stack"><button class="primary" data-a="afterLeave">${R.hearts > 0 ? '다음 손님 받기' : '가게 문 닫기'}</button></div>`);
  }

  function afterLeave() {
    closeOv();
    if (R.hearts <= 0) return endDay(false);
    R.served++;
    if (R.served >= R.cfg.customers) endDay(true);
    else nextCustomer();
  }

  function useItem(k) {
    if (R.lock || S.items[k] <= 0) return;
    const now = performance.now();
    if ((k === 'tea' && now < R.freezeUntil) || (k === 'charm' && R.shield) || (k === 'sauce' && R.sauce)) return;
    S.items[k]--;
    save();
    sfx.tap();
    if (k === 'hint') {
      R.sk = R.sk.slice(0, prefixLen());
      R.hint = R.order.answer[R.sk.length];
    } else if (k === 'time') {
      R.pat = Math.min(R.patMax, R.pat + R.patMax * 0.5);
    } else if (k === 'tea') {
      R.freezeUntil = now + 10000;
      R.fb = { type: 'good', html: '🍵 손님이 보리차를 마시며 기다려요 (10초)' };
    } else if (k === 'charm') {
      R.shield = true;
      R.fb = { type: 'good', html: '🧧 행운 부적! 다음 한 번은 틀려도 괜찮아요' };
    } else if (k === 'sauce') {
      R.sauce = true;
      R.fb = { type: 'good', html: '🍯 황금 소스를 발랐어요! 이 꼬치는 2배 가격' };
    } else {
      R.sk = [...R.order.answer];
      R.clean = false;
      renderPlay();
      return serve();
    }
    renderPlay();
  }

  // ---------- 하루 마감 ----------
  function endDay(clear) {
    const day = R.cfg.day;
    const gain = clear ? R.earned : Math.floor(R.earned / 20) * 10;
    const before = levelIdx(S.xp);
    S.coins += gain;
    S.xp += gain;
    const after = levelIdx(S.xp);
    let stars = 0;
    if (clear) {
      stars = R.lost === 0 && R.mistakes <= 1 ? 3 : R.lost <= 1 ? 2 : 1;
      S.stars[day] = Math.max(S.stars[day] || 0, stars);
      S.day = day + 1;
      sfx.clear();
    }
    save();
    const starHtml = [1, 2, 3].map((i) => `<span class="${i <= stars ? '' : 'off'}">⭐</span>`).join('');
    const r = R;
    R = null;
    show('result', `
      <div class="title">
        <div class="card center">
          <div class="muted">${day}일째 영업 ${clear ? '마감' : '실패'}</div>
          <h2 style="margin:6px 0;font-size:30px">${clear ? '오늘 장사 끝!' : '하트를 모두 잃었어요'}</h2>
          <div class="muted">${clear ? `수고했어요, ${ownerName()} 사장님!` : `힘내요, ${ownerName()} 사장님!`}</div>
          ${clear ? `<div class="stars">${starHtml}</div>` : '<div class="muted">번 돈의 절반만 챙기고 같은 날을 다시 도전해요.</div>'}
          <table class="sum">
            <tr><td>완성한 꼬치</td><td>${r.skewers}개</td></tr>
            <tr><td>틀린 횟수</td><td>${r.mistakes}번</td></tr>
            <tr><td>떠난 손님</td><td>${r.lost}명</td></tr>
            <tr><td>최고 연속</td><td>${r.bestCombo}연속</td></tr>
            <tr><td>오늘 번 돈</td><td>${won(gain)}</td></tr>
          </table>
          ${after > before ? `<div class="levelup">🎉 가게가 '${LEVELS[after].icon} ${LEVELS[after].name}'${pt(LEVELS[after].name, '으로', '로')} 커졌어요! 꼬치 값이 올라요.</div>` : ''}
          <div class="stack">
            <button class="primary" data-a="intro" style="font-size:22px">${clear ? `${S.day}일째로 넘어가기` : '다시 도전하기'}</button>
            <button class="gold" data-a="shop">🛒 상점 들르기</button>
            <button data-a="title">처음 화면</button>
          </div>
        </div>
      </div>`);
  }

  // ---------- 상점 ----------
  const upPrice = (k) => UPS[k].price * (S.up[k] + 1);
  function shop() {
    const lv = levelIdx(S.xp) + 1;
    const bg = KD.ASSET.bg[lv];
    const item = (k) => `
      <div class="goods">
        <div class="ico">${ITEMS[k].ico}</div>
        <div class="grow"><b>${ITEMS[k].name}</b> <span class="muted">가진 수 ${S.items[k]}</span><div class="muted">${ITEMS[k].desc}</div></div>
        <button data-a="buy" data-v="${k}" ${S.coins >= ITEMS[k].price ? '' : 'disabled'}>${won(ITEMS[k].price)}</button>
      </div>`;
    const up = (k) => {
      const full = S.up[k] >= UPS[k].max;
      return `
      <div class="goods">
        <div class="ico">${UPS[k].ico}</div>
        <div class="grow"><b>${UPS[k].name}</b> <span class="muted">${S.up[k]}/${UPS[k].max}단계</span>
          <div class="muted">효과: ${UPS[k].desc}</div><div class="look">👀 ${UPS[k].look}</div></div>
        <button data-a="upgrade" data-v="${k}" ${!full && S.coins >= upPrice(k) ? '' : 'disabled'}>${full ? '완료' : won(upPrice(k))}</button>
      </div>`;
    };
    const fx = (k) => {
      const own = S.fx.own.includes(k);
      const cur = S.fx.cur === k;
      const btn = cur
        ? '<button disabled>사용 중</button>'
        : own
          ? `<button data-a="fxUse" data-v="${k}">사용하기</button>`
          : `<button data-a="fxBuy" data-v="${k}" ${S.coins >= FX[k].price ? '' : 'disabled'}>${won(FX[k].price)}</button>`;
      return `
      <div class="goods${cur ? ' using' : ''}">
        <div class="ico">${FX[k].ico}</div>
        <div class="grow"><b>${FX[k].name}</b>${own ? ' <span class="muted">가지고 있음</span>' : ''}<div class="muted">${FX[k].desc}</div></div>
        <button class="ghost dark" data-a="fxTry" data-v="${k}">미리 보기</button>
        ${btn}
      </div>`;
    };
    show('shop', `
      <div class="card shop">
        <div class="row"><h2 class="grow" style="margin:0;font-size:28px">🛒 상점</h2><span class="big" style="font-size:20px">💰 ${won(S.coins)}</span></div>
        <h3>우리 가게 미리보기</h3>
        <div class="scene preview lv${lv}${bg ? ' custom' : ''}"${bg ? ` style="background-image:url(assets/bg/level-${lv}.${bg})"` : ''}>
          <div class="lanterns"><i></i><i></i><i></i><i></i><i></i></div>
          ${KD.decorHtml(S)}
          <div class="counter"></div>
        </div>
        ${S.up.grill ? `<div class="grill-preview">${KD.flameHtml(S.up.grill)}</div>` : ''}
        <h3>축하 효과 <span class="muted">맞게 서빙하면 터져요 · 하나 골라 써요</span></h3>
        ${Object.keys(FX).map(fx).join('')}
        <h3>가게 꾸미기 <span class="muted">계속 유지 · 가게에 바로 보여요</span></h3>
        ${Object.keys(UPS).map(up).join('')}
        <h3>쓰면 사라지는 아이템 <span class="muted">영업 중에 눌러 써요</span></h3>
        ${ITEM_KEYS.map(item).join('')}
        <div class="stack">
          <button class="primary" data-a="intro">🍢 ${S.day}일째 영업 시작</button>
          <button data-a="title">처음 화면</button>
        </div>
      </div>`);
  }

  function privacy() {
    openOv(`
      <div class="policy">
        <h2 style="margin:0 0 4px">개인정보처리방침</h2>
        <div class="muted">시행일: 2026년 12월 18일</div>
        <h3>1. 수집하는 개인정보</h3>
        <p>'사전 꼬치 가게'는 개인정보를 <b>수집하지 않습니다</b>. 회원 가입이나 로그인이 없고, 입력한 내용을 서버로 보내거나 따로 모으지 않습니다.</p>
        <h3>2. 이 기기에만 저장되는 정보</h3>
        <p>게임을 이어서 할 수 있도록 다음 내용을 지금 쓰는 기기의 브라우저 저장소(localStorage)에만 저장합니다.</p>
        <ul><li>사장님 이름</li><li>게임 진행 기록(영업일, 번 돈, 아이템, 가게 꾸미기, 별, 효과음·배경음악 설정)</li></ul>
        <p>이 정보는 기기 밖으로 나가지 않으며, 담당 교사를 포함해 다른 사람이 볼 수 없습니다.</p>
        <h3>3. 이름은 별명으로</h3>
        <p>사장님 이름에는 실명 대신 <b>별명</b>을 쓰는 것을 권장합니다. 여러 사람이 함께 쓰는 기기에서는 다른 사람이 이름을 볼 수 있어요.</p>
        <h3>4. 저장된 정보 지우기</h3>
        <p>첫 화면 아래의 <b>'처음부터 다시'</b>를 누르면 이름과 진행 기록이 모두 지워집니다. 브라우저 설정에서 이 사이트의 데이터를 삭제해도 지워집니다.</p>
        <h3>5. 외부 서비스</h3>
        <p>글꼴을 불러오기 위해 jsDelivr(글꼴 전송 서비스)에 접속하며, 게임 파일은 이 게임을 올려 둔 웹 서비스에서 받아 옵니다. 이 과정에서 접속 기록(IP 주소, 브라우저 종류 등)이 해당 서비스에 남을 수 있으며, 이는 각 서비스의 방침을 따릅니다. 광고나 이용자 분석 도구는 쓰지 않습니다.</p>
        <h3>6. 방침의 변경</h3>
        <p>친구와 대결하기 등 새 기능이 생겨 처리하는 정보가 달라지면 이 방침을 고치고 시행일을 바꿔 알립니다.</p>
        <h3>7. 문의</h3>
        <p>담당: 서울원광초등학교 나혜진</p>
        <div class="stack"><button class="primary" data-a="closeOv">닫기</button></div>
      </div>`);
  }

  function about() {
    openOv(`
      <div class="policy">
        <h2 style="margin:0 0 4px">게임 안내</h2>
        <p>'사전 꼬치 가게'는 낱말을 <b>국어사전에 실리는 순서</b>대로 꼬치에 끼우며 사전 찾는 법을 익히는 학습 게임이에요.</p>
        <ul>
          <li>첫 자음자 → 모음자 → 받침 → 둘째 글자 순서로 비교해요.</li>
          <li>틀리면 어느 낱말이 왜 먼저인지 알려 줘요.</li>
          <li>날이 갈수록 규칙이 어려워지고, 번 돈으로 아이템과 가게 꾸미기를 살 수 있어요.</li>
        </ul>
        <p class="muted">담당: 서울원광초등학교 나혜진</p>
        <div class="stack"><button class="primary" data-a="closeOv">닫기</button></div>
      </div>`);
  }

  function chart() {
    openOv(`
      <div class="chart">
        <h2 style="margin:0">📖 사전에 실리는 순서</h2>
        <h3>① 첫 자음자</h3><p>${KD.CHO.join(' ')}</p>
        <h3>② 모음자</h3><p>${KD.JUNG.join(' ')}</p>
        <h3>③ 받침</h3><p>(없음) ${KD.JONG.slice(1).join(' ')}</p>
        <div class="muted" style="margin-top:10px">첫 글자가 같으면 둘째 글자를 같은 방법으로 비교해요. 순서표를 보는 동안 시간은 멈춰요.</div>
        <div class="stack"><button class="primary" data-a="closeOv">닫기</button></div>
      </div>`);
  }

  // ---------- 입력 ----------
  const actions = {
    title, intro, shop, chart, closeOv, privacy, about, afterLeave, serve,
    start: startDay,
    skew: (v) => skew(+v),
    unskew: (v) => unskew(+v),
    use: useItem,
    rename: nameScreen,
    setName: () => {
      const inp = document.getElementById('owner');
      const v = inp ? inp.value.trim() : '';
      if (!v) {
        document.getElementById('nameErr').textContent = '이름을 한 글자 이상 적어 주세요.';
        return;
      }
      S.name = v.slice(0, 8);
      save();
      title();
    },
    mute: () => { S.mute = !S.mute; save(); title(); },
    music: () => {
      S.music = !S.music;
      save();
      unlocked = true;
      applyBgm();
      document.querySelectorAll('[data-a="music"]').forEach((b) => { b.innerHTML = musicLabel(b.dataset.v === 'short'); });
    },
    reset: () => {
      if (confirm('저장된 기록을 지우고 1일째부터 다시 시작할까요?')) { S = fresh(); save(); title(); }
    },
    quit: () => {
      openOv(`<div class="center"><h2 style="margin-top:0">영업을 그만둘까요?</h2><div class="muted">오늘 번 돈은 사라져요.</div>
        <div class="stack"><button class="primary" data-a="closeOv">계속하기</button><button data-a="quitYes">그만두기</button></div></div>`);
    },
    quitYes: () => { closeOv(); title(); },
    buy: (k) => {
      if (S.coins < ITEMS[k].price) return;
      S.coins -= ITEMS[k].price; S.items[k]++; save(); sfx.good(); shop();
    },
    fxTry: (k) => {
      const box = document.querySelector('.scene.preview');
      if (!box) return;
      box.scrollIntoView({ behavior: 'smooth', block: 'center' });
      box.classList.remove('party');
      void box.offsetWidth;
      box.classList.add('party');
      setTimeout(() => burst(box, k), 250);
    },
    fxBuy: (k) => {
      if (!FX[k] || S.fx.own.includes(k) || S.coins < FX[k].price) return;
      S.coins -= FX[k].price;
      S.fx.own.push(k);
      S.fx.cur = k;
      save(); sfx.clear(); shop();
      actions.fxTry(k);
    },
    fxUse: (k) => {
      if (!S.fx.own.includes(k)) return;
      S.fx.cur = k;
      save(); sfx.tap(); shop();
      actions.fxTry(k);
    },
    upgrade: (k) => {
      const p = upPrice(k);
      if (S.coins < p || S.up[k] >= UPS[k].max) return;
      S.coins -= p; S.up[k]++; save(); sfx.clear(); shop();
      const box = document.querySelector('.scene.preview');
      if (box) box.classList.add('flash');
    },
  };
  function onClick(e) {
    const t = e.target.closest('[data-a]');
    if (!t || t.disabled) return;
    const fn = actions[t.dataset.a];
    if (fn) fn(t.dataset.v);
  }
  app.addEventListener('click', onClick);
  ov.addEventListener('click', onClick);
  if (foot) foot.addEventListener('click', onClick);

  // ---------- 시간 ----------
  let last = performance.now();
  function tick(t) {
    const dt = Math.min(0.1, (t - last) / 1000);
    last = t;
    if (screen === 'play' && R && !R.lock && !overlayOpen && t > R.pauseUntil && t > R.freezeUntil) {
      R.pat -= dt;
      if (R.pat <= 0) timeout();
      else updateBar();
    } else if (screen === 'play' && R && t <= R.freezeUntil) {
      updateBar();
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  title();
})();
