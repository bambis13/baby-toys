// 前に直したバグが戻っていないかの確認。[なまえ, async ({ browser, base, open, sleep }) => …]。だめなら例外を出す。
const must = (ok, why) => { if (!ok) throw new Error(why); };
const middle = (p, sel) => p.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sel);
async function tap(t, x, y) { await t.touch('touchStart', [{ x, y, id: 1 }]); await t.touch('touchEnd', []); }
async function hold(t, sel, ms) { const at = await middle(t.p, sel); await t.touch('touchStart', [{ ...at, id: 1 }]); await new Promise((r) => setTimeout(r, ms)); await t.touch('touchEnd', []); }
async function swipe(t, dx) {
  const x = dx < 0 ? 300 : 90;
  await t.touch('touchStart', [{ x, y: 700, id: 1 }]);
  for (let k = 1; k <= 4; k++) await t.touch('touchMove', [{ x: x + dx * k / 4, y: 700, id: 1 }]);
  await t.touch('touchEnd', []);
}
const pageNo = (p) => p.evaluate(() => [...document.querySelectorAll('#dots i')].findIndex((d) => d.classList.contains('on')));
const using = (url, f, page) => async (o) => { const t = await o.open(o.browser, o.base + url, page); try { await f(t, o); must(!t.errors.length, t.errors.join('\n')); } finally { await t.ctx.close(); } };
// 鳴らした音・話した声を数える
const spyAudio = () => {
  window.__started = 0; window.__ctx = 0;
  for (const C of [AudioBufferSourceNode, OscillatorNode]) { const real = C.prototype.start; C.prototype.start = function (...a) { window.__started++; return real.apply(this, a); }; }
  const AC = window.AudioContext; window.AudioContext = class extends AC { constructor(...a) { super(...a); window.__ctx++; window.__ac = this; } };
};
// 録音の声・鳴き声が「いつ鳴って、いつ終わったか・途中で切られたか」を記録する（くり返しの雑音は のぞく）
const spyVoice = () => {
  window.__v = [];
  const P = AudioBufferSourceNode.prototype, start = P.start, stop = P.stop;
  P.start = function (...a) {
    if (!this.loop) { const v = this.__v = { at: performance.now(), end: 0, cut: false }; window.__v.push(v); this.addEventListener('ended', () => { v.end = v.end || performance.now(); }); }
    return start.apply(this, a);
  };
  P.stop = function (t) { const v = this.__v; if (v && t === undefined && !v.end) { v.cut = true; v.end = performance.now(); } return stop.apply(this, t === undefined ? [] : [t]); };
};
// 途中で切られた声がなく、前の声が終わってから次まで 0.9秒より あいているか
const calm = async (p, least) => {
  const v = await p.evaluate(() => window.__v);
  must(v.length >= least, '声が少ない: ' + v.length);
  must(!v.some((x) => x.cut), '声が途中で切れた');
  v.slice(1).forEach((x, i) => must(v[i].end && x.at - v[i].end > 900, `前の声から ${v[i].end ? Math.round(x.at - v[i].end) : '（まだ途中）'} ミリ秒で次が鳴った`));
};
// 親指を触れたまま、もう1本の指で トントンしつづける
async function thumbAndTaps(t, ms, sleep, x = 200, y = 400) {
  const thumb = { x: 340, y: 740, id: 5 }, end = Date.now() + ms;
  await t.touch('touchStart', [thumb]);
  while (Date.now() < end) { const f = { x, y, id: 1 }; await t.touch('touchStart', [thumb, f]); await sleep(40); await t.touch('touchEnd', [f]); await sleep(110); }
  await t.touch('touchEnd', []);
}

