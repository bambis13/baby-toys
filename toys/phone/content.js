// 電話ごっこの中身
// 画面を見ずに、スマホを耳に当てて遊ぶ前提。声だけでわかる、本当の電話にありそうな場面にする。
// 1歳すぎの子が返せるもの（「もしもし」「うん」「はーい」「ばいばい」、なきごえ、まねっこ、なんごでも OK）を待つ。
//
// {name}   → 「〇〇ちゃん」（画面の文字だけ。録音の声では呼ばない）
// {nameno} → 「〇〇ちゃんの」
// caller.voice は録音の声の高さと速さ（1 がそのまま）。pitch と rate は端末の声で話すとき用
// セリフを変えたら tools/voice/ で声を作り直す（録音がないセリフは端末の声になる）
//
// 1ステップ：
//   { say, show, pause }                  話して、pause ms 待つ
//   { say, show, ask: { heard, quiet, wait } }
//       話したあと子どものこえを待つ（マイク）。
//       こえがしたら heard（なければ HEARD からえらぶ）、しなかったら quiet で返す。
//       quiet がなければ QUIET（「もしもーし？」など）で呼びかけて、もう一度だけ待つ。
//       マイクを使わない設定では wait ms 待ってから heard を話す。
//   heard / quiet は、文字列か、ステップの配列。

