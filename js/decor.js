// 가게 꾸미기(업그레이드)를 화면에 그리는 코드: 간판, 꼬마전구, 라디오, 행운 고양이, 비눗방울 기계, 강아지 점원, 풍선, 그릴 불꽃
(function () {
  const KD = (window.KD = window.KD || {});

  KD.esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const BULB_COLORS = ['#ff5a5a', '#ffd23f', '#5ee07a', '#5ab4ff', '#ff8ad8'];

  // 위에서 늘어진 전구 줄: 4개의 처진 줄 + 줄마다 전구 3개
  function lights(level) {
    if (!level) return '';
    const segs = 4;
    let wire = '';
    let bulbs = '';
    let k = 0;
    for (let s = 0; s < segs; s++) {
      const x0 = (s / segs) * 100;
      const x1 = ((s + 1) / segs) * 100;
      wire += `M${x0} 2 Q${(x0 + x1) / 2} 26 ${x1} 2 `;
      for (const t of [0.2, 0.5, 0.8]) {
        const x = x0 + t * (x1 - x0);
        const y = 2 * (1 - t) ** 2 + 2 * (1 - t) * t * 26 + 2 * t * t;
        const c = level === 1 ? '#ffe9a8' : BULB_COLORS[k % BULB_COLORS.length];
        bulbs += `<i style="left:${x}%;top:${y}px;--c:${c}"></i>`;
        k++;
      }
    }
    return `<div class="deco-lights l${level}"><svg viewBox="0 0 100 30" preserveAspectRatio="none"><path d="${wire}" fill="none" stroke="#3a2416" stroke-width="1.2" vector-effect="non-scaling-stroke"/></svg>${bulbs}</div>`;
  }

  const RADIO = `<svg viewBox="0 0 60 50" aria-hidden="true">
    <g class="ant"><line x1="44" y1="16" x2="54" y2="3" stroke="#4a2a18" stroke-width="3" stroke-linecap="round"/><circle cx="54" cy="3" r="3" fill="#ffd23f" stroke="#4a2a18" stroke-width="1.5"/></g>
    <rect x="4" y="16" width="52" height="32" rx="9" fill="#d8432e" stroke="#4a2a18" stroke-width="3"/>
    <g class="spk"><circle cx="20" cy="32" r="10" fill="#f6e6c6" stroke="#4a2a18" stroke-width="2.5"/>
    <circle cx="20" cy="32" r="5" fill="#e6cfa6" stroke="#8a6f5b" stroke-width="1.5"/></g>
    <rect x="34" y="23" width="16" height="9" rx="2" fill="#fff6e4" stroke="#4a2a18" stroke-width="2"/>
    <rect class="eq" x="36" y="25" width="12" height="5" fill="#5ee07a"/>
    <circle cx="38" cy="40" r="3.5" fill="#f2b33d" stroke="#4a2a18" stroke-width="2"/><circle cx="47" cy="40" r="3.5" fill="#5ab4ff" stroke="#4a2a18" stroke-width="2"/></svg>`;

  const CAT = `<svg viewBox="0 0 60 66" aria-hidden="true">
    <path d="M12 64 Q8 38 18 30 L14 12 L24 22 Q30 20 36 22 L46 12 L42 30 Q52 38 48 64 Z" fill="#fffaf0" stroke="#4a2a18" stroke-width="3" stroke-linejoin="round"/>
    <path d="M17 16 L22 22 L18 24Z M43 16 L38 22 L42 24Z" fill="#f4a3a8"/>
    <g class="blink"><circle cx="24" cy="32" r="2.6" fill="#4a2a18"/><circle cx="36" cy="32" r="2.6" fill="#4a2a18"/></g>
    <ellipse cx="19" cy="37" rx="3" ry="1.8" fill="#f4a3a8" opacity=".8"/><ellipse cx="41" cy="37" rx="3" ry="1.8" fill="#f4a3a8" opacity=".8"/>
    <path d="M27 37 Q30 40 33 37" fill="none" stroke="#4a2a18" stroke-width="2" stroke-linecap="round"/>
    <path d="M16 44 Q30 50 44 44" fill="none" stroke="#d8432e" stroke-width="4" stroke-linecap="round"/>
    <circle cx="30" cy="49" r="3.5" fill="#f2b33d" stroke="#4a2a18" stroke-width="1.5"/>
    <ellipse cx="22" cy="60" rx="6" ry="4" fill="#fffaf0" stroke="#4a2a18" stroke-width="2.5"/>
    <g class="paw"><path d="M44 46 Q54 40 52 26" fill="none" stroke="#4a2a18" stroke-width="10" stroke-linecap="round"/><path d="M44 46 Q54 40 52 26" fill="none" stroke="#fffaf0" stroke-width="5.5" stroke-linecap="round"/></g></svg>`;

  // 강아지 점원: 꼬리 살랑, 귀 팔랑, 서빙하면 폴짝
  const DOG = `<svg viewBox="0 0 70 66" aria-hidden="true">
    <g class="tail"><path d="M48 52 Q64 48 63 32" fill="none" stroke="#4a2a18" stroke-width="9" stroke-linecap="round"/><path d="M48 52 Q64 48 63 32" fill="none" stroke="#e9b26b" stroke-width="4.5" stroke-linecap="round"/></g>
    <ellipse cx="34" cy="52" rx="18" ry="13" fill="#e9b26b" stroke="#4a2a18" stroke-width="3"/>
    <ellipse cx="34" cy="55" rx="9" ry="7" fill="#fff3dc"/>
    <ellipse cx="25" cy="63" rx="6" ry="3.5" fill="#fff3dc" stroke="#4a2a18" stroke-width="2.5"/><ellipse cx="43" cy="63" rx="6" ry="3.5" fill="#fff3dc" stroke="#4a2a18" stroke-width="2.5"/>
    <path d="M22 41 Q34 47 46 41" fill="none" stroke="#5ab4ff" stroke-width="5" stroke-linecap="round"/>
    <circle cx="34" cy="27" r="16" fill="#f3c98a" stroke="#4a2a18" stroke-width="3"/>
    <g class="ear l"><path d="M21 16 Q9 20 13 36 Q22 34 23 22Z" fill="#a8683a" stroke="#4a2a18" stroke-width="2.5" stroke-linejoin="round"/></g>
    <g class="ear r"><path d="M47 16 Q59 20 55 36 Q46 34 45 22Z" fill="#a8683a" stroke="#4a2a18" stroke-width="2.5" stroke-linejoin="round"/></g>
    <g class="blink"><circle cx="28" cy="26" r="2.6" fill="#4a2a18"/><circle cx="40" cy="26" r="2.6" fill="#4a2a18"/></g>
    <ellipse cx="34" cy="32" rx="3.5" ry="2.6" fill="#4a2a18"/>
    <path d="M30 36 Q34 39 38 36" fill="none" stroke="#4a2a18" stroke-width="2" stroke-linecap="round"/>
    <path class="tongue" d="M32 37.5 Q34 44 36 37.5Z" fill="#ff7a8a" stroke="#4a2a18" stroke-width="1.5"/>
    <ellipse cx="23" cy="32" rx="3" ry="1.8" fill="#f4a3a8" opacity=".8"/><ellipse cx="45" cy="32" rx="3" ry="1.8" fill="#f4a3a8" opacity=".8"/></svg>`;

  // 비눗방울 기계: 바람개비가 돌고 방울이 퐁퐁
  const BUBBLER = `<svg viewBox="0 0 60 58" aria-hidden="true">
    <g class="fan"><path d="M30 18 L30 2 Q40 6 30 18 Z M30 18 L46 18 Q42 28 30 18 Z M30 18 L30 34 Q20 30 30 18 Z M30 18 L14 18 Q18 8 30 18 Z" fill="#ff8ad8" stroke="#4a2a18" stroke-width="2" stroke-linejoin="round"/><circle cx="30" cy="18" r="3" fill="#ffd23f" stroke="#4a2a18" stroke-width="1.5"/></g>
    <rect x="27" y="30" width="6" height="8" fill="#8a6f5b" stroke="#4a2a18" stroke-width="2"/>
    <rect x="8" y="36" width="44" height="20" rx="7" fill="#5ab4ff" stroke="#4a2a18" stroke-width="3"/>
    <circle cx="20" cy="46" r="4" fill="#fff6e4" stroke="#4a2a18" stroke-width="2"/><circle cx="40" cy="46" r="4" fill="#fff6e4" stroke="#4a2a18" stroke-width="2"/>
    <path d="M27 49 Q30 52 33 49" fill="none" stroke="#4a2a18" stroke-width="2" stroke-linecap="round"/></svg>`;

  const BALLOON_COLORS = ['#ff5a5a', '#ffd23f', '#5ab4ff'];
  const balloon = (c) => `<svg viewBox="0 0 30 92" aria-hidden="true">
    <path d="M15 33 Q9 46 15 58 Q21 70 15 92" fill="none" stroke="#4a2a18" stroke-width="1.5"/>
    <path d="M12 34 L18 34 L15 30Z" fill="${c}" stroke="#4a2a18" stroke-width="1.5" stroke-linejoin="round"/>
    <ellipse cx="15" cy="16" rx="13" ry="15" fill="${c}" stroke="#4a2a18" stroke-width="2.5"/>
    <ellipse cx="10" cy="10" rx="3" ry="5" fill="#fff" opacity=".55" transform="rotate(20 10 10)"/></svg>`;

  // 가게 풍경 위에 겹쳐 그릴 장식들
  KD.decorHtml = function (S) {
    const name = KD.esc(S.name || '우리');
    const notes = ['♪', '♫', '♪', '♬', '♫', '♪'].slice(0, S.up.radio * 2).map((n) => `<b>${n}</b>`).join('');
    const up = S.up;
    return (
      lights(S.up.lights) +
      `<div class="signboard sb${S.up.sign}"><span>${name}네 꼬치</span></div>` +
      (S.up.radio ? `<div class="radio-box r${S.up.radio}">${RADIO}<div class="notes">${notes}</div></div>` : '') +
      (S.up.cat ? `<div class="lucky-cat">${CAT}</div>` : '') +
      (up.bubble ? `<div class="bubbler">${BUBBLER}<div class="soap">${'<i></i>'.repeat(7)}</div></div>` : '') +
      (up.dog ? `<div class="dog">${DOG}<b class="heart">♥</b></div>` : '') +
      (up.balloon ? `<div class="balloons">${BALLOON_COLORS.slice(0, up.balloon).map((c, i) => `<span style="--i:${i}">${balloon(c)}</span>`).join('')}</div>` : '')
    );
  };

  // 그릴 아래 불꽃 (숯불 그릴 업그레이드)
  KD.flameHtml = (level) => (level ? `<div class="flames f${level}"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>` : '');
})();
