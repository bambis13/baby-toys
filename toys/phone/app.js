(function () {
  const C = window.PHONE_CONTENT;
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

  // ---------- 文字の差し込み ----------
  function fill(text) {
    const n = (S.childName || '').trim();
    return text
      .replace(/\{nameno\}/g, n ? n + 'ちゃんの ' : '')
      .replace(/\{name\}/g, n ? n + 'ちゃん' : '')
      .replace(/^[、\s]+/, '')
      .replace(/、\s*([？！。])/g, '$1');
  }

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
  const soundOn = () => S.sound && S.ringtone;
  function playRingtone() {
    if (!soundOn()) return;
    // マリンバ風のかわいい着信音
    const notes = [784, 659, 784, 1047, 988, 784];
    notes.forEach((f, i) => tone(f, i * 0.16, 0.3, 0.25 * S.volume, 'triangle'));
  }
  function playRingback() {
    if (!soundOn()) return;
    tone(400, 0, 1.0, 0.08 * S.volume, 'sine');
    tone(420, 0, 1.0, 0.08 * S.volume, 'sine');
  }

  // ---------- 読み上げ ----------
  const synth = window.speechSynthesis;
  let jaVoices = [];
  function loadVoices() {
    if (!synth) return;
    // いちばん自然に聞こえる声が先頭（shared/common.js で並べる）
    jaVoices = BT.jaVoices();
    renderVoiceOptions();
  }
  if (synth) {
    loadVoices();
    synth.addEventListener && synth.addEventListener('voiceschanged', loadVoices);
  }
  function pickVoice() {
    return (S.voiceChoice && jaVoices.find((v) => v.voiceURI === S.voiceChoice)) || jaVoices[0] || null;
  }
  let unlocked = false;
  function unlock() {
    audio();
    if (unlocked || !synth) return;
    unlocked = true;
    try { // iOSは最初の読み上げをタップの中で行う必要がある
      const u = new SpeechSynthesisUtterance(' ');
      u.volume = 0; synth.speak(u);
    } catch (e) { /* noop */ }
  }
  document.addEventListener('pointerdown', unlock, true);

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  function estimate(text, rate) { return Math.max(1100, text.length * 190 / (rate || 1)); }

  function speak(text, caller, token) {
    const rate = BT.naturalRate(caller.rate || 1);
    const voice = pickVoice();
    if (!S.sound || !synth || !voice) {
      // 音なし：話しているつもりの時間だけ待つ
      return sleep(estimate(text, rate));
    }
    return new Promise((resolve) => {
      let done = false;
      const finish = () => { if (!done) { done = true; clearTimeout(fallback); resolve(); } };
      const u = new SpeechSynthesisUtterance(BT.readable(text));
      u.lang = 'ja-JP'; u.voice = voice;
      u.pitch = BT.naturalPitch(caller.pitch || 1); u.rate = rate; u.volume = S.volume;
      u.onend = finish; u.onerror = finish;
      const fallback = setTimeout(finish, text.length * 450 + 3000);
      token.cancelers.push(finish);
      synth.speak(u);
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
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  const makers = {
    word: () => C.wordSeg(draw('word', C.words)),
    sound: () => C.soundSeg(draw('sound', C.sounds)),
    vehicle: () => C.vehicleSeg(draw('vehicle', C.vehicles)),
    color: () => C.colorSeg(draw('color', C.colors)),
    body: () => C.bodySeg(draw('body', C.body)),
    chat: () => draw('chat', C.chats),
    play: () => draw('play', C.plays),
    story: () => draw('story', C.stories)
  };
  function buildScript(caller) {
    const plan = [
      pick(['word', 'word', 'sound']),
      pick(['sound', 'vehicle', 'color', 'body']),
      pick(['chat', 'play']),
      pick(['story', 'story', 'play', 'word']),
      pick(['chat', 'body', 'sound', 'word'])
    ];
    // 同じ種類が続かないように
    const seen = new Set();
    const steps = [].concat(caller.hello);
    plan.forEach((k) => {
      if (seen.has(k) && k !== 'word') k = 'word';
      seen.add(k);
      steps.push(...makers[k]());
    });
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
    stopRinging();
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

    await sleep(500);
    const steps = buildScript(caller);
    for (const step of steps) {
      if (t.cancelled) return;
      const text = fill(step.say);
      setCard(step.show || caller.emoji);
      $('caption').textContent = text;
      $('callAvatar').classList.add('talking');
      await speak(text, caller, t);
      $('callAvatar').classList.remove('talking');
      if (t.cancelled) return;
      $('card').classList.add('idle');
      await sleep(step.pause || 450);
    }
    if (!t.cancelled) endCall();
  }

  function endCall() {
    if (token) {
      token.cancelled = true;
      token.cancelers.forEach((f) => f());
      token = null;
    }
    if (synth) synth.cancel();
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

  // 発信
  let dialTimers = [];
  function dial(caller) {
    setCaller(caller);
    show('dialing');
    playRingback();
    dialTimers.push(setTimeout(playRingback, 1500));
    dialTimers.push(setTimeout(() => startCall(caller), 2800));
  }
  function cancelDial() {
    dialTimers.forEach(clearTimeout); dialTimers = [];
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
  function renderVoiceOptions() {
    const sel = $('setVoice');
    sel.innerHTML = '';
    const auto = document.createElement('option');
    auto.value = '';
    auto.textContent = 'おまかせ（いちばん しぜんな こえ' + (jaVoices[0] ? '：' + jaVoices[0].name : '') + '）';
    sel.appendChild(auto);
    jaVoices.forEach((v) => {
      const o = document.createElement('option');
      o.value = v.voiceURI;
      o.textContent = v.name + (v.localService ? '' : '（ネット必要）');
      sel.appendChild(o);
    });
    sel.value = (S.voiceChoice && jaVoices.some((v) => v.voiceURI === S.voiceChoice)) ? S.voiceChoice : '';
    $('voiceHint').textContent = jaVoices.length
      ? '「ネット必要」と出ていない声ならオフラインでも話せます。iPhoneは「設定 > アクセシビリティ > 読み上げコンテンツ > 声 > 日本語」で Kyoko（拡張）や O-Ren（プレミアム）などを追加すると、ずっと自然になります。'
      : '日本語の声が見つかりません。こえなしで、絵とバイブだけで遊べます。端末の設定で日本語の読み上げ音声を追加すると話すようになります。';
  }
  function fillForm() {
    $('setName').value = S.childName;
    $('setSound').checked = S.sound;
    $('setVolume').value = S.volume;
    $('setRingtone').checked = S.ringtone;
    $('setVibrate').checked = S.vibrate;
    $('setAutoCall').checked = S.autoCall;
    renderVoiceOptions();
  }
  function readForm() {
    S.childName = $('setName').value.trim();
    S.sound = $('setSound').checked;
    S.volume = parseFloat($('setVolume').value);
    S.ringtone = $('setRingtone').checked;
    S.vibrate = $('setVibrate').checked;
    S.autoCall = $('setAutoCall').checked;
    S.voiceChoice = $('setVoice').value || '';
    BT.save(S);
  }
  $('openSettings').addEventListener('click', () => {
    clearTimeout(autoTimer);
    fillForm();
    dlg.showModal();
  });
  dlg.addEventListener('change', readForm);
  dlg.addEventListener('input', readForm);
  dlg.addEventListener('close', () => { readForm(); scheduleAutoCall(); });
  $('testVoice').addEventListener('click', () => {
    readForm();
    if (synth) synth.cancel();
    speak(fill('もしもし、{name}？ きこえるかな？'), C.callers[0], { cancelers: [] });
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
