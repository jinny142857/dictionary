// 문제(주문) 생성기와 날짜별 난이도. 난수는 시드 기반이라 같은 시드면 같은 문제가 나온다(대결용).
(function () {
  const KD = (window.KD = window.KD || {});

  KD.rng = function (seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  const pick = (arr, rng) => arr[Math.floor(rng() * arr.length)];
  function shuffle(arr, rng) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  KD.shuffle = shuffle;

  const cho = (w) => KD.split(w[0])[0];
  const choJung = (w) => { const s = KD.split(w[0]); return s[0] * 100 + s[1]; };
  const jung = (w) => KD.split(w[0])[1];
  const jong = (w) => KD.split(w[0])[2];

  function distinctBy(list, key, n, rng) {
    const seen = new Set();
    const out = [];
    for (const w of shuffle(list, rng)) {
      const k = key(w);
      if (seen.has(k)) continue;
      seen.add(k);
      out.push(w);
      if (out.length === n) break;
    }
    return out;
  }

  // groupKey로 묶은 뒤, subKey가 서로 다른 낱말을 n개 뽑을 수 있는 묶음에서 고른다
  function fromGroup(pool, groupKey, subKey, n, rng) {
    const groups = new Map();
    for (const w of pool) {
      const k = groupKey(w);
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(w);
    }
    const sized = [...groups.values()].map((g) => ({ g, size: new Set(g.map(subKey)).size }));
    let ok = sized.filter((x) => x.size >= n);
    if (!ok.length) {
      const max = Math.max(...sized.map((x) => x.size));
      ok = sized.filter((x) => x.size === max);
    }
    return distinctBy(pick(ok, rng).g, subKey, n, rng);
  }

  // mode: cho | choD | jung | jong | syl2 | mix | mix2
  KD.makeOrder = function (mode, n, rng, adv) {
    const pool = adv ? KD.WORDS_ALL : KD.WORDS_BASIC;
    const same = (w) => w;
    let words;
    if (mode === 'cho') {
      words = distinctBy(pool.filter((w) => !KD.DOUBLE_CHO.includes(cho(w))), cho, n, rng);
    } else if (mode === 'choD') {
      const d = pick(KD.DOUBLE_CHO, rng);
      const a = pick(pool.filter((w) => cho(w) === d), rng);
      const b = pick(pool.filter((w) => cho(w) === d - 1), rng);
      const rest = distinctBy(pool.filter((w) => cho(w) !== d && cho(w) !== d - 1), cho, n - 2, rng);
      words = [a, b, ...rest];
    } else if (mode === 'jung') {
      words = fromGroup(pool, cho, jung, n, rng);
    } else if (mode === 'jong') {
      words = fromGroup(pool, choJung, jong, n, rng);
    } else if (mode === 'syl2') {
      words = fromGroup(pool.filter((w) => w.length >= 2), (w) => w[0], same, n, rng);
    } else if (mode === 'mix2') {
      words = fromGroup(pool, choJung, same, n, rng);
    } else {
      words = fromGroup(pool, cho, same, n, rng);
    }
    // 모자라면 같은 첫 자음자 낱말로, 그래도 모자라면 아무 낱말로 채운다
    if (words.length < n) {
      const c = cho(words[0]);
      const extra = shuffle(pool.filter((w) => cho(w) === c && !words.includes(w)), rng);
      words = words.concat(extra.slice(0, n - words.length));
    }
    if (words.length < n) {
      const extra = shuffle(pool.filter((w) => !words.includes(w)), rng);
      words = words.concat(extra.slice(0, n - words.length));
    }
    const answer = KD.sortWords(words);
    let tray = shuffle(words, rng);
    for (let i = 0; i < 10 && tray.every((w, k) => w === answer[k]); i++) tray = shuffle(words, rng);
    return { mode, words: tray, answer };
  };

  KD.LESSONS = {
    cho: {
      title: '첫 자음자를 비교해요',
      text: '낱말의 첫 자음자가 사전에 실리는 순서대로 놓아요.',
      order: 'ㄱ ㄴ ㄷ ㄹ ㅁ ㅂ ㅅ ㅇ ㅈ ㅊ ㅋ ㅌ ㅍ ㅎ',
      ex: ['나비', '다리', '사과'],
    },
    choD: {
      title: '쌍자음은 짝꿍 바로 뒤!',
      text: 'ㄲ은 ㄱ 다음, ㄸ은 ㄷ 다음처럼 쌍자음은 짝꿍 자음자 바로 뒤에 와요.',
      order: 'ㄱ ㄲ ㄴ ㄷ ㄸ ㄹ ㅁ ㅂ ㅃ ㅅ ㅆ ㅇ ㅈ ㅉ ㅊ ㅋ ㅌ ㅍ ㅎ',
      ex: ['가방', '까치', '나무'],
    },
    jung: {
      title: '첫 자음자가 같으면 모음자!',
      text: '첫 자음자가 같은 낱말은 모음자의 순서를 비교해요.',
      order: 'ㅏ ㅐ ㅑ ㅒ ㅓ ㅔ ㅕ ㅖ ㅗ ㅘ ㅙ ㅚ ㅛ ㅜ ㅝ ㅞ ㅟ ㅠ ㅡ ㅢ ㅣ',
      ex: ['나비', '너구리', '노래', '누나'],
    },
    jong: {
      title: '모음자도 같으면 받침!',
      text: '자음자와 모음자가 모두 같으면 받침을 비교해요. 받침이 없는 글자가 가장 먼저예요.',
      order: '(없음) ㄱ ㄴ ㄷ ㄹ ㅁ ㅂ ㅅ ㅇ ㅈ ㅊ ㅋ ㅌ ㅍ ㅎ',
      ex: ['가방', '각도', '간식', '감자'],
    },
    syl2: {
      title: '첫 글자가 같으면 둘째 글자!',
      text: '첫 글자가 똑같으면 둘째 글자를 같은 방법(자음자 → 모음자 → 받침)으로 비교해요.',
      order: '첫 글자 → 둘째 글자 → 셋째 글자',
      ex: ['사과', '사람', '사랑', '사자'],
    },
    mix: {
      title: '종합 주문',
      text: '첫 자음자가 같은 낱말들이 섞여 나와요. 모음자, 받침, 둘째 글자까지 차례로 살펴요.',
      order: '자음자 → 모음자 → 받침 → 다음 글자',
      ex: ['가방', '간식', '거울', '고래'],
    },
    mix2: {
      title: '달인의 주문',
      text: '첫 자음자와 모음자까지 같은 낱말들이에요. 받침과 둘째 글자를 꼼꼼히 살펴요.',
      order: '자음자 → 모음자 → 받침 → 다음 글자',
      ex: ['바다', '바람', '박수', '반지'],
    },
  };

  const STAGES = [
    { main: 'cho', n: 3 },
    { main: 'cho', n: 4 },
    { main: 'choD', n: 4 },
    { main: 'jung', n: 3 },
    { main: 'jung', n: 4 },
    { main: 'jong', n: 3 },
    { main: 'jong', n: 4 },
    { main: 'syl2', n: 4 },
    { main: 'mix', n: 4 },
    { main: 'mix2', n: 4 },
  ];
  const ALL_MODES = ['cho', 'choD', 'jung', 'jong', 'syl2', 'mix', 'mix2'];

  // 날짜(day, 1부터)에 따른 영업 조건
  KD.dayConfig = function (day) {
    const st = STAGES[day - 1];
    const main = st ? st.main : ['mix', 'mix2', 'syl2', 'jong'][(day - 11) % 4];
    const n = st ? st.n : day < 15 ? 5 : 6;
    const review = ALL_MODES.slice(0, ALL_MODES.indexOf(main));
    return {
      day,
      main,
      n,
      review, // 이미 배운 규칙(복습용)
      reviewRate: day >= 4 ? 0.3 : 0,
      customers: Math.min(8, 4 + Math.floor((day - 1) / 3)),
      maxSkewers: day < 6 ? 1 : day < 16 ? 2 : 3,
      multiRate: day < 6 ? 0 : Math.min(0.7, 0.25 + (day - 6) * 0.04),
      adv: day >= 9,
      lesson: KD.LESSONS[main],
    };
  };

  // 손님 한 명의 주문(꼬치 여러 개)을 만든다
  KD.makeCustomer = function (cfg, rng) {
    let count = 1;
    while (count < cfg.maxSkewers && rng() < cfg.multiRate) count++;
    const orders = [];
    for (let i = 0; i < count; i++) {
      const mode = cfg.review.length && rng() < cfg.reviewRate ? pick(cfg.review, rng) : cfg.main;
      orders.push(KD.makeOrder(mode, cfg.n, rng, cfg.adv));
    }
    return orders;
  };
})();
