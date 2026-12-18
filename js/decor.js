// 가게 꾸미기(업그레이드)를 화면에 그리는 코드: 간판, 꼬마전구, 라디오, 행운 고양이, 그릴 불꽃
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

  const RADIO = `<svg viewBox="0 0 60 48" aria-hidden="true">
    <line x1="44" y1="14" x2="54" y2="2" stroke="#4a2a18" stroke-width="3" stroke-linecap="round"/>
    <rect x="4" y="14" width="52" height="32" rx="8" fill="#d8432e" stroke="#4a2a18" stroke-width="3"/>
    <circle cx="20" cy="30" r="9" fill="#f6e6c6" stroke="#4a2a18" stroke-width="2.5"/>
    <g fill="#8a6f5b"><circle cx="17" cy="27" r="1.5"/><circle cx="23" cy="27" r="1.5"/><circle cx="17" cy="33" r="1.5"/><circle cx="23" cy="33" r="1.5"/><circle cx="20" cy="30" r="1.5"/></g>
    <rect x="34" y="22" width="16" height="8" rx="2" fill="#fff6e4" stroke="#4a2a18" stroke-width="2"/>
    <circle cx="42" cy="38" r="4" fill="#f2b33d" stroke="#4a2a18" stroke-width="2"/></svg>`;

  const CAT = `<svg viewBox="0 0 60 66" aria-hidden="true">
    <path d="M12 64 Q8 38 18 30 L14 12 L24 22 Q30 20 36 22 L46 12 L42 30 Q52 38 48 64 Z" fill="#fffaf0" stroke="#4a2a18" stroke-width="3" stroke-linejoin="round"/>
    <path d="M17 16 L22 22 L18 24Z M43 16 L38 22 L42 24Z" fill="#f4a3a8"/>
    <circle cx="24" cy="32" r="2.6" fill="#4a2a18"/><circle cx="36" cy="32" r="2.6" fill="#4a2a18"/>
    <path d="M27 37 Q30 40 33 37" fill="none" stroke="#4a2a18" stroke-width="2" stroke-linecap="round"/>
    <path d="M16 44 Q30 50 44 44" fill="none" stroke="#d8432e" stroke-width="4" stroke-linecap="round"/>
    <circle cx="30" cy="49" r="3.5" fill="#f2b33d" stroke="#4a2a18" stroke-width="1.5"/>
    <ellipse cx="22" cy="60" rx="6" ry="4" fill="#fffaf0" stroke="#4a2a18" stroke-width="2.5"/>
    <g class="paw"><path d="M44 46 Q54 40 52 26" fill="none" stroke="#4a2a18" stroke-width="10" stroke-linecap="round"/><path d="M44 46 Q54 40 52 26" fill="none" stroke="#fffaf0" stroke-width="5.5" stroke-linecap="round"/></g></svg>`;

  // 가게 풍경 위에 겹쳐 그릴 장식들
  KD.decorHtml = function (S) {
    const name = KD.esc(S.name || '우리');
    const notes = '<b>♪</b><b>♫</b><b>♪</b>'.slice(0, S.up.radio * 8);
    return (
      lights(S.up.lights) +
      `<div class="signboard sb${S.up.sign}"><span>${name}네 꼬치</span></div>` +
      (S.up.radio ? `<div class="radio-box r${S.up.radio}">${RADIO}<div class="notes">${notes}</div></div>` : '') +
      (S.up.cat ? `<div class="lucky-cat">${CAT}</div>` : '')
    );
  };

  // 그릴 아래 불꽃 (숯불 그릴 업그레이드)
  KD.flameHtml = (level) => (level ? `<div class="flames f${level}"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>` : '');
})();
