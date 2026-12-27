/* ============================================================
   STILL WATERS — a person's own prayers, in the site's other languages
   ------------------------------------------------------------
   When a prayer was written in another language than the one the site
   is showing, it is translated once and the translation is kept with
   the prayer, so it follows the person to their other devices:
     tr: { id: { of, title, text, closing: {…}, own } }
   `of` is a fingerprint of the original. When the original is edited it
   no longer matches, and the prayer is translated again. `own` is true
   once the person has corrected the translation by hand.

   Prayers are private, so they are translated on the reader's own device
   and never sent to a translation service:
     1. by the translator in /translate (any current browser), or
     2. for a language that has no files there, by the one built into
        the browser (Chrome and Edge).

   To add a direction, put its three files in /translate/<from>-<to>/ and
   list them with their sizes in FILES. Anything without a direct route
   goes through English.
============================================================ */
window.swTranslate = (() => {
  const FILES = {
    'en-id/lex.bin': 1681348,
    'en-id/model.bin': 12501284,
    'en-id/vocab.spm': 379038,
    'en-nl/lex.bin': 2105123,
    'en-nl/model.bin': 23373142,
    'en-nl/vocab.spm': 411576,
    'engine.wasm': 1822309,
  };
  const BASE = 'translate/';
  const READY = 'sw-translate-ready';
  const here = window.swLang || 'en';

  const TEXT = {
    en: {
      names: { en: 'English', id: 'Indonesian', nl: 'Dutch' },
      auto: (l) => `Translated automatically from ${l}.`,
      own: (l) => `Your translation from ${l}.`,
      original: (l) => `This is the original, in ${l}.`,
      showOriginal: 'Show the original', showTranslation: 'Show the translation', fix: 'Correct it',
      working: (l) => `Translating from ${l}…`,
      first: (mb) => `The first time, your browser downloads the translator (${mb} MB).`,
      ask: (l) => `This prayer is in ${l}.`, go: 'Translate it', size: (mb) => `The translator is a ${mb} MB download, once.`,
      failed: (l) => `This prayer is in ${l}, and it couldn’t be translated just now.`, again: 'Try again',
      unsupported: (l) => `This prayer is in ${l}. This browser can’t translate from ${l} yet; a recent Chrome or Edge on a computer can.`,
      website: (l) => `This prayer is in ${l}. Open the website to have it translated.`,
      fixTitle: 'Correct the translation',
      editNote: (l) => `You’re editing the original, in ${l}. It will be translated again when you save.`,
      fixNote: (l) => `Your corrections are kept with the prayer. The original in ${l} stays as it is.`,
    },
    id: {
      names: { en: 'bahasa Inggris', id: 'bahasa Indonesia', nl: 'bahasa Belanda' },
      auto: (l) => `Diterjemahkan otomatis dari ${l}.`,
      own: (l) => `Terjemahanmu dari ${l}.`,
      original: (l) => `Ini teks aslinya, dalam ${l}.`,
      showOriginal: 'Lihat teks asli', showTranslation: 'Lihat terjemahan', fix: 'Perbaiki',
      working: (l) => `Sedang diterjemahkan dari ${l}…`,
      first: (mb) => `Untuk pertama kali, peramban mengunduh penerjemahnya (${mb} MB).`,
      ask: (l) => `Doa ini ditulis dalam ${l}.`, go: 'Terjemahkan', size: (mb) => `Penerjemahnya perlu diunduh satu kali (${mb} MB).`,
      failed: (l) => `Doa ini ditulis dalam ${l} dan belum berhasil diterjemahkan.`, again: 'Coba lagi',
      unsupported: (l) => `Doa ini ditulis dalam ${l}. Peramban ini belum bisa menerjemahkan dari ${l}; Chrome atau Edge versi terbaru di komputer bisa.`,
      website: (l) => `Doa ini ditulis dalam ${l}. Buka situs webnya untuk menerjemahkannya.`,
      fixTitle: 'Perbaiki terjemahan',
      editNote: (l) => `Kamu sedang menyunting teks asli dalam ${l}. Doa ini akan diterjemahkan lagi setelah disimpan.`,
      fixNote: (l) => `Perbaikanmu disimpan bersama doa ini. Teks asli dalam ${l} tidak berubah.`,
    },
    nl: {
      names: { en: 'het Engels', id: 'het Indonesisch', nl: 'het Nederlands' },
      auto: (l) => `Automatisch vertaald uit ${l}.`,
      own: (l) => `Jouw vertaling uit ${l}.`,
      original: (l) => `Dit is het origineel, in ${l}.`,
      showOriginal: 'Toon het origineel', showTranslation: 'Toon de vertaling', fix: 'Verbeteren',
      working: (l) => `Wordt vertaald uit ${l}…`,
      first: (mb) => `De eerste keer downloadt je browser de vertaler (${mb} MB).`,
      ask: (l) => `Dit gebed is in ${l} geschreven.`, go: 'Vertalen', size: (mb) => `De vertaler is een eenmalige download van ${mb} MB.`,
      failed: (l) => `Dit gebed is in ${l} geschreven en kon nu niet worden vertaald.`, again: 'Probeer het opnieuw',
      unsupported: (l) => `Dit gebed is in ${l} geschreven. Deze browser kan nog niet uit ${l} vertalen; een recente Chrome of Edge op een computer wel.`,
      website: (l) => `Dit gebed is in ${l} geschreven. Open de website om het te laten vertalen.`,
      fixTitle: 'De vertaling verbeteren',
      editNote: (l) => `Je bewerkt het origineel, in ${l}. Na het opslaan wordt het opnieuw vertaald.`,
      fixNote: (l) => `Je verbeteringen worden bij het gebed bewaard. Het origineel in ${l} blijft zoals het is.`,
    },
  };
  const T = TEXT[here] || TEXT.en;
  const KEYS = ['ourFather', 'hailMary', 'gloryBe'];
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  /* ---------- which language is a prayer in? ---------- */
  const set = (s) => new Set(s.split(' '));
  const COMMON = {
    en: set('the and of to in for me my your you we our us with is are be that this on from who whom his her their have has will may let give bless lord god father mother prayer pray holy grace help thank thanks jesus mary love peace night morning evening day before after all not when where thy thee family through'),
    id: set('dan yang di ke dari untuk dengan kami kita aku saya mu engkau kau kamu ini itu adalah akan pada dalam oleh agar supaya tidak ya tuhan allah bapa bunda doa berdoa kudus rahmat berkat berkati berkatilah terima kasih yesus maria roh damai malam pagi hari semua bagi atas ampuni ampunilah jangan kepada setiap ibu bapak ayah nenek keluarga amin santo santa sebelum sesudah'),
    nl: set('de het een en van voor met mij mijn uw u ons onze wij ik je jou jouw jullie is zijn dat dit op uit die zal laat geef zegen heer god vader moeder gebed bid bidden heilige genade help dank jezus maria liefde vrede nacht morgen avond dag alle niet als waar bij door naar om te aan ook gezin oma opa familie'),
  };
  function language(p) {
    const words = `${p.title} ${p.text || ''} ${KEYS.map((k) => (p.closing && p.closing[k]) || '').join(' ')}`.toLowerCase().match(/\p{L}+/gu) || [];
    if (!words.length) return null;
    const score = { en: 0, id: 0, nl: 0 };
    words.forEach((w) => {
      for (const l of Object.keys(score)) if (COMMON[l].has(w)) score[l]++;
      if (/^(ber|meng)\p{L}{4,}|\p{L}{3,}(kan|lah|nya|ku|mu)$/u.test(w)) score.id += 0.5;
    });
    const [[first, a], [, b]] = Object.entries(score).sort((x, y) => y[1] - x[1]);
    // Latin, Mandarin and so on: leave the prayer as it was written.
    if (words.length > 4 && a / words.length < 0.12) return null;
    if (a > b) return first;
    return a || words.length <= 4 ? p.lang || null : null;
  }

  /* ---------- the translation kept with a prayer ---------- */
  function fingerprint(p) {
    const s = JSON.stringify([p.title, p.text || '', ...KEYS.map((k) => (p.closing && p.closing[k]) || '')]);
    let h = 5381;
    for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
    return h.toString(36);
  }
  const foreign = (p) => {
    if (!p || !p.custom) return null;
    const l = language(p);
    return l && l !== here ? l : null;
  };
  const kept = (p) => {
    const t = p.tr && p.tr[here];
    return t && t.of === fingerprint(p) ? t : null;
  };

  const showing = new Set(); // prayers shown in their original language, for this visit
  const states = new Map();  // prayer id → 'waiting' | 'working' | 'ask' | 'failed' | 'unsupported' | 'website'

  // The prayer as it should be read now. Never edit what this returns: edit the original.
  function view(p) {
    if (!foreign(p)) return p;
    const t = kept(p);
    if (!t || showing.has(p.id)) return { ...p, shownIn: language(p) };
    return translated(p, t);
  }
  function translated(p, t) {
    const closing = p.closing && { ...p.closing };
    if (closing) KEYS.forEach((k) => { if (t.closing && typeof t.closing[k] === 'string') closing[k] = t.closing[k]; });
    return { ...p, title: t.title, text: t.text, closing };
  }

  function note(p) {
    const from = foreign(p);
    if (!from) return '';
    const act = (name, label) => `<button class="linklike" type="button" data-act="${name}" data-focus-key="${name}:${esc(p.id)}">${esc(label)}</button>`;
    const l = T.names[from];
    const t = kept(p);
    let html;
    if (t && showing.has(p.id)) html = `${esc(T.original(l))} ${act('tr-swap', T.showTranslation)}`;
    else if (t) html = `${esc((t.own ? T.own : T.auto)(l))} ${act('tr-swap', T.showOriginal)} ${act('tr-fix', T.fix)}`;
    else {
      const state = states.get(p.id);
      if (state === 'ask') html = `${esc(T.ask(l))} ${act('tr-go', T.go)}${sizeOf(from) ? ` ${esc(T.size(sizeOf(from)))}` : ''}`;
      else if (state === 'failed') html = `${esc(T.failed(l))} ${act('tr-go', T.again)}`;
      else if (state === 'unsupported' || state === 'website') html = esc(T[state](l));
      else html = `<span role="status">${esc(T.working(l))} ${sizeOf(from) ? esc(T.first(sizeOf(from))) : ''} <span data-tr-part></span></span>`;
    }
    return `<p class="tr-note">${html}</p>`;
  }

  /* ---------- routes ---------- */
  const has = (pair) => !!FILES[`${pair}/model.bin`];
  function route(from, to) {
    if (has(`${from}-${to}`)) return [`${from}-${to}`];
    const via = [`${from}-en`, `en-${to}`];
    return via.every(has) ? via : null;
  }
  const readyList = () => { try { return JSON.parse(localStorage.getItem(READY)) || []; } catch { return []; } };
  // Megabytes still to download for this route, or 0 once it's on the device.
  function sizeOf(from) {
    const path = route(from, here);
    if (!path) return 0;
    const ready = readyList();
    const todo = ['engine', ...path].filter((x) => !ready.includes(x));
    const bytes = Object.entries(FILES).reduce((n, [f, size]) => n + (todo.includes(f.split(/[/.]/)[0]) ? size : 0), 0);
    return Math.round(bytes / 1e6);
  }
  const saver = () => { const c = navigator.connection; return !!c && (c.saveData || c.type === 'cellular'); };

  /* ---------- 1. the translator in /translate ---------- */
  let worker = null;
  let idle = 0;
  function byWorker(path, texts, onPart) {
    clearTimeout(idle);
    return new Promise((resolve, reject) => {
      if (!worker) worker = new Worker(`${BASE}worker.js?v=5`);
      const job = Math.random();
      const end = (fn, value) => {
        idle = setTimeout(stop, 60000); // give the memory back
        fn(value);
      };
      worker.onmessage = ({ data }) => {
        if (data.job !== job) return;
        if (data.part) onPart(data.part);
        else if (data.texts) {
          try { localStorage.setItem(READY, JSON.stringify([...new Set([...readyList(), 'engine', ...path])])); } catch { /* storage blocked */ }
          end(resolve, data.texts);
        } else { stop(); end(reject, new Error(data.error)); }
      };
      worker.onerror = (e) => { stop(); end(reject, new Error(e.message || 'The translator stopped')); };
      worker.postMessage({ job, files: FILES, path, texts });
    });
  }
  function stop() { if (worker) worker.terminate(); worker = null; }

  /* ---------- 2. the one built into the browser ---------- */
  // A browser may offer the translator and then never answer, so don't wait for ever.
  const within = (ms, work) => Promise.race([work, new Promise((_, no) => { setTimeout(() => no(new Error('No answer from the browser')), ms); })]);
  async function byBrowser(from, texts, onPart) {
    const t = await within(120000, self.Translator.create({
      sourceLanguage: from, targetLanguage: here,
      monitor(m) { m.addEventListener('downloadprogress', (e) => onPart(e.loaded)); },
    }));
    const out = [];
    for (const text of texts) out.push(await within(30000, t.translate(text)));
    if (t.destroy) t.destroy();
    return out;
  }

  /* ---------- a whole prayer ---------- */
  // One entry per line, but a sentence that was only wrapped onto the next line stays whole.
  function lines(text) {
    const out = [];
    String(text || '').replace(/\r/g, '').split('\n').forEach((raw) => {
      const line = raw.trim();
      const last = out[out.length - 1];
      if (line && last && /[\p{L},]$/u.test(last) && /^\p{Ll}/u.test(line)) out[out.length - 1] = `${last} ${line}`;
      else out.push(line);
    });
    return out;
  }
  // Church wording the translator reliably gets wrong, put right before and after it works.
  const BEFORE = [
    [/\s&\s/g, ' and '], [/\bSt\. (?=\p{Lu})/gu, 'Saint '],
    [/\b(Our Lady|(our |the )?Blessed Mother)\b(?! of)/g, 'Mother Mary'],
    [/\bcome before you\b/gi, 'come to you'], [/\bkeep (him|her|them|me|us) company\b/gi, 'stay with $1'],
  ];
  const AFTER = {
    id: [
      [/\bberdoalah untuk (kita|kami)\b/g, 'doakanlah kami'], [/\bkasihanilah kita\b/gi, 'kasihanilah kami'],
      [/\bKristus,? Tuhan kita\b/g, 'Kristus, Tuhan kami'], [/\bguardian angel\b/gi, 'Malaikat pelindung'],
      [/\bSayang (Yesus|Tuhan|Allah|Bapa)\b/g, '$1 yang baik'], [/\bMaria (yang )?kudus\b/gi, 'Santa Maria'],
      [/\b(Ibu|Bunda) Mary\b|\bOur Lady\b/g, 'Bunda Maria'], [/\bkepada Anda\b/g, 'kepada-Mu'],
    ],
    nl: [[/\bMoeder Mary\b/g, 'Moeder Maria']],
  };
  const TITLES = {
    id: {
      'morning offering': 'Doa Persembahan Pagi', 'act of contrition': 'Doa Tobat', thanksgiving: 'Ucapan Syukur',
      'grace before meals': 'Doa Sebelum Makan', 'grace after meals': 'Doa Sesudah Makan',
    },
  };
  const plain = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  // The Our Father, the Hail Mary and the others have their own words in every language, so
  // use those, also when someone writes "you" for "Thee" or leaves out a word.
  const modern = (s) => plain(s).replace(/\b(thee|thou)\b/g, 'you').replace(/\bthy\b/g, 'your').replace(/\bart\b/g, 'are').split(' ');
  const halves = (s) => [s, ...s.split(/(?=Holy Mary|Santa Maria|Heilige Maria)/).slice(0, 2)];
  function known(from) {
    const list = [];
    try {
      const [a, b] = [ROSARY.prayers[from], ROSARY.prayers[here]];
      for (const k of Object.keys(a)) {
        if (typeof a[k] !== 'string' || typeof b[k] !== 'string') continue;
        const [x, y] = k === 'hailMary' ? [halves(a[k]), halves(b[k])] : [[a[k]], [b[k]]];
        x.forEach((one, i) => { if (one && y[i]) list.push([new Set(modern(one)), y[i].trim()]); });
      }
    } catch { /* the Rosary isn't on this page */ }
    const titles = (from === 'en' && TITLES[here]) || {};
    return (line) => {
      if (Object.hasOwn(titles, plain(line))) return titles[plain(line)];
      const words = new Set(modern(line));
      if (words.size < 8) return null;
      const alike = list.map(([w, out]) => { const n = [...words].filter((x) => w.has(x)).length; return [n / (words.size + w.size - n), out]; })
        .sort((x, y) => y[0] - x[0])[0];
      return alike && alike[0] > 0.72 ? alike[1] : null;
    };
  }
  const swap = (s, list) => (list || []).reduce((t, [a, b]) => t.replace(a, b), s);
  function tidy(source, result) {
    let s = swap(result.trim(), AFTER[here]);
    if (/^\p{Lu}/u.test(source)) s = s.charAt(0).toUpperCase() + s.slice(1);
    if (!/[.!?]\s+\p{Ll}/u.test(source)) s = s.replace(/([.!?]\s+)(\p{Ll})/gu, (_, stop, c) => stop + c.toUpperCase());
    return /[.!?…]$/.test(source) ? s : s.replace(/\.$/, '');
  }
  async function translatePrayer(p, from, onPart) {
    const body = lines(p.text);
    const extra = KEYS.map((k) => (p.closing && p.closing[k]) || '');
    const all = [p.title, ...extra, ...body];
    const own = known(from);
    const todo = all.filter((s) => s && !own(s)).map((s) => (from === 'en' ? swap(s, BEFORE) : s));
    const path = route(from, here);
    const done = !todo.length ? [] : path ? await byWorker(path, todo, onPart) : await byBrowser(from, todo, onPart);
    let i = 0;
    const [title, a, b, c, ...text] = all.map((s) => (s ? own(s) || tidy(s, done[i++]) : ''));
    return {
      of: fingerprint(p), title: title || p.title, text: text.join('\n'), own: false,
      closing: Object.fromEntries(KEYS.map((k, n) => [k, [a, b, c][n] || null])),
    };
  }

  /* ---------- keeping it up to date ---------- */
  let store = null;
  let render = () => {};
  let visible = false;
  let busy = false;
  let allowed = false; // the person asked for the download themselves

  async function plan(p, from) {
    if (route(from, here)) {
      if (location.protocol === 'file:') return 'website';
      return sizeOf(from) && saver() && !allowed ? 'ask' : 'go';
    }
    if (!('Translator' in self)) return 'unsupported';
    const can = await within(8000, self.Translator.availability({ sourceLanguage: from, targetLanguage: here })).catch(() => 'unavailable');
    if (can === 'available') return 'go';
    return can === 'unavailable' ? 'unsupported' : 'ask'; // the browser wants a tap before it downloads
  }

  function next() {
    if (!store || !visible || busy) return;
    const { account, sync } = store.state;
    if (account.status === 'starting' || sync === 'loading') return; // it may already be translated in their account
    const p = store.activePrayers().find((x) => foreign(x) && !kept(x) && !states.has(x.id));
    if (p) run(p);
  }

  async function run(p, tapped) {
    busy = true;
    const from = foreign(p);
    try {
      // After a tap, go straight on: the browser only allows a download right after one.
      const way = tapped ? 'go' : await plan(p, from);
      if (way !== 'go') { states.set(p.id, way); return; }
      states.set(p.id, 'working');
      render();
      const t = await translatePrayer(p, from, (part) => {
        const el = document.querySelector(`.pr-item[data-id="${CSS.escape(p.id)}"] [data-tr-part]`);
        if (el) el.textContent = `${Math.round(part * 100)}%`;
      });
      states.delete(p.id);
      const now = store.getPrayer(p.id);
      if (now && fingerprint(now) === t.of) store.saveTranslation(p.id, here, t);
    } catch (err) {
      console.warn('[Still Waters] A prayer couldn’t be translated.', err);
      states.set(p.id, 'failed');
    } finally {
      busy = false;
      render();
      next();
    }
  }

  function start(s, draw) {
    store = s;
    render = draw;
    // Nothing is downloaded until someone opens their prayers or their calendar.
    const seen = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { visible = true; seen.disconnect(); next(); }
    });
    ['panel-prayers', 'panel-calendar'].forEach((id) => { const el = document.getElementById(id); if (el) seen.observe(el); });
    store.subscribe(next);
    window.addEventListener('online', () => { states.forEach((v, id) => { if (v === 'failed') states.delete(id); }); next(); });
  }

  // The buttons in the note. Returns true if it was one of them.
  function press(name, id) {
    if (name === 'tr-swap') {
      if (!showing.delete(id)) showing.add(id);
      render();
    } else if (name === 'tr-go') {
      const p = store.getPrayer(id);
      allowed = true;
      states.delete(id);
      if (p && !busy) run(p, true); else render();
      // Others were waiting for the same yes.
      states.forEach((v, k) => { if (v === 'ask') states.delete(k); });
    } else return false;
    return true;
  }

  // The words shown when the form opens: editing the original, or correcting its translation.
  const fixTitle = T.fixTitle;
  function formNote(p, fixing) {
    const from = p && foreign(p);
    return !from ? '' : (fixing ? T.fixNote : T.editNote)(T.names[from]);
  }
  function correct(p, { title, text, closing }) {
    const t = kept(p);
    if (!t) return;
    const words = {};
    KEYS.forEach((k) => { words[k] = p.closing && p.closing.on && typeof closing[k] === 'string' ? closing[k] : null; });
    showing.delete(p.id);
    store.saveTranslation(p.id, here, { of: t.of, title, text, closing: words, own: true });
  }

  return { view, note, start, press, formNote, fixTitle, correct, language };
})();
