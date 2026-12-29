// ころころ：コースの一覧。[はじまり, しかけ…, ゴール]。上から順につながる。
// 「ride:duck」のように : のあとで種類をえらべる（car・duck・train）。
(function () {
  const K = window.KORO;
  const LIST = [
    'ball domino xylo seesaw slope box',
    'domino pipe cradle drums wave flag',
    'ride:car funnel stairs cannon slope kusudama',
    'hammer loop grow wheel xylo rocket',
    'ball bucket ride:duck pegs domino flowers',
    'domino balloon wave hammer drums stage',
    'ride:train domino loop bucket xylo shower',
    'ball cannon cradle pipe grow box',
    'hammer drums ride:train funnel wave flowers',
    'ride:duck wheel domino pegs seesaw flag',
    'domino xylo loop stairs ride:car kusudama',
    'ball balloon grow slope hammer shower',
    'hammer pegs bucket domino wave rocket',
    'ride:car cradle wheel cannon domino stage',
    'domino seesaw pipe ride:duck xylo box',
    'ball funnel domino loop cradle flowers',
    'ride:train stairs drums bucket slope rocket',
    'hammer wave balloon domino pipe flag',
    'domino ride:train cannon wheel grow shower',
    'ball hammer pegs seesaw loop kusudama',
    'ride:duck xylo stairs pipe drums stage',
    'domino wheel funnel hammer ride:car rocket',
    'hammer grow seesaw bucket loop box',
    'ball stairs balloon cradle xylo shower'
  ];
  // 板の色（木のいろ＋うすい色）
  const BOARDS = ['#efe3cc', '#dfe8e4', '#f1ddd2', '#e4e6d0', '#e3e0ea', '#f3e6bf'];

  // コースを組み立てて、時刻から絵が決まる形にする
  K.make = function (i, mirror) {
    const names = LIST[i].split(' '), b = new K.Build(i * 97 + 5);
    b.flip = !!mirror; // 左右さかさまにすると、同じコースでも ちがって見える
    names.forEach((s, n) => {
      const [kind, opt] = s.split(':'), from = b.y;
      const set = n === 0 ? K.START : n === names.length - 1 ? K.GOAL : K.ROW;
      if (n === 0) b.startFlip = b.flip;
      b.y = from; const h = set[kind](b, opt); b.y = from + h; b.turn();
    });
    const s = b.start;
    b.aims.sort((p, q) => p.t - q.t); b.cues.sort((p, q) => p.t - q.t);
    return { name: LIST[i], back: b.back, move: b.move, over: b.over, balls: b.balls, cues: b.cues, aims: b.aims,
      start: { x: b.startFlip ? K.W - s[0] : s[0], y: s[1] }, height: b.y + 50, goal: b.t, end: b.t + 4.2, board: BOARDS[i % BOARDS.length] };
  };
  K.count = LIST.length;
  // 時刻 t の玉の場所
  K.where = function (ball, t) {
    const s = ball.segs;
    if (!s.length || t <= s[0].t0) return ball.home;
    let i = s.length - 1; while (i > 0 && s[i].t0 > t) i--;
    return s[i].f(Math.min(t, s[i].t1) - s[i].t0);
  };
  // 時刻 t に見せたい高さ
  K.look = function (course, t) {
    let a = course.aims[0]; for (const q of course.aims) { if (q.t > t) break; a = q; }
    return a.y(t);
  };
})();