module.exports = [
  ['えほん：連打したあとでも ページがめくれる（iPhone の履歴の上限）', using('toys/ehon/#neko', async (t, { sleep }) => {
    for (let i = 0; i < 130; i++) { await tap(t, 200, 750); await sleep(155); }
    for (let i = 0; i < 2; i++) { await swipe(t, -180); await sleep(900); }
    must(await pageNo(t.p) === 2, 'ページが進まない: ' + await pageNo(t.p));
  })],
  ['えほん：めくっている途中で もどっても、次の本が めくれる', using('toys/ehon/#neko', async (t, { sleep }) => {
    await t.p.evaluate(() => { go(1); close(); }); await sleep(900);
    await t.p.evaluate(() => document.querySelectorAll('.bk')[3].click()); await sleep(200);
    await swipe(t, -180); await sleep(900);
    must(await pageNo(t.p) === 1, 'ページが進まない: ' + await pageNo(t.p));
  })],
  ['えほん：2本の指で トントンしても、ページは めくれない', using('toys/ehon/#neko', async (t, { sleep }) => {
    const a = { x: 80, y: 700, id: 1 }, b = { x: 320, y: 710, id: 2 };
    for (let i = 0; i < 4; i++) { await t.touch('touchStart', [a]); await t.touch('touchStart', [a, b]); await t.touch('touchEnd', [a]); await t.touch('touchEnd', [b]); await sleep(700); }
    must(await pageNo(t.p) === 0, 'めくれた: ' + await pageNo(t.p));
  })],
  ['えほん：絵をタップしても、めくっても、声は さいごまで言う', using('toys/ehon/#kabu/4', async (t, { sleep }) => {
    await t.p.evaluate(() => {
      window.__said = []; window.__hush = 0;
      const say = BabyToys.say, hush = BabyToys.hush;
      BabyToys.say = (text, o) => { window.__said.push(text); return say(text, o); };
      BabyToys.hush = () => { window.__hush++; return hush(); };
    });
    for (let i = 0; i < 6; i++) { await tap(t, 200, 250); await sleep(150); }
    must(await t.p.evaluate(() => window.__said.length === 1 && window.__hush === 0), '話している途中で言い直した: ' + await t.p.evaluate(() => window.__said.join(' / ')));
    await sleep(4000); // 話し終わったら、次のタップでまた話す
    await tap(t, 200, 250); await sleep(300);
    must(await t.p.evaluate(() => window.__said.length === 2), '話し終わったのに次が話せない');
    await swipe(t, -180); await sleep(900);
    must(await t.p.evaluate(() => window.__hush === 0), 'めくったら声が止まった');
    const n = await t.p.evaluate(() => window.__said.length); await sleep(3000);
    must(await t.p.evaluate((k) => window.__said.length === k, n), 'めくったあとに前のページの声が出た');
  })],
  ['えほん：連打しながら めくっても閉じても、声が途切れず、次まで間があく', using('toys/ehon/#kabu/4', async (t, { sleep }) => {
    const taps = async (n) => { for (let i = 0; i < n; i++) { await tap(t, 200, 250); await sleep(120); } };
    await taps(30); await swipe(t, -180); await sleep(700); await taps(30);
    await t.p.evaluate(() => { close(); document.querySelectorAll('.bk')[1].click(); }); await sleep(300); await taps(25);
    await sleep(4000); await calm(t.p, 3);
  }, { init: spyVoice })],
  ['どうぶつ：親指を触れたまま連打しても、声と鳴き声が途切れず、次まで間があく', using('toys/animals/', async (t, { sleep }) => {
    // 一覧の並びは毎回ちがう。うさぎは録音の鳴き声がなく（合成音）声に数えられないので、並んでいたら ほかの どうぶつに かえておく
    await t.p.evaluate(() => {
      const cards = [...document.querySelectorAll('.card')], shown = cards.map((c) => +c.dataset.i);
      cards.filter((c) => !ANIMALS[c.dataset.i].snd).forEach((c) => setCard(c, ANIMALS.findIndex((a, i) => a.snd && !shown.includes(i))));
    });
    const at = await middle(t.p, '.card'); await thumbAndTaps(t, 25000, sleep, at.x, at.y);
    await sleep(5000); await calm(t.p, 4);
  }, { init: spyVoice })],
  ['でんわ：話している途中で「きる」を押しても、言い終わってから切れる', using('toys/phone/', async (t, { sleep }) => {
    await t.p.evaluate(() => document.querySelector('.contact').click());
    await t.p.waitForFunction(() => window.__v.length === 2, null, { timeout: 25000 }); await sleep(100);
    for (let i = 0; i < 5; i++) { await t.p.evaluate(() => document.getElementById('hangupBtn').click()); await sleep(60); }
    await t.p.waitForFunction(() => document.getElementById('home').classList.contains('active'), null, { timeout: 8000 });
    await sleep(1500); await calm(t.p, 2);
    must(await t.p.evaluate(() => window.__v.length) === 2, '切ったあとに話した');
  }, { init: `(${spyVoice})(); localStorage.setItem('babytoys.settings.v1', '{"autoCall":false}')` })],
  ['でんわ：マイクの許可を待つ間に切ったら、マイクが残らない', using('toys/phone/', async (t, { sleep }) => {
    await t.p.evaluate(() => { document.querySelector('.contact').click(); }); await sleep(3500);
    await t.p.evaluate(() => document.getElementById('hangupBtn').click()); await sleep(1500);
    must(await t.p.evaluate(() => window.__mics.length === 1 && window.__mics.every((s) => s.getTracks().every((k) => k.readyState === 'ended'))), 'マイクが入ったまま');
  }, { init: () => {
    localStorage.setItem('babytoys.settings.v1', '{"listen":true,"autoCall":false}');
    window.__mics = [];
    const real = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getUserMedia = async (c) => { await new Promise((r) => setTimeout(r, 1200)); const s = await real(c); window.__mics.push(s); return s; };
  } })],
  ['でんわ：切ったあとに しゃべりださない', using('toys/phone/', async (t, { sleep }) => {
    // 返事の直前の わずかな間（350ミリ秒）に切る
    await t.p.evaluate(() => {
      const real = window.setTimeout; window.__said = 0; window.__off = false;
      const say = BabyToys.say; BabyToys.say = (x, o) => { if (window.__off) window.__said++; say(x, o); };
      window.setTimeout = (f, ms, ...a) => { if (ms === 350 && !window.__off) { real(() => { document.getElementById('hangupBtn').click(); window.__off = true; }, 50); } return real(f, ms, ...a); };
      document.querySelector('.contact').click();
    });
    await t.p.waitForFunction(() => window.__off, null, { timeout: 25000 }); await sleep(1200);
    must(await t.p.evaluate(() => window.__said) === 0, '切ったあとに話した');
  }, { init: () => localStorage.setItem('babytoys.settings.v1', '{"autoCall":false}') })],
  ['おと：電話や Siri で止められた音が、次のタップで もどる（iPhone）', using('toys/peekaboo/', async (t, { sleep }) => {
    await tap(t, 200, 400); await sleep(300);
    await t.p.evaluate(() => { const real = window.__ac.resume.bind(window.__ac); window.__woke = 0; Object.defineProperty(window.__ac, 'state', { configurable: true, get: () => 'interrupted' }); window.__ac.resume = () => { window.__woke++; return real(); }; });
    await tap(t, 200, 400); await sleep(100);
    must(await t.p.evaluate(() => window.__woke) > 0, '起こしていない');
  }, { init: spyAudio })],
  ['おと：画面を消したあとに 鳴らない', using('toys/peekaboo/', async (t, { sleep }) => {
    await tap(t, 200, 400); await sleep(300);
    await t.p.evaluate(() => { Object.defineProperty(document, 'hidden', { get: () => true }); Object.defineProperty(document, 'visibilityState', { get: () => 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); window.__started = 0; });
    await sleep(5000);
    must(await t.p.evaluate(() => window.__started) === 0, '鳴った');
  }, { init: spyAudio })],
  ['おと：読みこみ中に止めた音が、あとから鳴らない', using('toys/animals/', async (t, { sleep }) => {
    await t.p.route('**/cow.mp3', async (r) => { await sleep(800); r.continue(); });
    await tap(t, 200, 20); await sleep(300);
    await t.p.evaluate(() => { BabyToys.play('cow'); BabyToys.hush(); window.__started = 0; }); await sleep(1500);
    must(await t.p.evaluate(() => window.__started) === 0, '鳴った');
  }, { init: spyAudio })],
  ['でんわ・いないいないばあ：iPhone でも、さわったら 画面が消えなくなる', async (o) => {
    for (const u of ['toys/phone/', 'toys/peekaboo/', 'toys/snowdome/']) await using(u, async (t, { sleep }) => { await tap(t, 200, 100); await sleep(400); must(await t.p.evaluate(() => window.__locks) === 1, u + ' ' + await t.p.evaluate(() => window.__locks)); })(o);
  }],
  ['トップ：離れた知らせが届かない指があっても、長押しのスイッチが使える', using('', async (t, { sleep }) => {
    await t.p.evaluate(() => document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 77, pointerType: 'touch', isPrimary: true })));
    await hold(t, '#snd', 1500); await sleep(100);
    must(await t.p.evaluate(() => BabyToys.soundOn()) === false, 'スイッチが動かない');
  })],
  ['トップ：もう1本の指が触れていると、スイッチは動かない', using('', async (t, { sleep }) => {
    const at = await middle(t.p, '#snd'), other = { x: 20, y: 20, id: 2 };
    await t.touch('touchStart', [other]); await t.touch('touchStart', [other, { ...at, id: 1 }]); await sleep(1500); await t.touch('touchEnd', []);
    must(await t.p.evaluate(() => BabyToys.soundOn()) === true, 'スイッチが動いた');
  })],
  ['おんがく：離れた知らせが届かない指があっても、曲が始まる', using('toys/music/', async (t, { sleep }) => {
    await t.p.evaluate(() => { const at = (type, x) => document.getElementById('songs').dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 77, pointerType: 'touch', isPrimary: true, clientX: x, clientY: 400 })); at('pointerdown', 300); at('pointermove', 200); });
    const at = await middle(t.p, '[data-song="0"] .sq'); await sleep(100);
    await tap(t, 60, 400); await sleep(400); await tap(t, at.x, at.y); await sleep(300);
    must(await t.p.evaluate(() => document.body.classList.contains('playing')), '曲が始まらない');
  })],
  ['どうぶつ：もどるボタンに ちょっと触れても、どうぶつが 引っこまない', using('toys/animals/', async (t, { sleep }) => {
    const at = await middle(t.p, '.card'); await tap(t, at.x, at.y); await sleep(600);
    const b = await middle(t.p, '#back'); await tap(t, b.x, b.y); await sleep(300);
    must(await t.p.evaluate(() => document.getElementById('big').classList.contains('show')), '引っこんだ');
  })],
  ['どうぶつ：さわっている・なぞっている間は 引っこまず、静かになったら一覧にもどる', using('toys/animals/', async (t, { sleep }) => {
    const shown = () => t.p.evaluate(() => document.getElementById('big').classList.contains('show'));
    const at = await middle(t.p, '.card'); await tap(t, at.x, at.y); await sleep(600);
    for (let i = 0; i < 12; i++) { await tap(t, 200, 500); await sleep(700); }
    must(await shown(), 'タップ中に引っこんだ');
    // 指をおいたまま なぞりつづける
    await t.touch('touchStart', [{ x: 100, y: 400, id: 1 }]);
    for (let k = 0; k < 40; k++) { await t.touch('touchMove', [{ x: 100 + (k % 2 ? 200 : 0), y: 400 + (k % 4) * 30, id: 1 }]); await sleep(200); }
    must(await shown(), 'なぞっている間に引っこんだ');
    // 親指を のせたまま 止まる → 静か
    await sleep(9000);
    must(!(await shown()), '指が止まっても もどらない');
    await t.touch('touchEnd', []);
  })],
  ['どうぶつ：本体を うごかしている間は 引っこまず、持っているだけになったら一覧にもどる', using('toys/animals/', async (t, { sleep }) => {
    const shown = () => t.p.evaluate(() => document.getElementById('big').classList.contains('show'));
    const spin = (deg, ms) => t.p.evaluate(([deg, ms]) => new Promise((done) => {
      const id = setInterval(() => window.dispatchEvent(new DeviceMotionEvent('devicemotion', { rotationRate: { alpha: deg, beta: deg / 2, gamma: 0 }, interval: 16 })), 16);
      setTimeout(() => { clearInterval(id); done(); }, ms);
    }), [deg, ms]);
    const at = await middle(t.p, '.card'); await tap(t, at.x, at.y);
    await spin(200, 13000);
    must(await shown(), 'うごかしている間に引っこんだ');
    await spin(8, 9000); // 手で持っているだけの ゆれ
    must(!(await shown()), '静かになっても もどらない');
  })],
  ['どうぶつ：もどるボタンの長押しで、ホームではなく一覧にもどる', using('toys/animals/', async (t, { sleep, base }) => {
    const shown = () => t.p.evaluate(() => document.getElementById('big').classList.contains('show'));
    const at = await middle(t.p, '.card'); await tap(t, at.x, at.y); await sleep(800);
    await hold(t, '#back', 1600); await sleep(400);
    must(!(await shown()), '長押しで一覧にもどらない');
    must(t.p.url() === base + 'toys/animals/', 'ホームへ行ってしまった: ' + t.p.url());
  })],
  ['どのおもちゃも、もどるボタンの長押しで ホームへ もどれる（ほかの指が触れていても）', async (o) => {
    for (const u of ['phone', 'peekaboo', 'vehicles', 'toothbrush', 'ehon', 'animals', 'snowdome', 'music', 'mirror', 'puzzle', 'korokoro3d']) await using(`toys/${u}/`, async (t, { sleep, base }) => {
      const sel = await t.p.evaluate(() => (document.querySelector('a.bt-hold') ? 'a.bt-hold' : '#home')), at = { ...await middle(t.p, sel), id: 1 }, kid = { x: 200, y: 600, id: 2 };
      await t.touch('touchStart', [kid]); await t.touch('touchStart', [kid, at]); await sleep(1700);
      // どうぶつ：子どもの指で大きい画面が開いていたら、1回目の長押しは一覧へ。もう1回でホームへ
      if (u === 'animals') { await t.touch('touchEnd', [at]); await sleep(400); await t.touch('touchStart', [kid, at]); await sleep(1700); }
      for (let i = 0; i < 20 && t.p.url() !== base; i++) await sleep(200); // 3D は この環境では とても遅い
      must(t.p.url() === base, u + ' から もどれない: ' + t.p.url());
    })(o);
  }],
  ['いないいないばあ：さいていの時間がすぎて、声を言いおわったら さわると つぎへ、それより前は 進まない', using('toys/peekaboo/', async (t, { sleep }) => {
    const st = () => t.p.evaluate(() => state);
    await tap(t, 200, 400); await sleep(800);
    await tap(t, 200, 400); await sleep(100);
    must(await st() === 'tame', 'ためている途中で ばあした: ' + await st());
    await sleep(1600); await tap(t, 200, 400); await sleep(100);
    must(await t.p.evaluate(() => talkNo === 0 && state === 'tame'), 'いないいない〜 の前の 間に 話した・ばあした');
    // じらしの長さは 毎回ちがう（いないいない〜 2回以上＋タメで 10秒をこえることもある）。さわる直前に つぎの声が始まったら、言いおわるのを待って もう1回
    const can = () => t.p.evaluate(() => quiet() && (state === 'ready' || (state === 'tame' && minDone && Date.now() - since >= TAP_NEXT_MS.tame)));
    for (let i = 0; i < 800 && await st() !== 'open'; i++) { if (await can()) { await tap(t, 200, 400); await sleep(100); } else await sleep(50); }
    must(await st() === 'open', 'さわっても ばあしない: ' + await st());
    await t.p.evaluate(() => scene.classList.remove('jumbo'));
    await sleep(3000); await tap(t, 200, 400); await sleep(100);
    must(await st() === 'open', 'ばあ が すぐ かくれた: ' + await st());
    await sleep(1000); await tap(t, 200, 400); await sleep(100);
    must(await st() === 'closing', 'さわっても かくれない: ' + await st());
  })],
  ['いないいないばあ：ずっと さわっていても、声は とちゅうで切れず、言いおわるまで ばあしない', using('toys/peekaboo/', async (t, { sleep }) => {
    await t.p.evaluate(() => {
      window.__bad = [];
      const real = speak;
      speak = (l, ms) => { if (!quiet()) __bad.push('声が重なった: ' + l.say); real(l, ms); };
      let inai = 0, chira = 0;
      const INAI = LINES.inai.flat().map(l => l.say), TAME = LINES.chira.concat(LINES.mada).map(l => l.say);
      speak = ((s2) => (l, ms) => { if (INAI.includes(l.say)) inai++; if (TAME.includes(l.say)) chira++; s2(l, ms); })(speak);
      const realBaa = baa;
      baa = () => {
        if (talking) __bad.push('話している途中で ばあ');
        if (inai < 2) __bad.push('いないいない〜 が ' + inai + ' 回で ばあ');
        if (!chira && !minDone) __bad.push('タメなしで ばあ');
        inai = 0; chira = 0;
        realBaa();
      };
    });
    const end = Date.now() + 40000;
    while (Date.now() < end) { await tap(t, 120 + Math.random() * 150, 300 + Math.random() * 300); await sleep(90); }
    const bad = await t.p.evaluate(() => __bad);
    must(!bad.length, bad.join('\n'));
    must(await t.p.evaluate(() => reveals) >= 2, 'ばあ が 2回も 出ない');
  })],
  ['かたちパズル：引きずって はめられる。親指を のせたまま 連打しても、さいごまで行って つぎのパズルになる', using('toys/puzzle/', async (t, { sleep }) => {
    const spots = () => t.p.evaluate(() => window.PuzzleSpots()), round = () => t.p.evaluate(() => document.getElementById('stage').dataset.round);
    const until = async (f, why) => { for (let i = 0; i < 300; i++) { if (await f()) return; await sleep(100); } throw new Error(why); };
    // 3D は この環境では とても遅いので、時間ではなく 様子を見て進める
    await until(async () => (await spots()).length === 6, 'はじまらない');
    let s = (await spots())[0]; await tap(t, s.at.x, s.at.y);
    await until(async () => (await spots())[0].state === 'tray', 'タップで ぬけない');
    s = (await spots())[0]; const y = s.hole.y + 40;
    await t.touch('touchStart', [{ ...s.at, id: 1 }]);
    for (let k = 1; k <= 6; k++) { await t.touch('touchMove', [{ x: s.at.x + (s.hole.x - s.at.x) * k / 6, y: s.at.y + (y - s.at.y) * k / 6, id: 1 }]); await sleep(60); }
    await t.touch('touchEnd', []);
    await until(async () => (await spots())[0].state === 'in', '引きずっても はまらない');
    const thumb = { x: 380, y: 770, id: 5 };
    await t.touch('touchStart', [thumb]);
    for (let i = 0; i < 1500 && await round() === '0'; i++) {
      const f = { x: 30 + Math.random() * 330, y: 90 + Math.random() * 640, id: 1 };
      await t.touch('touchStart', [thumb, f]); await sleep(30); await t.touch('touchEnd', [f]); await sleep(30);
    }
    must(await round() === '1', 'つぎのパズルに ならない: ' + JSON.stringify((await spots()).map((p) => p.state + p.found)));
    await t.touch('touchEnd', []);
  })],
  ['オフラインでも、どの画面も ひらく', async ({ browser, serve, sleep }) => {
    const server = await serve(), base = `http://127.0.0.1:${server.address().port}/`;
    const ctx = await browser.newContext(), p = await ctx.newPage(), bad = [];
    try {
      await p.goto(base);
      const saved = () => p.evaluate(async () => { for (const k of await caches.keys()) if (await (await caches.open(k)).match('__complete')) return !!navigator.serviceWorker.controller; return false; });
      for (let i = 0; i < 60 && !(await saved()); i++) await sleep(1000);
      server.close(); server.closeAllConnections(); // サーバーごと止める
      p.on('requestfailed', (r) => { if (!/^blob:/.test(r.url())) bad.push(r.url()); });
      p.on('pageerror', (e) => bad.push(String(e)));
      for (const u of ['', 'phone/', 'peekaboo/', 'vehicles/', 'toothbrush/', 'ehon/', 'animals/', 'snowdome/', 'music/', 'mirror/', 'puzzle/', 'korokoro3d/', 'mirror/album.html']) {
        await p.goto(base + (u && 'toys/' + u)); await sleep(700);
        if (!(await p.evaluate(() => !!window.BabyToys))) bad.push(u + ' が ひらかない');
      }
    } finally { server.close(); await ctx.close(); }
    must(!bad.length, bad.join('\n'));
  }],
  ['アップデート：自動で始まり、さわっても中断されず、終わると新しい版になる。電波が切れたら いまの版で遊べる', async ({ browser, serve, sleep }) => {
    let version = 'v1', slow = 0, stuck = false;
    const server = await serve(async (f, body) => {
      if (f === 'sw.js') return String(body).replace(/const VERSION = .*/, `const VERSION = '${version}';`);
      if (slow) await sleep(Math.random() * slow);
      while (stuck && /\.bin$/.test(f)) await sleep(200);
      return body;
    });
    const base = `http://127.0.0.1:${server.address().port}/`;
    const ctx = await browser.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true });
    const p = await ctx.newPage(), bad = [];
    p.on('pageerror', (e) => bad.push(String(e)));
    const until = async (f, sec, why) => { for (let i = 0; i < sec * 10; i++) { if (await p.evaluate(f).catch(() => false)) return; await sleep(100); } throw new Error(why); };
    const up = () => { const e = document.getElementById('updating'); return !!e && !e.hidden; };
    const isVer = (v) => `BabyToys.version().then((x) => x === '${v}')`;
    try {
      await p.goto(base);
      await until(isVer('v1'), 60, 'はじめの版が入らない');
      must(!(await p.evaluate(up)), 'はじめて開いたときに アップデート画面が出た');
      // 新しい版：開くだけで始まる。進みぐあいが出て、連打しても 画面が変わらない
      version = 'v2'; slow = 400;
      await p.goto(base);
      await until(up, 20, 'アップデートが 自動で始まらない');
      const seen = [], end = Date.now() + 40000, set = await p.evaluate(() => localStorage.getItem('babytoys.settings.v1'));
      while (await p.evaluate(up).catch(() => false)) {
        const pct = await p.evaluate(() => +document.querySelector('#updating .bar').getAttribute('aria-valuenow')).catch(() => null);
        if (pct !== null) seen.push(pct);
        await p.touchscreen.tap(40 + Math.random() * 310, 100 + Math.random() * 640).catch(() => {});
        must(p.url() === base, 'さわったら ページが変わった: ' + p.url());
        if (Date.now() > end) throw new Error('アップデートが 終わらない');
      }
      must(new Set(seen).size > 3 && seen.every((x, i) => !i || x >= seen[i - 1]), '進みぐあいが おかしい: ' + seen.join(' '));
      await until(isVer('v2'), 10, '新しい版に ならない');
      must(set === await p.evaluate(() => localStorage.getItem('babytoys.settings.v1')), '設定が変わった');
      // とちゅうで止まったら、いまの版のまま遊べる
      version = 'v3'; stuck = true;
      await p.goto(base);
      await until(up, 20, '2回目の アップデートが 始まらない');
      await until(() => { const e = document.getElementById('updating'); return e && e.hidden && !document.querySelector('main').inert; }, 40, '止まったまま 遊べない');
      must(await p.evaluate(isVer('v2')), '全部そろう前に 切り替わった');
    } finally { stuck = false; server.close(); server.closeAllConnections(); await ctx.close(); }
    must(!bad.length, bad.join('\n'));
  }],
  ['ころころ：どのコースも 玉がとびうつらず さいごまで つながる', using('toys/korokoro/', async ({ p }) => {
    const bad = await p.evaluate(() => {
      const out = [], K = window.KORO;
      for (let i = 0; i < K.count; i++) for (const m of [false, true]) {
        const c = K.make(i, m);
        c.balls.forEach((b) => { let q = K.where(b, -1); for (let t = 0; t < c.end; t += 1 / 120) { const r = K.where(b, t); if (!(Math.hypot(r.x - q.x, r.y - q.y) < 11) || r.x < 12 || r.x > 388) { out.push(c.name + ' ' + t.toFixed(2)); break; } q = r; } });
      }
      return out;
    });
    must(!bad.length, bad.join(' / '));
  })],
  ['ころころ：指が ふれたままでも はじまり、連打しても 止まらず さいごまで行って 次のコースになる', using('toys/korokoro/', async ({ p, touch }, { sleep }) => {
    await p.evaluate(() => window.korokoro.load(22, false)); await sleep(700);
    const st = () => p.evaluate(() => window.korokoro.state()), at = await p.evaluate(() => window.korokoro.startAt());
    const thumb = { x: 330, y: 740, id: 1 };
    await touch('touchStart', [thumb]); await sleep(200);
    must((await st()).mode === 'ready', 'はじまり でないところで はじまった');
    await touch('touchStart', [thumb, { ...at, id: 2 }]); await touch('touchEnd', [{ ...at, id: 2 }]); await sleep(200);
    const first = await st(); must(first.mode === 'run', 'はじまらない');
    let t = first.t; const end = Date.now() + 60000;
    for (;;) {
      const f = { x: 80 + Math.random() * 300, y: Math.random() * 770, id: 2 }, on = Math.random() < 0.4 ? { ...at, id: 2 } : f;
      await touch('touchStart', [thumb, on]); await touch('touchEnd', [on]); await sleep(60);
      const s = await st(); if (s.mode !== 'run') { must(t > first.goal, 'とちゅうで おわった'); break; }
      must(s.t > t, 'さわったら 止まった・もどった'); t = s.t;
      must(Date.now() < end, 'おわらない');
    }
    await sleep(1500);
    const s = await st(); must(s.mode !== 'next' && s.name !== first.name, '次のコースに ならない');
  })],
  ['ころころ3D：どのコースも 物理演算で とちゅうで止まらず さいごまで つながり、何回やっても同じ動きになる', using('toys/korokoro3d/', async ({ p }, { sleep }) => {
    for (let i = 0; i < 60 && !(await p.evaluate(() => !!window.korokoro3d && window.korokoro3d.state().mode === 'ready')); i++) await sleep(500);
    const n = await p.evaluate(() => window.korokoro3d.count), bad = [];
    for (let i = 0; i < n; i++) bad.push(...await p.evaluate(async (i) => {
      const { make, LIST } = await import(new URL('courses.js', location.href).href), out = [];
      const play = () => { const c = make(i); c.go(); while (c.t < 60 && c.goalAt == null && !c.nudges) c.step(); const r = [c.goalAt, c.nudges, c.best]; c.free(); return r; };
      const a = play(); if (a[0] == null || a[1]) out.push(LIST[i] + ' が ' + a[2].toFixed(1) + ' で止まる');
      if (i % 6 === 0 && String(play()) !== String(a)) out.push(LIST[i] + ' が 毎回ちがう');
      return out;
    }, i));
    must(!bad.length, bad.join(' / '));
  })],
  ['ころころ3D：指が ふれたままでも はじまり、連打しても 止まらず さいごまで行って 次のコースになる', using('toys/korokoro3d/', async ({ p, touch }, { sleep }) => {
    const st = () => p.evaluate(() => window.korokoro3d ? window.korokoro3d.state() : {}), thumb = { x: 330, y: 740, id: 1 };
    const until = async (f, sec, why) => { for (let i = 0; i < sec * 10; i++) { if (await f()) return; await sleep(100); } throw new Error(why); };
    await until(async () => (await st()).mode === 'ready', 30, 'ひらかない');
    await p.evaluate(() => window.korokoro3d.load(0, true)); await sleep(1500);
    const at = await p.evaluate(() => window.korokoro3d.startAt());
    await touch('touchStart', [thumb]); await sleep(300);
    must((await st()).mode === 'ready', 'はじまり でないところで はじまった');
    await touch('touchStart', [thumb, { ...at, id: 2 }]); await touch('touchEnd', [{ ...at, id: 2 }]); await sleep(300);
    must((await st()).mode === 'run', 'はじまらない');
    let t = 0, seen = null; const end = Date.now() + 240000; // 3D は この環境では とても遅い
    for (;;) {
      const f = { x: 80 + Math.random() * 300, y: Math.random() * 770, id: 2 };
      await touch('touchStart', [thumb, f]); await touch('touchEnd', [f]); await sleep(120);
      const s = await st(); if (s.mode !== 'run') { must(seen, 'とちゅうで おわった'); break; }
      must(s.t >= t && !s.nudges, 'さわったら 止まった・もどった'); t = s.t; seen = s.goal; must(Date.now() < end, 'おわらない: ' + t);
    }
    await until(async () => (await st()).mode === 'ready', 20, '次のコースに ならない');
  })],
  ['ころころ：右上のボタンは タップでは変わらず、長押しで 2D と 3D が切り替わり、つぎに開いたときも 覚えている', using('toys/korokoro/', async (t, { sleep, base }) => {
    const wait = async (u, why) => { for (let i = 0; i < 60 && t.p.url() !== base + u; i++) await sleep(200); must(t.p.url() === base + u, why + ': ' + t.p.url()); await sleep(1000); };
    const at = await middle(t.p, '#swap'); await tap(t, at.x, at.y); await sleep(500);
    must(t.p.url() === base + 'toys/korokoro/', 'タップで 切り替わった');
    await hold(t, '#swap', 1700); await wait('toys/korokoro3d/', '3D に ならない');
    await t.p.goto(base + 'toys/korokoro/').catch(() => {}); await wait('toys/korokoro3d/', '3D を 覚えていない');
    await hold(t, '#swap', 1700); await wait('toys/korokoro/', '2D に もどらない');
  })],
];