window.PHONE_TEST_LINE = 'もしもし、{name}？ きこえるかな？';
window.PHONE_CONTENT = (function () {
  // 名前が「はなちゃん」「はるくん」のように敬称つきなら、そのまま使う
  function fill(text, name) {
    const call = !name || /(ちゃん|くん|君|さん|さま|様|たん)$/.test(name) ? name : name + 'ちゃん';
    return text
      .replace(/\{nameno\}/g, () => call ? call + 'の ' : '')
      .replace(/\{name\}/g, () => call)
      .replace(/^[、\s]+/, '')
      .replace(/、\s*([？！。])/g, '$1');
  }

  // こえが聞こえたときの返事（短いおへんじ／たくさんおしゃべり）
  const HEARD = {
    short: ['うんうん！', 'そっか、そっか！', 'へえ〜、そうなんだ！', 'うふふ、かわいい こえ！', 'はーい！ きこえたよ。'],
    long: ['わあ、たくさん おはなし してくれたね！', 'うんうん、それで、それで？', 'おしえてくれて、ありがとう！', 'すごーい！ おはなし じょうずだね。']
  };
  // こえが聞こえなかったとき
  const QUIET = ['もしもーし？ きこえてるかな？', 'あれれ？ もしもーし？', 'ちいさい こえでも、いいよ。', 'うふふ、はずかしいのかな？'];

  const callers = [
    {
      id: 'dog', name: 'わんちゃん', emoji: '🐶', color: '#e2b674', pitch: 1.35, rate: 1.0, voice: 1,
      hello: [
        { say: 'もしもし？', show: '🐶', ask: { heard: 'あ、きこえた！ わんちゃんだよ。わんわん！', quiet: 'もしもーし、わんちゃんだよ。わんわん！' } }
      ],
      bye: [
        { say: 'たのしかったね。また でんわするね。', show: '🐶', pause: 900 },
        { say: 'ばいばーい！', show: '👋', ask: { heard: 'ばいばい、わんわん！', quiet: 'ばいばい、わんわん！', wait: 3000 } }
      ]
    },
    {
      id: 'cat', name: 'にゃんこ', emoji: '🐱', color: '#e3a2b5', pitch: 1.6, rate: 1.0, voice: 1.03,
      hello: [
        { say: 'もしもーし？', show: '🐱', ask: { heard: 'にゃんこだにゃ。げんきかにゃ？', quiet: 'にゃんこだにゃ。きこえるかにゃ？' } }
      ],
      bye: [
        { say: 'そろそろ、おひるね するにゃ。', show: '😴', pause: 900 },
        { say: 'ばいばいにゃー！', show: '👋', ask: { heard: 'またね、にゃー！', quiet: 'またね、にゃー！', wait: 3000 } }
      ]
    },
    {
      id: 'rabbit', name: 'うさぎさん', emoji: '🐰', color: '#c8a3ca', pitch: 1.5, rate: 1.05, voice: 1.02,
      hello: [
        { say: 'もしもし！', show: '🐰', ask: { heard: 'うさぎさんだよ。ぴょんぴょん！', quiet: 'もしもし、うさぎさんだよ。ぴょんぴょん！' } }
      ],
      bye: [
        { say: 'また いっしょに、あそぼうね。', show: '🐰', pause: 900 },
        { say: 'ばいばーい！', show: '👋', ask: { heard: 'ぴょーん！ ばいばい！', quiet: 'ぴょーん！ ばいばい！', wait: 3000 } }
      ]
    },
    {
      id: 'bear', name: 'くまさん', emoji: '🐻', color: '#a5958d', pitch: 0.85, rate: 0.9, voice: 0.94,
      hello: [
        { say: 'もしもし。', show: '🐻', ask: { heard: 'くまさんだよ。こんにちは。', quiet: 'もしもし、くまさんだよ。' } }
      ],
      bye: [
        { say: 'くまさん、はちみつ たべてくるね。', show: '🍯', pause: 900 },
        { say: 'またね。ばいばい。', show: '👋', ask: { heard: 'ばいばい。', quiet: 'ばいばい。', wait: 3000 } }
      ]
    },
    {
      id: 'elephant', name: 'ぞうさん', emoji: '🐘', color: '#a5c8e2', pitch: 0.95, rate: 0.9, voice: 0.96,
      hello: [
        { say: 'ぱおーん！ もしもし？', show: '🐘', ask: { heard: 'ぞうさんだよ。こんにちは！', quiet: 'もしもし、ぞうさんだよ。ぱおーん！' } }
      ],
      bye: [
        { say: 'おはなし できて、うれしかったよ。', show: '🐘', pause: 900 },
        { say: 'ばいばい！', show: '👋', ask: { heard: 'ぱおーん！ またね！', quiet: 'ぱおーん！ またね！', wait: 3000 } }
      ]
    },
    {
      id: 'chick', name: 'ひよこちゃん', emoji: '🐥', color: '#e7dd8f', pitch: 1.8, rate: 1.1, voice: 1.05,
      hello: [
        { say: 'ぴよぴよ！ もしもし？', show: '🐥', ask: { heard: 'ひよこだよ。あそぼ！', quiet: 'もしもし、ひよこだよ。ぴよぴよ！' } }
      ],
      bye: [
        { say: 'ママの ところに、かえるね。', show: '🐔', pause: 900 },
        { say: 'ばいばい！', show: '👋', ask: { heard: 'ぴよぴよ！ またね！', quiet: 'ぴよぴよ！ またね！', wait: 3000 } }
      ]
    }
  ];

  // ---------- 場面 ----------
  // ふだんの電話でありそうな、おしゃべり
  const talks = [
    [
      { say: 'いま、なに してたの？', show: '🧸', ask: { heard: 'そうなんだ〜！ たのしそう！', quiet: 'あそんでたのかな？' } }
    ],
    [
      { say: 'ごはん、もう たべた？', show: '🍚', ask: { heard: 'おいしかった？', quiet: 'もぐもぐ、した？' } },
      { say: 'まんま、おいしいね。', show: '😋' }
    ],
    [
      { say: 'げんき？', show: '😊', ask: { heard: 'よかった〜！ わたしも げんきだよ。', quiet: 'げんきかな？ わたしは げんきだよ。' } }
    ],
    [
      { say: 'ママ、そこに いる？', show: '👩', ask: { heard: 'ママに、ぎゅーって してもらってね。', quiet: 'ママに、ぎゅーって してもらってね。' } }
    ],
    [
      { say: 'パパ、そこに いる？', show: '👨', ask: { heard: 'パパに、てを ふってね。', quiet: 'パパに、てを ふってね。' } }
    ],
    [
      { say: 'いま、ぶーぶーに のってるの？', show: '🚗', ask: { heard: 'どこに いくのかな？ たのしみだね！', quiet: 'ぶーぶー、どこに いくのかな？' } }
    ],
    [
      { say: 'いま、ひこうきに のってるの？', show: '✈️', ask: { heard: 'おそらの うえ、すごいね！', quiet: 'ひこうき、びゅーん！ すごいね！' } }
    ],
    [
      { say: 'おなか、すいた？', show: '🍪', ask: { heard: 'おやつ、なにかな？ たのしみだね。', quiet: 'おやつ、たのしみだね。' } }
    ],
    [
      { say: 'ねむい？', show: '😪', ask: { heard: 'ねむくなったら、ねんね しようね。', quiet: 'ねむくなったら、ねんね しようね。' } }
    ],
    [
      { say: 'ねえねえ、きいて。', show: '👂', pause: 900 },
      { say: 'きょうね、こうえんで、わんちゃんに あったよ。', show: '🐕', pause: 700 },
      { say: 'わんわん、って ないてた。', show: '🐕', ask: { heard: 'そう、わんわん！ じょうず！', quiet: 'わんわん！ かわいいね。' } }
    ],
    [
      { say: 'こんど、あそびに いくね。', show: '🏠', pause: 700 },
      { say: 'おみやげ、なにが いい？', show: '🎁', ask: { heard: 'わかった！ たのしみに しててね。', quiet: 'りんご、もっていくね。たのしみに しててね。' } }
    ],
    [
      { say: 'ないしょの おはなし、するね。', show: '🤫', pause: 1200 },
      { say: 'だいすきだよ。', show: '💖', ask: { heard: 'うふふ！ ありがとう！', quiet: 'うふふ、ないしょだよ。' } }
    ]
  ];

  // おへんじ・まねっこ（1歳すぎの子が言えることば）
  const echoes = [
    [
      { say: 'もしもし、って いえるかな？', show: '📞', ask: { heard: 'じょうず！ もしもし！', quiet: 'もしもーし！ いっしょに いってみよう。' } }
    ],
    [
      { say: 'おへんじ してね。せーの、はーい！', show: '🙋', ask: { heard: 'いい おへんじ！', quiet: 'はーい！ って いうんだよ。' } }
    ],
    [
      { say: 'ばいばーい、って いえるかな？', show: '👋', ask: { heard: 'じょうず、じょうず！', quiet: 'ばいばーい！ いっしょに いってみよう。' } }
    ],
    [
      { say: 'ママ、って いえるかな？', show: '👩', ask: { heard: 'じょうず！ ママ、よろこぶね。', quiet: 'ママー！ って よんでみて。' } }
    ],
    [
      { say: 'パパ、って いえるかな？', show: '👨', ask: { heard: 'じょうず！ パパ、にこにこだね。', quiet: 'パパー！ って よんでみて。' } }
    ],
    [
      { say: 'まんま、って いえるかな？', show: '🍚', ask: { heard: 'じょうず！ まんま、おいしいね。', quiet: 'まんま！ おいしいね。' } }
    ],
    [
      { say: 'あーん、って おくち あけて。', show: '😮', ask: { heard: 'ぱくっ！ おいしいね！', quiet: 'ぱくっ！ おいしいね！' } }
    ]
  ];

  // なきごえ・のりものの おと（こたえを待ってから、いっしょに言う）
  const calls = [
    ['わんちゃん', '🐕', 'わんわん'], ['ねこちゃん', '🐈', 'にゃーにゃー'],
    ['うしさん', '🐮', 'もーもー'], ['ぶたさん', '🐷', 'ぶーぶー'],
    ['かえるさん', '🐸', 'けろけろ'], ['ひよこちゃん', '🐥', 'ぴよぴよ'],
    ['ライオンさん', '🦁', 'がおー'], ['ひつじさん', '🐑', 'めーめー'],
    ['あひるさん', '🦆', 'があがあ'], ['ぞうさん', '🐘', 'ぱおーん'],
    ['おさるさん', '🐵', 'うっきっき'], ['からすさん', '🐦‍⬛', 'かーかー']
  ];
  function callSeg(a) {
    return [
      { say: a[0] + 'は、なんて なくかな？', show: a[1], ask: {
        heard: a[2] + '！ そう、じょうず！',
        quiet: [{ say: a[2] + '、って なくんだよ。いっしょに いってみよう。', show: a[1] },
                { say: a[2] + '！', show: a[1], ask: { wait: 3500 } }]
      } }
    ];
  }
  const vehicles = [
    ['ぶーぶー', '🚗', 'ぶっぶー'], ['でんしゃ', '🚃', 'がたんごとん'],
    ['ひこうき', '✈️', 'びゅーん'], ['きゅうきゅうしゃ', '🚑', 'ぴーぽー、ぴーぽー'],
    ['しょうぼうしゃ', '🚒', 'うーうー'], ['ふね', '🚢', 'ぽっぽー']
  ];
  function vehicleSeg(v) {
    return [
      { say: v[0] + 'は、どんな おと かな？', show: v[1], ask: {
        heard: v[2] + '！ よく しってるね！',
        quiet: [{ say: v[2] + '！ いっしょに いってみよう。', show: v[1], ask: { wait: 3500 } }]
      } }
    ];
  }

  // ことば（耳だけでわかるように、ヒントを言ってから）
  const words = [
    ['りんご', '🍎', 'あかくて、まるい くだもの'], ['バナナ', '🍌', 'きいろくて、ながい くだもの'],
    ['いちご', '🍓', 'あかくて、あまい くだもの'], ['みかん', '🍊', 'むきむき する くだもの'],
    ['パン', '🍞', 'ふわふわで、おいしいもの'], ['おみず', '🥛', 'ごくごく のむもの'],
    ['くつ', '👟', 'おさんぽで はくもの'], ['ぼうし', '👒', 'あたまに かぶるもの'],
    ['ボール', '⚽', 'ころころ ころがるもの'], ['おつきさま', '🌙', 'よるの おそらで、ぴかーって ひかるもの'],
    ['おほしさま', '⭐', 'よるの おそらで、きらきら するもの'], ['おふろ', '🛁', 'あったかくて、ざぶーん って はいるところ']
  ];
  function wordSeg(w) {
    return [
      { say: 'なぞなぞ だよ。', show: '❓', pause: 900 },
      { say: w[2] + '、なーんだ？', show: w[1], ask: {
        heard: 'せいかい！ ' + w[0] + '！',
        quiet: [{ say: 'こたえは、' + w[0] + '！', show: w[1], pause: 700 },
                { say: w[0] + '、って いってみて。', show: w[1], ask: { heard: 'じょうず！', quiet: 'また こんど いってね。', wait: 3500 } }]
      } }
    ];
  }

  // からだ（耳に当てたままでもできる）
  const bodies = [
    ['おみみ', '👂', 'でんわを あてている ところ、だね'], ['あたま', '🙆', 'なでなで してみて'],
    ['おなか', '🫃', 'ぽんぽん してみて'], ['おはな', '👃', 'ちょん って さわってみて'],
    ['ほっぺ', '😊', 'ぷにぷに してみて']
  ];
  function bodySeg(b) {
    return [
      { say: b[0] + 'は、どこかな？', show: b[1], pause: 2500 },
      { say: b[0] + '、' + b[2] + '。', show: b[1], pause: 2500 },
      { say: 'じょうず、じょうず！', show: '💮' }
    ];
  }

  // あそび
  const plays = [
    [
      { say: 'いない、いない…', show: '🙈', pause: 1800 },
      { say: 'ばあ！', show: '😆', pause: 1200 },
      { say: 'もう いっかい。いない、いない…', show: '🙈', pause: 1800 },
      { say: 'ばあ！', show: '🤪', ask: { heard: 'うふふ、たのしいね！', quiet: 'うふふ、たのしいね！', wait: 2500 } }
    ],
    [
      { say: 'おてて、ぱちぱち して！', show: '👏', ask: { heard: 'じょうず！ ぱちぱち、きこえたよ！', quiet: 'ぱち、ぱち、ぱち！', wait: 4000 } }
    ],
    [
      { say: 'いっしょに、わらおう。あはは！', show: '😂', ask: { heard: 'あはは！ たのしいね！', quiet: 'あはは！ わっはっは！' } }
    ],
    [
      { say: 'おおきな こえで、わあー！', show: '📣', ask: { heard: 'わあ、げんき いっぱい！', quiet: 'こんどは、ちいさな こえで、わあ。' } }
    ],
    [
      { say: 'でんわ ごしに、ぎゅー！', show: '🤗', pause: 1400 },
      { say: 'ちゅっ！', show: '😘', ask: { heard: 'うふふ！ とどいたよ！', quiet: 'うふふ！ とどいたかな？', wait: 2500 } }
    ]
  ];

  // おはなし（みじかく、ゆっくり。さいごに、ひとこと聞く）
  const stories = [
    [
      { say: 'おはなし、するね。', show: '📖', pause: 1000 },
      { say: 'ひこうきが、びゅーん。', show: '✈️', pause: 900 },
      { say: 'ふわふわの、くもの うえ。', show: '☁️', pause: 900 },
      { say: 'したには、あおい うみ。', show: '🌊', pause: 900 },
      { say: 'しまが みえた。とうちゃく！', show: '🏝️', pause: 900 },
      { say: 'おしまい。たのしかった？', show: '😊', ask: { quiet: 'また、おはなし するね。' } }
    ],
    [
      { say: 'おはなし、するね。', show: '📖', pause: 1000 },
      { say: 'ぶーぶー、くるまで おでかけ。', show: '🚗', pause: 900 },
      { say: 'しんごうが、あか。とまれ。', show: '🔴', pause: 900 },
      { say: 'あおに なった。しゅっぱーつ！', show: '🟢', pause: 900 },
      { say: 'こうえんに、ついたよ。', show: '🛝', pause: 900 },
      { say: 'おしまい。たのしかった？', show: '😊', ask: { quiet: 'また、おはなし するね。' } }
    ],
    [
      { say: 'おはなし、するね。', show: '📖', pause: 1000 },
      { say: 'くまさんが、もりを おさんぽ。', show: '🐻', pause: 900 },
      { say: 'くんくん。いい におい。', show: '👃', pause: 900 },
      { say: 'はちみつ、みーつけた！', show: '🍯', pause: 900 },
      { say: 'ぺろぺろ。あまーい！', show: '😋', pause: 900 },
      { say: 'おしまい。たのしかった？', show: '😊', ask: { quiet: 'また、おはなし するね。' } }
    ],
    [
      { say: 'おはなし、するね。', show: '📖', pause: 1000 },
      { say: 'りんごが、ころころ。', show: '🍎', pause: 900 },
      { say: 'ころころ、ころころ。', show: '🍎', pause: 900 },
      { say: 'うさぎさんが、キャッチ！', show: '🐰', pause: 900 },
      { say: 'はい、どうぞ。ありがとう！', show: '🤝', pause: 900 },
      { say: 'おしまい。たのしかった？', show: '😊', ask: { quiet: 'また、おはなし するね。' } }
    ],
    [
      { say: 'おはなし、するね。', show: '📖', pause: 1000 },
      { say: 'あひるさんが、おふろに はいるよ。', show: '🦆', pause: 900 },
      { say: 'あわあわ、ごしごし。', show: '🫧', pause: 900 },
      { say: 'ざぶーん！ きもちいいね。', show: '🛁', pause: 900 },
      { say: 'ぴかぴかに、なったね。', show: '✨', pause: 900 },
      { say: 'おしまい。たのしかった？', show: '😊', ask: { quiet: 'また、おはなし するね。' } }
    ],
    [
      { say: 'おはなし、するね。', show: '📖', pause: 1000 },
      { say: 'よるに、なったよ。', show: '🌙', pause: 1100 },
      { say: 'おほしさまが、きらきら。', show: '⭐', pause: 1100 },
      { say: 'どうぶつさんたちも、ねんね。', show: '🐰', pause: 1100 },
      { say: 'おやすみなさい。', show: '😴', pause: 1500 }
    ]
  ];

  // 1回の電話でつかう場面の種類と、つくりかた
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  // collect.js 用：セリフになりうるステップを全部ならべる
  function allSteps() {
    const out = [{ say: window.PHONE_TEST_LINE }];
    const walk = (steps) => steps.forEach((s) => {
      out.push(s);
      if (!s.ask) return;
      ['heard', 'quiet'].forEach((k) => {
        const v = s.ask[k];
        if (typeof v === 'string') out.push({ say: v });
        else if (Array.isArray(v)) walk(v);
      });
    });
    callers.forEach((c) => { walk(c.hello); walk(c.bye); });
    [talks, echoes, plays, stories].forEach((l) => l.forEach(walk));
    calls.forEach((x) => walk(callSeg(x)));
    vehicles.forEach((x) => walk(vehicleSeg(x)));
    words.forEach((x) => walk(wordSeg(x)));
    bodies.forEach((x) => walk(bodySeg(x)));
    HEARD.short.concat(HEARD.long, QUIET).forEach((t) => out.push({ say: t }));
    return out;
  }

  return { fill, pick, callers, HEARD, QUIET, talks, echoes, calls, callSeg, vehicles, vehicleSeg,
    words, wordSeg, bodies, bodySeg, plays, stories, allSteps };
})();
