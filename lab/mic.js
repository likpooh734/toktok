// 마이크 소리를 16kHz로 받습니다. 소리는 메모리에만 두고 저장하지 않습니다.
// 소리가 한 번 끝날 때마다 check(소리)로 물어보고, 알아들었으면 멈추고 아니면 계속 듣습니다.
// (마이크가 켜질 때의 잡음을 말소리로 착각해 일찍 멈추는 일을 막기 위함)
const WORKLET = `registerProcessor('tap', class extends AudioWorkletProcessor { process(i) { if (i[0][0]) this.port.postMessage(i[0][0].slice()); return true; } });`;
const HEAD_MS = 120, MAX_MS = 6000, HARD_MS = 9000, END_MS = 700, MIN_LOUD_MS = 80, PAD_S = 0.3;
const AUDIO = { audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true } };

// 준비 단계에서 허용 창과 마이크 첫 켜기를 미리 끝내 둠
export async function warmUp() {
  const s = await navigator.mediaDevices.getUserMedia(AUDIO);
  await new Promise(r => setTimeout(r, 600)); s.getTracks().forEach(t => t.stop());
}

async function to16k(cut, sr) {
  const off = new OfflineAudioContext(1, Math.ceil(cut.length / sr * 16000), 16000), b = off.createBuffer(1, cut.length, sr);
  b.copyToChannel(cut, 0); const s = off.createBufferSource(); s.buffer = b; s.connect(off.destination); s.start();
  return (await off.startRendering()).getChannelData(0);
}

// 결과: { early, tries: [{ at, len }] } at = 신호 뒤 말이 시작된 때(ms), len = 말의 길이(ms)
export async function listen(onReady, check) {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  const ctx = new Ctx(); const resumed = ctx.resume(); // 버튼을 누른 순간에 열어야 사파리가 허용함
  let stream, tap;
  try {
    stream = await navigator.mediaDevices.getUserMedia(AUDIO);
    await resumed;
    const url = URL.createObjectURL(new Blob([WORKLET], { type: 'text/javascript' }));
    await ctx.audioWorklet.addModule(url); URL.revokeObjectURL(url);
    const src = ctx.createMediaStreamSource(stream), mute = ctx.createGain(); mute.gain.value = 0;
    tap = new AudioWorkletNode(ctx, 'tap'); src.connect(tap).connect(mute).connect(ctx.destination);
    const sr = ctx.sampleRate, S = ms => ms / 1000 * sr, parts = [], tries = [];
    let n = 0, segFrom = 0, first = -1, last = -1, floor = 1, loud = 0, ready = false, early = false, headSum = 0, t0 = 0;
    await new Promise((res, rej) => {
      const timer = setTimeout(res, HARD_MS); // 소리가 아예 안 들어와도 끝나게
      const end = () => { clearTimeout(timer); res(); };
      const queue = []; let running = false;
      const step = async data => {
        let s = 0; for (const v of data) s += v * v; const rms = Math.sqrt(s / data.length);
        parts.push(data); n += data.length;
        // 소리가 실제로 들어오기 시작한 뒤에야 "지금 말해요" 신호를 보냄
        if (!ready) { headSum += s; if (n < S(HEAD_MS)) return false; ready = true; early = Math.sqrt(headSum / n) > 0.02; onReady(); t0 = n; }
        floor = Math.min(floor * 1.001, Math.max(rms, 0.0005));
        if (rms > Math.max(0.008, floor * 4)) { loud += data.length; if (first < 0) first = n; last = n; }
        const over = n - t0 > S(MAX_MS), spoke = loud > S(MIN_LOUD_MS);
        if (!spoke) { if (first >= 0 && n - last > S(END_MS)) { first = last = -1; loud = 0; } return over; }
        if (!over && n - last <= S(END_MS)) return false;
        const all = new Float32Array(n - segFrom); let o = 0, at = 0;
        for (const p of parts) { if (at >= segFrom) { all.set(p, o); o += p.length; } at += p.length; }
        const from = Math.max(segFrom, first - S(PAD_S) | 0), to = Math.min(n, last + S(PAD_S) | 0);
        tries.push({ at: Math.round((first - t0) / sr * 1000), len: Math.round((last - first) / sr * 1000) });
        const done = await check(await to16k(all.slice(from - segFrom, to - segFrom), sr));
        segFrom = n; first = last = -1; loud = 0;
        return done || over;
      };
      tap.port.onmessage = async ({ data }) => {
        queue.push(data); if (running) return; running = true;
        try { while (queue.length) if (await step(queue.shift())) { queue.length = 0; tap.port.onmessage = null; end(); return; } } catch (e) { clearTimeout(timer); rej(e); }
        running = false;
      };
    });
    return { early, tries };
  } finally { if (tap) tap.port.onmessage = null; stream?.getTracks().forEach(t => t.stop()); ctx.close().catch(() => {}); }
}
