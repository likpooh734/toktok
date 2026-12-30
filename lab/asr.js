// 기기 안 음성 인식: Moonshine tiny(영어) + ONNX Runtime Web. 소리는 이 기기 밖으로 나가지 않습니다.
import * as ort from './lib/ort.wasm.min.mjs';
import tokenizer from './lib/llama-tokenizer.js';

const base = new URL('./', import.meta.url).href;
ort.env.wasm.wasmPaths = base + 'lib/';
ort.env.wasm.numThreads = 1; // GitHub Pages에서는 여러 스레드를 쓸 수 없음
const CACHE = 'toktok-lab-moonshine-tiny-1';
const FILES = [['encoder', 'model/encoder_model.onnx', 7937661], ['decoder', 'model/decoder_model_merged.onnx', 20243286]];
const LAYERS = 6, HEADS = 8, DIM = 36, BOS = 1, EOS = 2;
let enc, dec, loading;

async function getFile(path, onBytes) {
  const url = base + path;
  let cache = null;
  try { cache = await caches.open(CACHE); const hit = await cache.match(url); if (hit) { const b = await hit.arrayBuffer(); onBytes(b.byteLength); return b; } } catch {}
  const res = await fetch(url);
  if (!res.ok) throw new Error('download ' + res.status);
  const rd = res.body.getReader(), parts = []; let n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; onBytes(value.length); }
  const out = new Uint8Array(n); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; }
  try { await cache?.put(url, new Response(out.slice().buffer)); } catch {}
  return out.buffer;
}

export function load(onProgress = () => {}) {
  return loading ??= (async () => {
    const total = FILES.reduce((s, f) => s + f[2], 0); let got = 0;
    const s = {};
    for (const [k, path] of FILES) {
      const buf = await getFile(path, n => { got += n; onProgress(Math.min(1, got / total)); });
      s[k] = await ort.InferenceSession.create(buf, { executionProviders: ['wasm'] });
    }
    enc = s.encoder; dec = s.decoder;
    await transcribe(new Float32Array(16000)); // 첫 실행이 느려서 미리 한 번 돌려 둠
  })().catch(e => { loading = null; throw e; });
}

const emptyPast = () => {
  const p = {};
  for (let i = 0; i < LAYERS; i++) for (const a of ['decoder', 'encoder']) for (const b of ['key', 'value'])
    p[`past_key_values.${i}.${a}.${b}`] = new ort.Tensor('float32', new Float32Array(0), [0, HEADS, 1, DIM]);
  return p;
};
const ids = a => new ort.Tensor('int64', BigInt64Array.from(a, BigInt), [1, a.length]);
const flag = v => new ort.Tensor('bool', [v], [1]);
function logp(data, off, V, tok) { let m = -Infinity; for (let i = 0; i < V; i++) if (data[off + i] > m) m = data[off + i]; let s = 0; for (let i = 0; i < V; i++) s += Math.exp(data[off + i] - m); return data[off + tok] - m - Math.log(s); }

async function encode(audio) { return (await enc.run({ input_values: new ort.Tensor('float32', audio, [1, audio.length]) })).last_hidden_state; }

async function greedy(hidden, maxLen) {
  let past = emptyPast(), input = [BOS]; const toks = [BOS]; let score = 0;
  for (let i = 0; i < maxLen; i++) {
    const out = await dec.run({ input_ids: ids(input), encoder_hidden_states: hidden, use_cache_branch: flag(i > 0), ...past });
    const d = out.logits.data; let best = 0; for (let j = 1; j < d.length; j++) if (d[j] > d[best]) best = j;
    score += logp(d, 0, d.length, best);
    if (best === EOS) break;
    toks.push(best); input = [best];
    for (const k of Object.keys(past)) if (i === 0 || k.includes('.decoder.')) past[k] = out[k.replace('past_key_values', 'present')];
  }
  return { text: tokenizer.decode(toks).trim(), score };
}

// 정해진 말(예: " Cat.")이 이 소리와 얼마나 맞는지 점수. 0에 가까울수록 잘 맞음
async function scoreText(hidden, text) {
  const t = tokenizer.encode(text, false, true);
  const out = await dec.run({ input_ids: ids([BOS, ...t]), encoder_hidden_states: hidden, use_cache_branch: flag(false), ...emptyPast() });
  const V = out.logits.dims[2], d = out.logits.data; let s = 0;
  [...t, EOS].forEach((tok, i) => { s += logp(d, i * V, V, tok); });
  return s;
}

export async function transcribe(audio) { return greedy(await encode(audio), 12); }

// 받아쓴 말 + 후보 단어별 점수(높은 순)
export async function recognize(audio, words) {
  const t0 = performance.now();
  const hidden = await encode(audio);
  const free = await greedy(hidden, 12);
  const ranked = [];
  for (const w of words) {
    const cap = w[0].toUpperCase() + w.slice(1);
    ranked.push({ word: w, score: Math.max(await scoreText(hidden, cap + '.'), await scoreText(hidden, cap)) });
  }
  ranked.sort((a, b) => b.score - a.score);
  return { text: free.text, freeScore: free.score, ranked, ms: Math.round(performance.now() - t0) };
}
