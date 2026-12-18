// 꼬치 재료 SVG (viewBox 0 0 100 100, 꼬치는 y=50 높이로 관통)
(function () {
  const KD = (window.KD = window.KD || {});
  const LINE = '#4a2a18';
  const O = `stroke="${LINE}" stroke-width="3.5" stroke-linejoin="round"`;

  const corn = () => {
    let k = '';
    for (let y = 22; y <= 70; y += 12) for (const x of [32, 46, 60]) k += `<rect x="${x}" y="${y}" width="9" height="9" rx="3" fill="#ffe27a"/>`;
    return k;
  };

  const FOODS = {
    meat: `<path d="M18 32 Q22 15 46 16 Q73 12 83 29 Q93 49 85 70 Q76 88 50 86 Q22 89 16 68 Q9 49 18 32Z" fill="#b0603a" ${O}/>
      <path d="M28 28 Q46 19 68 25" fill="none" stroke="#d68a5c" stroke-width="5" stroke-linecap="round"/>
      <g stroke="#5a2a14" stroke-width="5" stroke-linecap="round"><line x1="30" y1="42" x2="40" y2="70"/><line x1="48" y1="38" x2="58" y2="72"/><line x1="66" y1="40" x2="74" y2="64"/></g>`,
    chicken: `<path d="M20 36 Q24 18 50 18 Q78 18 82 38 Q90 60 76 78 Q58 90 36 82 Q14 72 20 36Z" fill="#e8b06a" ${O}/>
      <path d="M30 32 Q46 24 64 28" fill="none" stroke="#f7d49a" stroke-width="5" stroke-linecap="round"/>
      <g stroke="#9a5a2a" stroke-width="4.5" stroke-linecap="round"><line x1="34" y1="46" x2="42" y2="66"/><line x1="52" y1="44" x2="60" y2="68"/></g>`,
    leek: `<rect x="27" y="12" width="46" height="76" rx="12" fill="#f4f7e6"/>
      <path d="M27 24 Q27 12 39 12 H61 Q73 12 73 24 V46 H27Z" fill="#7cc251"/>
      <g stroke="#d5e6b4" stroke-width="2.5"><line x1="40" y1="52" x2="40" y2="82"/><line x1="60" y1="52" x2="60" y2="82"/></g>
      <g stroke="#5ea33a" stroke-width="2.5"><line x1="40" y1="18" x2="40" y2="42"/><line x1="60" y1="18" x2="60" y2="42"/></g>
      <rect x="27" y="12" width="46" height="76" rx="12" fill="none" ${O}/>`,
    mushroom: `<rect x="32" y="40" width="36" height="46" rx="12" fill="#f3e6c9" ${O}/>
      <path d="M12 48 Q12 14 50 14 Q88 14 88 48 Q70 42 50 42 Q30 42 12 48Z" fill="#b97a46" ${O}/>
      <path d="M26 32 Q34 22 48 21" fill="none" stroke="#dba374" stroke-width="5" stroke-linecap="round"/>`,
    pepper: `<path d="M20 30 Q22 18 36 18 H66 Q80 18 82 32 L84 66 Q84 84 66 84 H34 Q16 84 17 66Z" fill="#e2412c" ${O}/>
      <path d="M30 32 Q30 27 37 27 H52" stroke="#ff8a70" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    gpepper: `<path d="M16 40 Q20 16 50 20 Q80 16 84 40 Q88 70 70 82 Q50 90 30 82 Q12 70 16 40Z" fill="#4f9e3a" ${O}/>
      <g stroke="#3a7a2a" stroke-width="3" fill="none"><path d="M38 26 Q34 52 40 80"/><path d="M62 26 Q66 52 60 80"/></g>
      <path d="M26 38 Q28 30 36 28" stroke="#8fd16a" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    onion: `<ellipse cx="50" cy="50" rx="36" ry="34" fill="#f2e2f0" ${O}/>
      <g fill="none" stroke="#c48fc0" stroke-width="4"><ellipse cx="50" cy="50" rx="26" ry="24"/><ellipse cx="50" cy="50" rx="16" ry="14"/></g>
      <ellipse cx="50" cy="50" rx="6" ry="5" fill="#c48fc0"/>`,
    tomato: `<circle cx="50" cy="52" r="34" fill="#e8433a" ${O}/>
      <ellipse cx="37" cy="38" rx="8" ry="5" fill="#ffb3a8" transform="rotate(-30 37 38)"/>
      <g stroke="#3f8a2e" stroke-width="5" stroke-linecap="round"><line x1="50" y1="20" x2="42" y2="12"/><line x1="50" y1="20" x2="59" y2="12"/><line x1="50" y1="20" x2="38" y2="22"/><line x1="50" y1="20" x2="62" y2="22"/></g>`,
    shrimp: `<path d="M74 26 A28 28 0 1 0 76 72" fill="none" stroke="${LINE}" stroke-width="27" stroke-linecap="round"/>
      <path d="M74 26 A28 28 0 1 0 76 72" fill="none" stroke="#f3895a" stroke-width="20" stroke-linecap="round"/>
      <path d="M74 26 A28 28 0 1 0 76 72" fill="none" stroke="#ffc3a0" stroke-width="20" stroke-dasharray="4 11"/>
      <path d="M74 70 L92 62 L89 86Z" fill="#e2412c" ${O}/>`,
    tteok: `<rect x="22" y="20" width="56" height="60" rx="16" fill="#f6efdc" ${O}/>
      <g stroke="#d9a85a" stroke-width="5" stroke-linecap="round"><line x1="34" y1="32" x2="44" y2="68"/><line x1="54" y1="32" x2="64" y2="68"/></g>
      <path d="M30 30 Q34 26 40 26" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    sausage: `<rect x="14" y="26" width="72" height="48" rx="24" fill="#c4473a" ${O}/>
      <g stroke="#8a2a20" stroke-width="4" stroke-linecap="round"><line x1="34" y1="34" x2="28" y2="46"/><line x1="52" y1="34" x2="46" y2="46"/><line x1="70" y1="34" x2="64" y2="46"/></g>
      <path d="M28 62 Q50 68 72 62" stroke="#e8796a" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    corn: `<rect x="24" y="14" width="52" height="72" rx="20" fill="#f5c93a" ${O}/>${corn()}
      <rect x="24" y="14" width="52" height="72" rx="20" fill="none" ${O}/>`,
    fishcake: `<path d="M24 16 L76 26 L24 40 L76 52 L24 64 L76 76 L28 86" fill="none" stroke="${LINE}" stroke-width="22" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="M24 16 L76 26 L24 40 L76 52 L24 64 L76 76 L28 86" fill="none" stroke="#e9c27c" stroke-width="15" stroke-linejoin="round" stroke-linecap="round"/>`,
    pineapple: `<path d="M20 30 L80 22 L84 76 L16 80Z" fill="#f7c948" ${O}/>
      <g stroke="#d9a02a" stroke-width="3"><line x1="26" y1="44" x2="80" y2="40"/><line x1="24" y1="60" x2="82" y2="58"/><line x1="40" y1="28" x2="38" y2="78"/><line x1="60" y1="25" x2="62" y2="77"/></g>`,
    eggplant: `<circle cx="50" cy="50" r="35" fill="#6c3d8f" ${O}/>
      <circle cx="50" cy="50" r="27" fill="#f1e6c4"/>
      <g fill="#b39a6a"><circle cx="40" cy="42" r="2.5"/><circle cx="58" cy="40" r="2.5"/><circle cx="62" cy="58" r="2.5"/><circle cx="42" cy="60" r="2.5"/><circle cx="50" cy="50" r="2.5"/></g>`,
    egg: `<ellipse cx="50" cy="50" rx="30" ry="36" fill="#f7f0e2" ${O}/>
      <g fill="#8a5a3a"><ellipse cx="40" cy="34" rx="5" ry="3.5"/><ellipse cx="60" cy="44" rx="4" ry="3"/><ellipse cx="44" cy="66" rx="6" ry="4"/><ellipse cx="62" cy="68" rx="3.5" ry="2.5"/><ellipse cx="34" cy="50" rx="3" ry="2.5"/></g>`,
  };

  KD.FOOD_IDS = Object.keys(FOODS);
  KD.foodSvg = (id) => `<svg class="food" viewBox="0 0 100 100" aria-hidden="true">${FOODS[id]}</svg>`;
})();
