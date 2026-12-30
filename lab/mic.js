// 마이크 소리를 16kHz로 받아, 말이 끝나면 자동으로 멈춥니다. 소리는 메모리에만 두고 저장하지 않습니다.
const WORKLET = `registerProcessor('tap', class extends AudioWorkletProcessor { process(i) { if (i[0][0]) this.port.postMessage(i[0][0].slice()); return true; } });`;
const MAX_MS = 5000, END_MS = 700;
export async function listen(onReady) {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  const ctx = new Ctx(); const resumed = ctx.resume(); // 버튼을 누른 순간에 열어야 사파리가 허용함
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true } });
    await resumed;
    const url = URL.createObjectURL(new Blob([WORKLET], { type: 'text/javascript' }));
    await ctx.audioWorklet.addModule(url); URL.revokeObjectURL(url);
    const src = ctx.createMediaStreamSource(stream), tap = new AudioWorkletNode(ctx, 'tap'), mute = ctx.createGain(); mute.gain.value = 0;
    src.connect(tap).connect(mute).connect(ctx.destination);
    onReady();
    const sr = ctx.sampleRate, parts = []; let n = 0, first = -1, last = -1, floor = 1, loud = 0;
    await new Promise(res => {
      const t = setTimeout(res, MAX_MS + 1500);
      tap.port.onmessage = ({ data }) => {
        let s = 0; for (const v of data) s += v * v; const rms = Math.sqrt(s / data.length);
        parts.push(data); n += data.length;
        floor = Math.min(floor * 1.001, Math.max(rms, 0.0005));
        if (rms > Math.max(0.008, floor * 4)) { loud += data.length; if (first < 0) first = n; last = n; }
        const ms = x => x / sr * 1000;
        if (ms(n) > MAX_MS || (ms(loud) > 80 && ms(n - last) > END_MS)) { clearTimeout(t); res(); }
      };
    });
    tap.port.onmessage = null;
    const spoke = loud / sr * 1000 > 80; if (!spoke) return { audio: null, spoke };
    const all = new Float32Array(n); let o = 0; for (const p of parts) { all.set(p, o); o += p.length; }
    const cut = all.subarray(Math.max(0, first - sr * 0.3 | 0), Math.min(n, last + sr * 0.3 | 0));
    const off = new OfflineAudioContext(1, Math.ceil(cut.length / sr * 16000), 16000), b = off.createBuffer(1, cut.length, sr);
    b.copyToChannel(cut, 0); const s = off.createBufferSource(); s.buffer = b; s.connect(off.destination); s.start();
    return { audio: (await off.startRendering()).getChannelData(0), spoke };
  } finally { stream?.getTracks().forEach(t => t.stop()); ctx.close().catch(() => {}); }
}
