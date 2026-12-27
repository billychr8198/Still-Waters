/* ============================================================
   STILL WATERS — the translator, running on the reader's own device
   ------------------------------------------------------------
   A background worker around Bergamot, the open-source engine that
   Firefox uses to translate pages. The words of a prayer are handed to
   this file and nowhere else: nothing is sent to a translation service.

   In:  { job, files, path: ['en-id'], texts: ['…'] }
   Out: { job, part }   how much of the download is done, 0 to 1
        { job, texts }  the translations, in the same order
        { job, error }
============================================================ */
'use strict';
const CACHE = 'still-waters-translate-1';
const models = new Map();
let engine = null;
let tail = Promise.resolve();

self.onmessage = ({ data }) => {
  tail = tail.then(() => work(data)).catch((err) => self.postMessage({ job: data.job, error: String((err && err.message) || err) }));
};

async function work({ job, files, path, texts }) {
  const wanted = ['engine.wasm', ...path.flatMap((pair) => ['model.bin', 'lex.bin', 'vocab.spm'].map((f) => `${pair}/${f}`))]
    .filter((f) => (f === 'engine.wasm' ? !engine : !models.has(f.split('/')[0])));
  const total = wanted.reduce((n, f) => n + files[f], 0);
  let got = 0;
  let told = 0;
  const step = (n) => {
    got += n;
    if (total && got / total - told > 0.02) { told = got / total; self.postMessage({ job, part: Math.min(told, 1) }); }
  };
  const loaded = {};
  await Promise.all(wanted.map(async (f) => { loaded[f] = await load(`${f}.gz`, step); }));

  if (!engine) engine = await start(loaded['engine.wasm']);
  for (const pair of path) if (!models.has(pair)) models.set(pair, model(pair, loaded));
  self.postMessage({ job, texts: translate(path.map((pair) => models.get(pair)), texts) });
}

/* ---------- files: downloaded once, then kept by the browser ---------- */
async function load(file, step) {
  const url = new URL(file, self.location.href).href;
  let cache = null;
  try { cache = await caches.open(CACHE); } catch { /* private window: download it again next time */ }
  let res = cache && (await cache.match(url));
  if (!res) {
    res = await fetch(url);
    if (!res.ok) throw new Error(`${file}: ${res.status}`);
    const reader = res.body.getReader();
    const chunks = [];
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      step(value.length);
    }
    const blob = new Blob(chunks);
    if (cache) { try { await cache.put(url, new Response(blob)); } catch { /* storage full */ } }
    res = new Response(blob);
  }
  return new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}

/* ---------- the engine ---------- */
const GEMM = {
  int8_prepare_a: 'int8PrepareAFallback',
  int8_prepare_b: 'int8PrepareBFallback',
  int8_prepare_b_from_transposed: 'int8PrepareBFromTransposedFallback',
  int8_prepare_b_from_quantized_transposed: 'int8PrepareBFromQuantizedTransposedFallback',
  int8_prepare_bias: 'int8PrepareBiasFallback',
  int8_multiply_and_add_bias: 'int8MultiplyAndAddBiasFallback',
  int8_select_columns_of_b: 'int8SelectColumnsOfBFallback',
};

function start(wasm) {
  return new Promise((resolve, reject) => {
    const Module = {
      print() {}, printErr() {},
      instantiateWasm(info, accept) {
        const gemm = Object.fromEntries(Object.entries(GEMM).map(([name, own]) => [name, (...a) => Module.asm[own](...a)]));
        WebAssembly.instantiate(wasm, { ...info, wasm_gemm: gemm }).then(({ instance }) => accept(instance)).catch(reject);
        return {};
      },
      onAbort: reject,
      onRuntimeInitialized() { resolve({ module: Module, service: new Module.BlockingService({ cacheSize: 0 }) }); },
    };
    self.Module = Module;
    self.importScripts('engine.js');
  });
}

function model(pair, loaded) {
  const { module } = engine;
  const memory = (buffer, align) => {
    const m = new module.AlignedMemory(buffer.byteLength, align);
    m.getByteArrayView().set(new Int8Array(buffer));
    return m;
  };
  const vocabs = new module.AlignedMemoryList();
  vocabs.push_back(memory(loaded[`${pair}/vocab.spm`], 64));
  const config = ['beam-size: 1', 'normalize: 1.0', 'word-penalty: 0', 'cpu-threads: 0', 'gemm-precision: int8shiftAlphaAll',
    'skip-cost: true', 'alignment: soft', 'quiet: true', 'quiet-translation: true', 'max-length-break: 128',
    'mini-batch-words: 1024', 'workspace: 128', 'max-length-factor: 2.0', ''].join('\n');
  return new module.TranslationModel(config, memory(loaded[`${pair}/model.bin`], 256), memory(loaded[`${pair}/lex.bin`], 64), vocabs, null);
}

function translate(chain, texts) {
  const { module, service } = engine;
  const input = new module.VectorString();
  const options = new module.VectorResponseOptions();
  texts.forEach((t) => { input.push_back(t); options.push_back({ alignment: false, html: false, qualityScores: false }); });
  const out = chain.length > 1
    ? service.translateViaPivoting(chain[0], chain[1], input, options)
    : service.translate(chain[0], input, options);
  const result = texts.map((_, i) => out.get(i).getTranslatedText());
  input.delete(); options.delete(); out.delete();
  return result;
}
