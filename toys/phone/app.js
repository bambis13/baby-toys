(function () {
  const C = window.PHONE_CONTENT;
  const Ear = window.PhoneEar;
  const BT = window.BabyToys;
  let S = BT.load();
  BT.babyProof();
  BT.registerSW('../../sw.js');

  const $ = (id) => document.getElementById(id);
  const screens = ['home', 'incoming', 'dialing', 'call'];
  let current = 'home';
  function show(name) {
    current = name;
    screens.forEach((s) => $(s).classList.toggle('active', s === name));
    if (name === 'home') scheduleAutoCall(); else clearTimeout(autoTimer);
  }

  const fill = (text) => C.fill(text, (S.childName || '').trim());

  // ---------- 音（WebAudio）----------
  let actx = null;
  function audio() {
    if (!actx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) actx = new AC();
    }
    if (actx && actx.state === 'suspended') actx.resume();
    return actx;
  }
  function tone(freq, start, dur, vol, type) {
    const a = audio(); if (!a) return;
    const o = a.createOscillator(); const g = a.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    const t = a.currentTime + start;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination);
    o.start(t); o.stop(t + dur + 0.05);
  }
  function playRingtone() {
    if (!S.sound || !S.ringtone) return;
    // マリンバ風のかわいい着信音
    const notes = [784, 659, 784, 1047, 988, 784];
    notes.forEach((f, i) => tone(f, i * 0.16, 0.3, 0.25 * S.volume, 'triangle'));
  }
  // よびだし音「プルルルル」（400Hz を1秒に16回ふるわせる、日本の電話の音）。耳に当てて遊ぶので小さめに鳴らす
  let ringback = [];
  function playRingback(start) {
    if (!S.sound) return;
    const a = audio(); if (!a) return;
    const t = a.currentTime + start, end = t + 1.0, vol = 0.16 * S.volume;
    const o = a.createOscillator(), wobble = a.createOscillator();
    const depth = a.createGain(), trem = a.createGain(), g = a.createGain();
    o.frequency.value = 400; wobble.frequency.value = 16;
    trem.gain.value = 0.5; depth.gain.value = 0.5;
    wobble.connect(depth).connect(trem.gain);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.03);
    g.gain.setValueAtTime(vol, end - 0.05);
    g.gain.linearRampToValueAtTime(0, end);
    o.connect(trem).connect(g).connect(a.destination);
    [o, wobble].forEach((n) => { n.start(t); n.stop(end + 0.05); });
    ringback.push(o, wobble, g);
  }
  function stopRingback() {
    ringback.forEach((n) => { try { n.stop ? n.stop() : n.disconnect(); } catch (e) { /* まだ鳴っていない・もう止まっている */ } });
    ringback = [];
  }
  // 相手がでたときの「カチャ」
  function playPickup() {
    if (!S.sound) return;
    tone(1300, 0, 0.04, 0.12 * S.volume, 'square');
    tone(700, 0.05, 0.06, 0.1 * S.volume, 'square');
  }

  // ---------- こえ ----------
  BT.useVoice('phone');
  document.addEventListener('pointerdown', audio, true);

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  function estimate(text, rate) { return Math.max(1100, text.length * 190 / (rate || 1)); }

  // 録音の声は名前を呼ばない（公開リポジトリに名前を置かないため）。名前は画面の文字にだけ出る
  function speak(line, caller, token) {
    const text = C.fill(line, '');
    const rate = BT.naturalRate(caller.rate || 1);
    // 音なし：話しているつもりの時間だけ待つ
    if (!S.sound) return sleep(estimate(text, rate));
    return new Promise((resolve) => {
      const finish = () => { clearTimeout(fallback); resolve(); };
      const fallback = setTimeout(finish, text.length * 450 + 3000);
      token.cancelers.push(finish);
      BT.say(text, { voiceRate: caller.voice, pitch: caller.pitch, rate: caller.rate, onend: finish });
    });
  }

  // ---------- 通話の中身をつくる ----------
  const bags = {};
  function draw(key, list) {
    if (!bags[key] || bags[key].length === 0) {
      bags[key] = list.map((x, i) => i).sort(() => Math.random() - 0.5);
    }
    return list[bags[key].pop()];
  }
  const pick = C.pick;

  const makers = {
    talk: () => draw('talk', C.talks),
    echo: () => draw('echo', C.echoes),
    call: () => C.callSeg(draw('call', C.calls)),
    vehicle: () => C.vehicleSeg(draw('vehicle', C.vehicles)),
    word: () => C.wordSeg(draw('word', C.words)),
    body: () => C.bodySeg(draw('body', C.bodies)),
    play: () => draw('play', C.plays),
    story: () => draw('story', C.stories)
  };
  // 本当の電話みたいに：あいさつ → おしゃべり → あそび → おしゃべり →（ときどき おはなし）→ ばいばい
  function buildScript(caller) {
    const plan = [
      'talk',
      pick(['call', 'call', 'echo', 'vehicle', 'word']),
      pick(['play', 'play', 'echo', 'body']),
      'talk'
    ];
    if (Math.random() < 0.35) plan.push('story');
    const steps = [].concat(caller.hello);
    plan.forEach((k) => steps.push(...makers[k]()));
    steps.push(...caller.bye);
    return steps;
  }

  // ---------- 通話の進行 ----------
  let token = null;
  let timerId = null;
  let activeCaller = null;

  function setCaller(caller) {
    activeCaller = caller;
    document.documentElement.style.setProperty('--bg', caller.color);
    ['inAvatar', 'dialAvatar', 'callAvatar'].forEach((id) => ($(id).textContent = caller.emoji));
    ['inName', 'dialName', 'callName'].forEach((id) => ($(id).textContent = caller.name));
  }

  function setCard(emoji) {
    const card = $('card');
    card.textContent = emoji;
    card.classList.remove('pop', 'idle');
    void card.offsetWidth;
    card.classList.add('pop');
  }

  async function startCall(caller) {
    if (current === 'call') return;
    stopRinging();
    stopDialing();
    setCaller(caller);
    show('call');
    BT.vibrate(40);
    const t = { cancelled: false, cancelers: [] };
    token = t;
    const t0 = Date.now();
    $('callTimer').textContent = '0:00';
    timerId = setInterval(() => {
      const s = Math.floor((Date.now() - t0) / 1000);
      $('callTimer').textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    }, 500);

    if (S.listen) await Ear.open(audio());
    await sleep(600);
    await runSteps(buildScript(caller), caller, t);
    if (!t.cancelled) endCall();
  }

  // 1ステップずつ話す。ask があれば子どものこえを待って、返事を変える
  const GAP = 1000; // セリフとセリフの間（ゆっくりめ）
  async function line(step, caller, t) {
    const text = fill(step.say);
    setCard(step.show || caller.emoji);
    $('caption').textContent = text;
    $('callAvatar').classList.add('talking');
    await speak(step.say, caller, t);
    $('callAvatar').classList.remove('talking');
    $('card').classList.add('idle');
  }
  async function hear(t, wait) {
    if (!Ear.isOpen()) return null;
    $('call').classList.add('listening');
    await sleep(250); // 自分の声の余韻を聞かないように
    const r = t.cancelled ? null : await Ear.listen({ wait: wait || 6000 });
    $('call').classList.remove('listening');
    return r;
  }
  const heardLine = (r) => draw(r.ms > 2000 ? 'heardLong' : 'heardShort', r.ms > 2000 ? C.HEARD.long : C.HEARD.short);
  async function reply(v, fallback, caller, t) {
    if (t.cancelled) return;
    if (Array.isArray(v)) return runSteps(v, caller, t);
    await sleep(350);
    await line({ say: v || fallback, show: null }, caller, t);
    await sleep(GAP);
  }
  async function runSteps(steps, caller, t) {
    for (const step of steps) {
      if (t.cancelled) return;
      await line(step, caller, t);
      if (t.cancelled) return;
      const ask = step.ask;
      if (!ask) { await sleep(step.pause || GAP); continue; }
      let r = await hear(t, ask.wait);
      if (t.cancelled) return;
      if (!r) { // マイクなし：待ってから返事
        await sleep(ask.wait || 3500);
        if (ask.heard) await reply(ask.heard, null, caller, t);
        else await sleep(GAP);
        continue;
      }
      if (r.spoke) { await reply(ask.heard, heardLine(r), caller, t); continue; }
      if (ask.quiet) { await reply(ask.quiet, null, caller, t); continue; }
      // 聞こえなかったら、もう一度だけ呼びかける
      await reply(null, draw('quiet', C.QUIET), caller, t);
      r = await hear(t, 5000);
      if (t.cancelled) return;
      if (r && r.spoke) await reply(null, heardLine(r), caller, t);
    }
  }

  function endCall() {
    if (token) {
      token.cancelled = true;
      token.cancelers.forEach((f) => f());
      token = null;
    }
    BT.hush();
    Ear.close();
    $('call').classList.remove('listening');
    clearInterval(timerId);
    $('callAvatar').classList.remove('talking');
    $('caption').textContent = '';
    BT.vibrate([30, 60, 30]);
    show('home');
  }

  // 着信
  let ringTimer = null, ringStop = null;
  function incoming(caller) {
    setCaller(caller || pick(C.callers));
    show('incoming');
    const ring = () => { playRingtone(); BT.vibrate([400, 200, 400]); };
    ring();
    ringTimer = setInterval(ring, 2200);
    ringStop = setTimeout(() => { stopRinging(); show('home'); }, 30000);
  }
  function stopRinging() {
    clearInterval(ringTimer); clearTimeout(ringStop);
    if (navigator.vibrate) navigator.vibrate(0);
  }

  // 発信：「プルルルル」を2回聞いてから、相手がでる
  let dialTimers = [];
  function dial(caller) {
    if (current !== 'home') return; // あちこち同時に触っても、かけるのは1回だけ
    setCaller(caller);
    show('dialing');
    playRingback(0.15);
    playRingback(1.75);
    dialTimers.push(setTimeout(playPickup, 3000));
    dialTimers.push(setTimeout(() => startCall(caller), 3150));
  }
  function stopDialing() {
    dialTimers.forEach(clearTimeout); dialTimers = [];
    stopRingback();
  }
  function cancelDial() {
    stopDialing();
    show('home');
  }

  // 放っておくと電話がかかってくる
  let autoTimer = null;
  function scheduleAutoCall() {
    clearTimeout(autoTimer);
    if (!S.autoCall) return;
    autoTimer = setTimeout(() => { if (current === 'home' && !$('settings').open) incoming(); }, 9000 + Math.random() * 6000);
  }

  // ---------- 画面のくみたて ----------
  const contacts = $('contacts');
  C.callers.forEach((c) => {
    const b = document.createElement('button');
    b.className = 'contact';
    b.innerHTML = '<span class="face"></span><span class="label"></span>';
    b.querySelector('.face').textContent = c.emoji;
    b.querySelector('.face').style.background = c.color;
    b.querySelector('.label').textContent = c.name;
    b.addEventListener('click', () => dial(c));
    contacts.appendChild(b);
  });
  $('home').addEventListener('pointerdown', scheduleAutoCall);

  // 着信画面はどこを触っても「でる」（きるボタン以外）
  $('incoming').addEventListener('click', (e) => {
    if (e.target.closest('#declineBtn')) return;
    startCall(activeCaller);
  });
  $('declineBtn').addEventListener('click', () => { stopRinging(); show('home'); });
  $('cancelDialBtn').addEventListener('click', cancelDial);
  $('hangupBtn').addEventListener('click', endCall);

  function tick() {
    const d = new Date();
    $('clock').textContent = d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0');
  }
  tick(); setInterval(tick, 10000);

  // 画面を消さない
  window.__wantAwake = true;
  BT.keepAwake(true);

  // ---------- 設定 ----------
  const dlg = $('settings');
  function fillForm() {
    $('setName').value = S.childName;
    $('setSound').checked = S.sound;
    $('setVolume').value = S.volume;
    $('setRingtone').checked = S.ringtone;
    $('setVibrate').checked = S.vibrate;
    $('setAutoCall').checked = S.autoCall;
    $('setListen').checked = !!S.listen;
  }
  function readForm() {
    S.childName = $('setName').value.trim();
    S.sound = $('setSound').checked;
    S.volume = parseFloat($('setVolume').value);
    S.ringtone = $('setRingtone').checked;
    S.vibrate = $('setVibrate').checked;
    S.autoCall = $('setAutoCall').checked;
    S.listen = $('setListen').checked;
    BT.save(S);
  }
  // 子どもがさわっても開かないよう、長押しでだけ開く。タップではヒントを出すだけ
  let hintTimer = null;
  BT.holdButton($('openSettings'), () => {
    if (dlg.open || current !== 'home') return;
    clearTimeout(autoTimer);
    fillForm();
    dlg.showModal();
    BT.vibrate(30);
  }, { onTap: () => {
    scheduleAutoCall();
    $('holdHint').classList.add('on'); clearTimeout(hintTimer);
    hintTimer = setTimeout(() => $('holdHint').classList.remove('on'), 1200);
  } });
  dlg.addEventListener('change', readForm);
  // マイクを使うときは、ここ（おとなが触る画面）で許可をもらっておく
  if (!Ear.supported()) { $('setListen').disabled = true; $('listenHint').textContent = 'この端末では使えません。'; }
  $('setListen').addEventListener('change', async () => {
    if (!$('setListen').checked) return;
    $('listenHint').textContent = 'マイクの許可を聞いています…';
    const ok = await Ear.ask();
    $('setListen').checked = ok;
    readForm();
    $('listenHint').textContent = ok
      ? 'オンにしました。おへんじを待って、こえがしたら返事が変わります（何を言ったかまではわかりません）。録音や送信はしません。'
      : 'マイクが使えませんでした。ブラウザの設定でマイクを許可してください。';
  });
  dlg.addEventListener('input', readForm);
  dlg.addEventListener('close', () => { readForm(); scheduleAutoCall(); });
  $('testVoice').addEventListener('click', () => {
    readForm();
    speak(window.PHONE_TEST_LINE, C.callers[0], { cancelers: [] });
  });

  // 他の画面から戻ったら通話を止める
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      if (current === 'call') endCall();
      if (current === 'incoming') { stopRinging(); show('home'); }
      if (current === 'dialing') cancelDial();
    }
  });

  show('home');
})();
