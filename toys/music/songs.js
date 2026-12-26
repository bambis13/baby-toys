// おんがくの曲（1ページ12曲ずつ、画面に並ぶ順）。録音ではなく楽譜で持ち、band.bin のがっきの音で app.js が演奏する。
// どれもメロディの著作権が切れている曲（作者と出どころは README の「おんがくの曲」）。歌詞は入れない。
//
// 楽譜の書きかた
//   mel  : 音名＋（# か b）＋ ' で1オクターブ上、, で下 ＋ 長さ（拍。1は省略）。_ は休み
//   ch   : 1小節ずつ | で区切ったコード。1小節に2つ書くと半分ずつ
//   pick : 弱起（小節の前にはみ出して始まる）の拍数
//   form : [パート, メロディのがっき（2つなら重ねる。'glock+12' は1オクターブ上）, 何半音上げるか]
//   bass : 1小節を等分して 1=根音 5=五度   chord : x で和音   drums : x で打つ（小文字の o は弱く）
(function () {
  const C8 = 'C C | F C | F C | G C';
  window.SONGS = [
    { id: 'star', name: 'きらきらぼし', color: '#5b6fa3', bpm: 126, bar: 4,
      parts: { A: { mel: 'C C G G A A G2 F F E E D D C2 G G F F E E D2 G G F F E E D2 C C G G A A G2 F F E E D D C2',
        ch: C8 + ' | C F | C G | C F | C G | ' + C8 } },
      form: [['A', ['musicbox+12'], 0], ['A', ['recorder', 'glock+12'], 2]],
      bass: ['bass', '1---5---'], chord: ['pizz', '--x---x-'], drums: { triangle: 'x-------', tamb: '--o---o-', kick: 'x---o---' } },

    { id: 'donguri', name: 'どんぐりころころ', color: '#b98a55', bpm: 92, bar: 2,
      parts: { A: { mel: "G.5 E.25 E.25 F.25 E.25 D.25 C.25 G.5 E.25 E.25 D1 E.25 E.25 G.25 G.25 A.25 A.5 A.25 C'.5 E.25 E.25 G1" +
        " G.25 G.25 E.25 E.25 F.25 E.25 D.25 C.25 G.5 E.25 E.25 D1 G.5 E.5 A.5 G.25 G.25 A.25 A.25 B.25 B.25 C'1",
        ch: 'C | C G | C F | C | C | C G | C | F C' } },
      form: [['A', ['marimba'], 0], ['A', ['recorder', 'marimba'], 0], ['A', ['marimba', 'xylo+12'], 2]],
      bass: ['bass', '1-5-'], chord: ['pizz', '-x-x'], drums: { kick: 'x-x-', wood: '-x-x-xx-', tamb: '-o-o' } },

    { id: 'musunde', name: 'むすんでひらいて', color: '#d98c86', bpm: 120, bar: 4,
      parts: { A: { mel: 'E E.5 D.5 C C D D E.5 D.5 C G G.5 F.5 E E D.5 C.5 D.5 E.5 C2' +
        ' E E.5 F.5 G G A A G.5 F.5 E E E.5 F.5 G G A A G2 E E.5 D.5 C C D D E.5 D.5 C G G.5 F.5 E E D.5 C.5 D.5 E.5 C2',
        ch: 'C | G C | C | G C | C | F C | C | F C | C | G C | C | G C' } },
      form: [['A', ['recorder'], 5], ['A', ['accordion', 'glock+12'], 7]],
      bass: ['bass', '1---5---'], chord: ['piano', '--x---x-'], drums: { kick: 'x---x---', clap: '--x---x-', hat: '-o-o-o-o' } },

    { id: 'kaeru', name: 'かえるのうた', color: '#6e9c68', bpm: 132, bar: 4,
      parts: { A: { mel: 'C D E F E D C _ E F G A G F E _ C _ C _ C _ C _ C.5 C.5 D.5 D.5 E.5 E.5 F.5 F.5 E D C _',
        ch: 'C | C | C | C | C | C | C | C' } },
      canon: { after: 2, inst: 'xylo+12' }, // 2まわり目から、2小節おくれて追いかける（輪唱）
      form: [['A', ['accordion'], 0], ['A', ['accordion'], 0], ['A', ['recorder', 'marimba'], 2]],
      bass: ['tuba', '1---5---'], chord: ['pizz', '--x---x-'], drums: { kick: 'x---x---', guiro: '--x---xx', hat: 'o-o-o-o-' } },

    { id: 'bun', name: 'ぶんぶんぶん', color: '#e4b14a', bpm: 126, bar: 4,
      parts: { A: { mel: 'G F E2 D.5 E.5 F.5 D.5 C2 E.5 F.5 G.5 E.5 D.5 E.5 F.5 D.5 E.5 F.5 G.5 E.5 D.5 E.5 F.5 D.5 G F E2 D.5 E.5 F.5 D.5 C2',
        ch: 'C | G C | C G | C G | C | G C' } },
      form: [['A', ['fiddle'], 5], ['A', ['accordion', 'xylo+12'], 5], ['A', ['fiddle', 'glock+12'], 7]],
      bass: ['bass', '1---5---'], chord: ['banjo', '--x---x-'], drums: { kick: 'x---x---', tamb: '--x---x-', hat: 'o-oxo-ox' } },

    { id: 'makiba', name: 'ゆかいなまきば', color: '#5a9a96', bpm: 144, bar: 4,
      parts: { A: { mel: 'F F F C D D C2 A A G G F2 _2', ch: 'F | Bb F | F C | F' },
        B: { mel: 'F F F C.5 C.5 F F F _ F.5 F.5 F F.5 F.5 F F.5 F.5 F.5 F.5 F F', ch: 'F | F | F | F' } },
      form: [['A', ['banjo'], 0], ['A', ['fiddle'], 0], ['B', ['fiddle', 'xylo+12'], 0], ['A', ['banjo', 'fiddle'], 0],
        ['B', ['banjo', 'xylo+12'], 2], ['A', ['fiddle', 'recorder+12'], 2]],
      bass: ['bass', '1---5---'], chord: ['banjo', '--x---x-'], drums: { kick: 'x---x---', snare: '--o---o-', wood: 'x-xxx-xx' } },

    { id: 'alps', name: 'アルプス', color: '#4f80ab', bpm: 216, bar: 4,
      parts: { A: { mel: "C' C' D' E' C' E' D' G C' C' D' E' C'2 B2 C' C' D' E' F' E' D' C' B G A B C'2 C'2" +
        " A1.5 B.5 A G A B C'2 G1.5 A.5 G F E2 G2 A1.5 B.5 A G A B C' A G C' B D' C'2 C'2",
        ch: 'C | C G | C | C G | C | F | G | C | F | F | C | C | F | F | C G | C' } },
      form: [['A', ['recorder'], 0], ['A', ['trumpet', 'xylo'], 2]],
      bass: ['tuba', '1---5---'], chord: ['piano', '--x---x-'], drums: { kick: 'x---x---', snare: 'x-xxx-x-', tamb: '--x---x-' } },

    { id: 'senro', name: 'せんろはつづくよ', color: '#cf5f4a', bpm: 168, bar: 4,
      parts: { A: { mel: "G1.5 D.5 G1.5 D.5 G1.5 A.5 B1.5 G.5 C' C' G A B3 _ G1.5 D.5 G1.5 D.5 G1.5 A.5 B1.5 G.5 A1.5 A.5 A B A3 _" +
        " A1.5 A.5 G#1.5 A.5 B1.5 A.5 G1.5 D.5 C' C' G A B3 _ E1.5 F#.5 G1.5 F#.5 G1.5 E.5 D1.5 D.5 G2 B1.5 C'.5 B1.5 A.5 G2",
        ch: 'G | G | C | G | G | G | D | D | D | G | C | G | C | G | G | D G' } },
      form: [['A', ['harmonica'], 0], ['A', ['fiddle', 'banjo'], 2]],
      // しゅっしゅっぽっぽ：汽車のリズム
      bass: ['bass', '1---5---'], chord: ['banjo', '--x---x-'], drums: { kick: 'x---x---', snare: '--xo--xo', hat: 'o-xoo-xo' } },

    { id: 'undo', name: 'うんどうかい', color: '#dc8a4f', bpm: 290, bar: 4,
      parts: { A: { mel: "C4 D F E D G2 G2 G A E F D2 D2 D F E D C C' B A G F E D C4 D F E D G2 G2 G A E F D2 D2 D F E D C G D E C2 _2",
        ch: 'C | G | C | C | G | G | C | G | C | G | C | C | G | G | C G | C' } },
      form: [['A', ['trumpet'], 0], ['A', ['trumpet', 'xylo+12'], 2], ['A', ['trumpet', 'glock+12'], 4]],
      faster: 1.07, // まわるたびに はやくなる
      bass: ['tuba', '1---5---'], chord: ['piano', '--x---x-'], drums: { kick: 'x---x---', snare: '--x---x-', hat: 'o-o-o-o-' } },

    { id: 'bingo', name: 'ビンゴ', color: '#8a6a4b', bpm: 216, bar: 4, pick: 1,
      parts: { A: { mel: "D G G D D E E D D G G A A B2 G2 B2 B2 C' C' C'2 A2 A2 B B B2 G2 G2 A A A G F# D E F# G2 G",
        ch: 'G | C G | G D | G | G | C | D | G | C | C | D | G' } },
      form: [['A', ['piano'], 0], ['A', ['recorder', 'piano'], 0], ['A', ['trumpet', 'xylo+12'], 2]],
      bass: ['bass', '1---5---'], chord: ['banjo', '--x---x-'], drums: { kick: 'x---x---', clap: '--x---x-', tamb: 'o-o-o-o-' } },

    { id: 'yama', name: 'やまのおんがくか', color: '#7f9a55', bpm: 204, bar: 4, pick: 1,
      parts: { A: { mel: "C F F G G A1.5 Bb.5 C' Bb A A G G F3 C F F G G A1.5 Bb.5 C' Bb A A G G F3 C'.5 Bb.5" +
        " A A A Bb.5 A.5 G G G C'.5 Bb.5 A A A Bb.5 A.5 G G G C' A F G G F3",
        ch: 'F | F | F C | F | F | F | F C | F | F | C | F | C | F C | F' } },
      form: [['A', ['fiddle'], 0], ['A', ['recorder'], 0], ['A', ['piano', 'trumpet'], 2]],
      bass: ['bass', '1---5---'], chord: ['pizz', '--x---x-'], drums: { kick: 'x---x---', castanet: '--x---xx', triangle: 'o-------' } },

    { id: 'jingle', name: 'ジングルベル', color: '#a84f4a', bpm: 208, bar: 4,
      parts: { A: { mel: "G E' D' C' G4 G E' D' C' A3 A A F' E' D' G' G' G' G' A' G' F' D' C'2 G'2", ch: 'C | C | C | F | F | G | G | C' },
        B: { mel: "E' E' E'2 E' E' E'2 E' G' C'1.5 D'.5 E'4 F' F' F'1.5 F'.5 F' E' E' E'.5 E'.5 E' D' D' E' D'2 G'2" +
          " E' E' E'2 E' E' E'2 E' G' C'1.5 D'.5 E'4 F' F' F'1.5 F'.5 F' E' E' E'.5 E'.5 G' G' F' D' C'4",
        ch: 'C | C | C | C | F | C | D | G | C | C | C | C | F | C | G | C' } },
      form: [['A', ['musicbox'], 0], ['B', ['glock', 'trumpet-12'], 0], ['B', ['glock+12', 'accordion'], 0]],
      bass: ['bass', '1---5---'], chord: ['piano', '--x---x-'], drums: { kick: 'x---x---', bell: 'x-x-x-x-', snare: '--o---o-' } },

    // ---------- 2ページ目 ----------
    { id: 'chocho', name: 'ちょうちょう', color: '#8fb46a', bpm: 138, bar: 4,
      parts: { A: { mel: 'G E E2 F D D2 C D E F G G G2 G E E E F D D D C E G G E E E2 D D D D D E F2 E E E E E F G2 G E E E F D D D C E G G E E C2',
        ch: 'C | G | C | C | C | G | C | C | G | G | C | C | C | G | C | C' } },
      form: [['A', ['recorder'], 0], ['A', ['musicbox', 'glock+12'], 2]],
      bass: ['bass', '1---5---'], chord: ['pizz', '--x---x-'], drums: { triangle: 'x-------', tamb: '--o---oo', kick: 'x---o---' } },

    { id: 'momo', name: 'ももたろう', color: '#e29a94', bpm: 112, bar: 2,
      parts: { A: { mel: 'G.75 A.25 G.5 G.5 E1.5 _.5 G.5 G.5 E.5 C.5 D1.5 _.5 C.5 C.5 D.5 D.5 E.5 E.5 D1 E.5 E.5 A.5 A.5 G1.5 _.5' +
        ' C.5 C.5 G1 E.5 E.5 A.5 A.5 G.5 G.5 E.5 D.5 C1.5 _.5',
        ch: 'C | C | C | G | C | G | F | C | C | F | C G | C' } },
      form: [['A', ['trumpet'], 2], ['A', ['recorder', 'marimba'], 2], ['A', ['trumpet', 'xylo+12'], 4]],
      bass: ['tuba', '1-5-'], chord: ['piano', '-x-x'], drums: { taiko: 'o-o-', snare: '-x-xx-x-', wood: 'x-xxx-x-' } },

    { id: 'oshogatsu', name: 'おしょうがつ', color: '#c65a50', bpm: 100, bar: 4,
      parts: { A: { mel: "F.75 G.25 F.5 G.5 A.5 C'.5 A1 G.5 G.5 A.5 G.5 F2 F.5 F.5 D.5 D.5 C.5 C.5 C1 F.5 F.5 G.5 G.5 A2" +
        " A.5 A.5 G.5 G.5 F.5 F.5 F1 G.5 G.5 A.5 A.5 C'2 F.75 G.25 F.5 G.5 A.5 C'.5 A.5 A.5 G.5 G.5 A.5 G.5 F2",
        ch: 'F | C F | Bb F | F | F | C | F | C F' } },
      form: [['A', ['recorder'], 0], ['A', ['marimba', 'glock+12'], 2]],
      bass: ['bass', '1---5---'], chord: ['pizz', '--x---x-'], drums: { taiko: 'x---o---', wood: '--x---xx', bell: 'o---o---' } },

    { id: 'mary', name: 'メリーさん', color: '#7fa7c9', bpm: 138, bar: 4,
      parts: { A: { mel: 'E1.5 D.5 C D E E E2 D D D2 E G G2 E1.5 D.5 C D E E E2 D D E1.5 D.5 C3 _', ch: 'C | C | G | C | C | C | G | C' } },
      form: [['A', ['marimba'], 5], ['A', ['recorder', 'pizz'], 5], ['A', ['accordion', 'glock+12'], 7]],
      bass: ['bass', '1---5---'], chord: ['piano', '--x---x-'], drums: { kick: 'x---x---', castanet: '--x---xx', hat: 'o-o-o-o-' } },

    { id: 'london', name: 'ロンドンばし', color: '#6d7fae', bpm: 144, bar: 4,
      parts: { A: { mel: 'G1.5 A.5 G F E F G2 D E F2 E F G2 G1.5 A.5 G F E F G2 D2 G2 E C2 _', ch: 'C | C | G | C | C | C | G | C' } },
      form: [['A', ['accordion'], 0], ['A', ['trumpet', 'xylo+12'], 0], ['A', ['recorder', 'glock+12'], 2], ['A', ['accordion', 'trumpet'], 2]],
      bass: ['tuba', '1---5---'], chord: ['pizz', '--x---x-'], drums: { kick: 'x---x---', snare: '--x---xx', bell: 'o---o---' } },

    { id: 'gucho', name: 'グーチョキパー', color: '#e0a04a', bpm: 132, bar: 4,
      parts: { A: { mel: 'C D E C C D E C E F G2 E F G2 G.5 A.5 G.5 F.5 E C G.5 A.5 G.5 F.5 E C C G, C2 C G, C2', ch: 'C | C | C | C | C | C | C G C C | C G C C' } },
      canon: { after: 2, inst: 'marimba+12' },
      form: [['A', ['piano'], 5], ['A', ['recorder'], 5], ['A', ['accordion', 'xylo'], 7]],
      bass: ['bass', '1---5---'], chord: ['banjo', '--x---x-'], drums: { kick: 'x---x---', clap: '--x---x-', wood: 'o-oxo-ox' } },

    { id: 'kitsune', name: 'こぎつね', color: '#5f9a7d', bpm: 144, bar: 4,
      parts: { A: { mel: "C D E F G2 G2 A F C' A G4 A F C' A G4 G F F F F E E E E D E D C E G2 G F F F F E E E E D E D C4",
        ch: 'C | C | F | C | F | C | G | C | G | C | G | C | G | C' } },
      form: [['A', ['marimba'], 2], ['A', ['fiddle', 'pizz+12'], 4]],
      bass: ['bass', '1---5---'], chord: ['pizz', '--x---x-'], drums: { kick: 'x---x---', wood: '--x---xx', tamb: 'o---o---' } },

    { id: 'avignon', name: 'アビニョンのはし', color: '#a07bb0', bpm: 138, bar: 4,
      parts: { A: { mel: 'C C C2 D D D2 E F G C B, C D G, C C C2 D D D2 E F G C D B, C2', ch: 'C | G | C | G | C | G | C | G C' } },
      form: [['A', ['accordion'], 5], ['A', ['fiddle', 'xylo+12'], 5], ['A', ['accordion', 'glock+12'], 7]],
      bass: ['bass', '1---5---'], chord: ['piano', '--x---x-'], drums: { kick: 'x---x---', tamb: '--x---x-', castanet: 'o--oo-o-' } },

    { id: 'gonbe', name: 'ごんべさん', color: '#5aa0a0', bpm: 176, bar: 4,
      parts: { A: { mel: "G1.5 G.5 G1.5 F.5 E1.5 G.5 C'1.5 D'.5 E'1.5 E'.5 E'1.5 D'.5 C'3 _ A1.5 A.5 A1.5 B.5 C'1.5 B.5 C'1.5 A.5 G1.5 A.5 G1.5 E.5 G3 _" +
        " G1.5 G.5 G1.5 F.5 E1.5 G.5 C'1.5 D'.5 E'1.5 E'.5 E'1.5 D'.5 C'3 _ C'1.5 C'.5 D'1.5 D'.5 C'1.5 C'.5 B1.5 B.5 C'4 _4",
        ch: 'C | C | C | C | F | F | C | C | C | C | C | C | F G | C G | C | C' } },
      form: [['A', ['trumpet'], 0], ['A', ['recorder', 'banjo'], 0]],
      bass: ['tuba', '1---5---'], chord: ['banjo', '--x---x-'], drums: { kick: 'x---x---', snare: '--x---xo', clap: '--x---x-' } },

    { id: 'susanna', name: 'おおスザンナ', color: '#c98448', bpm: 184, bar: 4, pick: 1,
      parts: { A: { mel: 'C.5 D.5 E G G1.5 A.5 G E C1.5 D.5 E E D C D3 C.5 D.5 E G G1.5 A.5 G E C1.5 D.5 E E D D C4' +
        ' F2 F2 A A2 A G G E C D3 C.5 D.5 E G G1.5 A.5 G E C1.5 D.5 E E D D C3', ch: 'C | C | C | G | C | C | C G | C | F | F | C | G | C | C | C G | C' } },
      form: [['A', ['banjo'], 2], ['A', ['fiddle', 'harmonica'], 4]],
      bass: ['bass', '1---5---'], chord: ['banjo', '--x---x-'], drums: { kick: 'x---x---', snare: '--o---o-', wood: 'x-xxx-xx' } },

    { id: 'saints', name: 'せいじゃのこうしん', color: '#b5586a', bpm: 192, bar: 4,
      parts: { A: { mel: '_ C E F G4 _ C E F G4 _ C E F G2 E2 C2 E2 D4 _ E E D C3 C E2 G G F4 _2 E F G2 E2 C2 D2 C4',
        ch: 'C | C | C | C | C | C | C | G | C | C | C | F | C | C | C G | C' } },
      form: [['A', ['trumpet'], 5], ['A', ['trumpet', 'piano'], 7]],
      bass: ['tuba', '1---5---'], chord: ['banjo', '--x---x-'], drums: { kick: 'x---x---', snare: '--x---x-', hat: 'o-xoo-xo' } },

    { id: 'yorokobi', name: 'よろこびのうた', color: '#6d9bd0', bpm: 144, bar: 4,
      parts: { A: { mel: 'E E F G G F E D C C D E E1.5 D.5 D2 E E F G G F E D C C D E D1.5 C.5 C2' +
        ' D D E C D E.5 F.5 E C D E.5 F.5 E D C D G,2 E E F G G F E D C C D E D1.5 C.5 C2',
        ch: 'C | C G | C | C G | C | C G | C | G C | G C | G C | G C | C G | C | C G | C | G C' } },
      form: [['A', ['recorder'], 2], ['A', ['trumpet', 'glock+12'], 4]],
      bass: ['bass', '1---5---'], chord: ['piano', '--x---x-'], drums: { kick: 'x---x---', snare: '--o---o-', triangle: 'x-------' } }
  ];

  // ---------- 楽譜を「何秒に・どの音を」の並びにする ----------
  const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function parseMel(s) {
    let t = 0;
    const out = [];
    s.trim().split(/\s+/).forEach((w) => {
      const m = /^([A-G_])([#b]?)([',]*)([\d.]*)$/.exec(w);
      if (!m) throw new Error('楽譜: ' + w);
      const len = m[4] ? parseFloat(m[4]) : 1;
      if (m[1] !== '_') {
        let p = 60 + PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
        for (const c of m[3]) p += c === "'" ? 12 : -12;
        out.push([t, len, p]);
      }
      t += len;
    });
    return { notes: out, beats: t };
  }
  const parseChords = (s) => s.split('|').map((b) => b.trim().split(/\s+/)
    .map((c) => PC[c[0]] + (c[1] === 'b' ? -1 : c[1] === '#' ? 1 : 0)));
  function instOf(s) {
    const m = /^([a-z]+)([+-]\d+)?$/.exec(s);
    return [m[1], m[2] ? +m[2] : 0];
  }

  // 返り値: { ev: [[秒, がっき, 音の高さ（打楽器は0）, 長さ秒, 強さ, 'm'=メロディ]…], beats: [秒…], chords: [[秒, 根音]…], dur, insts }
  window.arrange = function (song) {
    const ev = [], beats = [], chords = [];
    let T = 0, spb = 60 / song.bpm;
    const add = (beat, inst, p, len, v, tag) => ev.push([T + beat * spb, inst, p, len * spb, v, tag || '']);
    const pattern = (bar0, str, fn) => {
      const n = str.length;
      for (let i = 0; i < n; i++) if (str[i] !== '-') fn(bar0 + i * song.bar / n, str[i], i / n);
    };
    const backing = (bar, roots, up, soft) => {
      const b0 = bar * song.bar, k = soft ? 0.8 : 1;
      const rootAt = (f) => roots[Math.floor(f * roots.length)] + up;
      roots.forEach((r, i) => chords.push([T + (b0 + i * song.bar / roots.length) * spb, (r + up + 12) % 12]));
      pattern(b0, song.bass[1], (t, c, f) => {
        let p = 36 + (rootAt(f) + 120) % 12;
        if (c === '5') p += p > 40 ? -5 : 7;
        add(t, song.bass[0], p, 1, 0.55 * k);
      });
      pattern(b0, song.chord[1], (t, c, f) => {
        const r = rootAt(f);
        [0, 4, 7].forEach((iv) => add(t, song.chord[0], 55 + (r + iv + 120 - 55 % 12) % 12, 0.7, 0.14 * k));
      });
      Object.keys(song.drums).forEach((d) => pattern(b0, song.drums[d], (t, c) => add(t, d, 0, 1, (c === 'x' ? 0.3 : 0.14) * k)));
      for (let i = 0; i < song.bar; i++) beats.push(T + (b0 + i) * spb);
    };

    // まえおき：伴奏だけ（1小節が短い曲は2小節）
    const intro = song.bar < 4 ? 2 : 1;
    const first = parseChords(song.parts[song.form[0][0]].ch)[0];
    for (let i = 0; i < intro; i++) backing(i, [first[0]], song.form[0][2], true);
    T += intro * song.bar * spb;

    song.form.forEach(([part, leads, up], round) => {
      if (round && song.faster) spb /= song.faster;
      const { notes } = parseMel(song.parts[part].mel);
      const ch = parseChords(song.parts[part].ch);
      const pick = song.pick || 0, total = ch.length * song.bar;
      leads.forEach((l, li) => {
        const [inst, oct] = instOf(l);
        notes.forEach(([t, len, p]) => add(t - pick, inst, p + up + oct, len * 0.95, li ? 0.34 : 0.7, li ? '' : 'm'));
      });
      if (song.canon && round) {
        const [inst, oct] = instOf(song.canon.inst), d = song.canon.after * song.bar;
        notes.forEach(([t, len, p]) => { if (t + d < total) add(t + d, inst, p + up + oct, len * 0.9, 0.34); });
      }
      ch.forEach((roots, bar) => backing(bar, roots, up));
      T += total * spb;
    });

    // おしまい：じゃん！
    const [, , up] = song.form[song.form.length - 1];
    const lastCh = parseChords(song.parts[song.form[song.form.length - 1][0]].ch).pop();
    const r = lastCh[lastCh.length - 1] + up;
    add(0, song.bass[0], 36 + (r + 120) % 12, 2, 0.6);
    [0, 4, 7, 12].forEach((iv, i) => {
      add(0, 'piano', 60 + (r + 12) % 12 + iv, 2.5, 0.26, i ? '' : 'm');
      add(i * 0.12 / spb, 'glock', 72 + (r + 12) % 12 + iv, 2, 0.26);
    });
    add(0, 'cymbal', 0, 1, 0.3); add(0, 'kick', 0, 1, 0.5);
    ev.sort((a, b) => a[0] - b[0]);
    return { ev, beats, chords, end: T, dur: T + 1.6, insts: [...new Set(ev.map((e) => e[1]))] };
  };
  window.arrange.parseMel = parseMel; window.arrange.parseChords = parseChords;
})();
