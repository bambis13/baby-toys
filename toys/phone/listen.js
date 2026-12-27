// 子どものこえを聞く（マイク）。何を言ったかはわからないが、「こえがした／しなかった」「どのくらい話したか」がわかる。
// 端末の中だけで動き、録音も送信もしない。ダウンロードもなし。
//
// しくみ：人のこえが多い高さ（300〜3500Hz）の大きさを見て、
// まわりの音（車や飛行機のゴーッという音）の大きさを自動で覚え、それより十分大きい音が少し続いたら「こえ」とみなす。
window.PhoneEar = (function () {
  const BAND = [300, 3500];   // こえの高さの範囲（Hz）
  const OVER = 10;            // まわりの音より何dB大きければこえとみなすか
  const ONSET_MS = 140;       // これだけ続いたら話しはじめ
  const FRAME_MS = 20;

  let stream = null, ctx = null, src = null, an = null, buf = null, timer = null;
  let floor = null;           // まわりの音の大きさ（dB）
  let job = null;             // いま待っている listen()
  let session = 0;            // open / close のたびに進む。許可を待っている間に電話が切れたかを見る

  function supported() {
    return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  }

  // 許可がすでにあるか（'granted' / 'prompt' / 'denied' / 'unknown'）
  async function permission() {
    try {
      const p = await navigator.permissions.query({ name: 'microphone' });
      return p.state;
    } catch (e) { return 'unknown'; }
  }

  // 設定画面から呼ぶ：許可をもらうだけ
  async function ask() {
    if (!supported()) return false;
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true });
      s.getTracks().forEach((t) => t.stop());
      return true;
    } catch (e) { return false; }
  }

  function bandLevel() {
    an.getFloatFrequencyData(buf);
    const hz = ctx.sampleRate / an.fftSize;
    const lo = Math.max(1, Math.floor(BAND[0] / hz)), hi = Math.min(buf.length - 1, Math.ceil(BAND[1] / hz));
    let p = 0;
    for (let i = lo; i <= hi; i++) p += Math.pow(10, buf[i] / 10);
    return 10 * Math.log10(p / (hi - lo + 1) + 1e-12);
  }

  function tick() {
    const e = bandLevel();
    if (!isFinite(e)) return;
    if (floor === null) floor = e;
    const loud = e > floor + OVER;
    // まわりの音：静かになるとすぐ下げ、うるさくなるとゆっくり上げる（こえで上がりすぎないように）
    if (!job || !job.speaking) {
      if (e < floor) floor += (e - floor) * 0.3;
      else if (!loud) floor += Math.min(0.05, (e - floor) * 0.02);
      else floor += 0.01;
    }
    if (!job) return;
    const now = performance.now();
    if (loud) {
      job.lastLoud = now;
      job.run += FRAME_MS;
      if (!job.speaking && job.run >= ONSET_MS) { job.speaking = true; job.start = now - job.run; }
    } else {
      job.run = Math.max(0, job.run - FRAME_MS * 2);
    }
    if (job.speaking) {
      if (now - job.lastLoud > job.endSilence || now - job.start > job.maxSpeech) {
        finish({ spoke: true, ms: Math.round(job.lastLoud - job.start) });
      }
    } else if (now - job.begin > job.wait) {
      finish({ spoke: false, ms: 0 });
    }
  }

  function finish(result) {
    const j = job; job = null;
    if (j) { clearTimeout(j.guard); j.resolve(result); }
  }

  // 通話のはじめに呼ぶ。マイクが使えれば true
  async function open(audioCtx) {
    if (stream) return true;
    if (!supported() || !audioCtx) return false;
    const mine = ++session;
    let got;
    try {
      got = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: false, channelCount: 1 }
      });
    } catch (e) { return false; }
    // 待っている間に電話が切れていたら すぐ止める（マイクが入ったままにならないように）
    if (mine !== session) { got.getTracks().forEach((t) => t.stop()); return false; }
    stream = got;
    ctx = audioCtx;
    src = ctx.createMediaStreamSource(stream);
    an = ctx.createAnalyser();
    an.fftSize = 512; an.smoothingTimeConstant = 0;
    buf = new Float32Array(an.frequencyBinCount);
    src.connect(an);
    timer = setInterval(tick, FRAME_MS);
    return true;
  }

  function close() {
    session++;
    finish({ spoke: false, ms: 0, cancelled: true });
    clearInterval(timer); timer = null;
    try { src && src.disconnect(); } catch (e) { /* noop */ }
    if (stream) stream.getTracks().forEach((t) => t.stop());
    stream = src = an = null;
  }

  // こえを待つ。{ spoke: こえがしたか, ms: 話した長さ }
  // wait: 話しはじめを待つ長さ / endSilence: これだけ静かになったら話しおわり
  function listen(opts) {
    opts = opts || {};
    finish({ spoke: false, ms: 0, cancelled: true });
    if (!stream) return Promise.resolve({ spoke: false, ms: 0, noMic: true });
    return new Promise((resolve) => {
      const now = performance.now();
      job = { resolve, begin: now, wait: opts.wait || 6000, endSilence: opts.endSilence || 1000,
        maxSpeech: opts.maxSpeech || 8000, run: 0, speaking: false, lastLoud: now, start: now };
      job.guard = setTimeout(() => finish({ spoke: job && job.speaking, ms: 0 }), job.wait + job.maxSpeech + 2000);
    });
  }

  const isOpen = () => !!stream;
  const level = () => (an ? bandLevel() - (floor || 0) : 0);

  return { supported, permission, ask, open, close, listen, isOpen, level,
    cancel: () => finish({ spoke: false, ms: 0, cancelled: true }) };
})();
