// 한글 분해 · 사전 순서 비교 · 해설 (화면과 무관한 순수 로직)
(function () {
  const KD = (window.KD = window.KD || {});

  KD.CHO = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'];
  KD.JUNG = [...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'];
  KD.JONG = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
  KD.DOUBLE_CHO = [1, 4, 8, 10, 13]; // ㄲ ㄸ ㅃ ㅆ ㅉ

  // 글자 하나를 [초성, 중성, 종성] 번호로 분해
  KD.split = function (ch) {
    const c = ch.charCodeAt(0) - 0xac00;
    if (c < 0 || c > 11171) return null;
    return [Math.floor(c / 588), Math.floor((c % 588) / 28), c % 28];
  };

  // 한글 음절의 유니코드 순서는 사전 순서와 같다
  KD.compare = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
  KD.sortWords = (list) => [...list].sort(KD.compare);

  // 받침 유무에 따른 조사 선택
  KD.josa = function (word, withJong, noJong) {
    const s = KD.split(word[word.length - 1]);
    return word + (s && s[2] ? withJong : noJong);
  };

  const ORD = ['첫', '둘째', '셋째', '넷째', '다섯째'];

  // first가 second보다 사전에서 먼저 나오는 이유를 설명
  KD.explain = function (first, second) {
    const n = Math.min(first.length, second.length);
    for (let i = 0; i < n; i++) {
      if (first[i] === second[i]) continue;
      const p = KD.split(first[i]);
      const q = KD.split(second[i]);
      const name = ORD[i] + ' 글자';
      const head = i > 0 ? `${ORD[i - 1]} 글자까지 같으니 ${name}를 봐요. ` : '';
      const has = (ch) => KD.split(ch)[2] > 0;
      const pairOf = `'${first[i]}'${has(first[i]) ? '과' : '와'} '${second[i]}'`;
      const pair = pairOf + (has(second[i]) ? '은' : '는');
      if (p[0] !== q[0]) {
        return `${head}${name} ${pairOf}의 첫 자음자 순서: ${KD.CHO[p[0]]} → ${KD.CHO[q[0]]}`;
      }
      if (p[1] !== q[1]) {
        return `${head}${name} ${pair} 첫 자음자(${KD.CHO[p[0]]})가 같아요. 모음자 순서: ${KD.JUNG[p[1]]} → ${KD.JUNG[q[1]]}`;
      }
      if (p[2] === 0) {
        return `${head}${name} ${pair} 자음자와 모음자가 같아요. 받침이 없는 글자가 먼저예요.`;
      }
      return `${head}${name} ${pair} 자음자와 모음자가 같아요. 받침 순서: ${KD.JONG[p[2]]} → ${KD.JONG[q[2]]}`;
    }
    return `'${first}'까지 똑같아요. 글자가 더 없는 낱말이 먼저예요.`;
  };
})();
