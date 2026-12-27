/* ============================================================
   STILL WATERS — today on the home page
   The date, today's verse and the opening of today's miracle, from the
   same yearly readings as the Daily Verse and 365 Miracles pages.
============================================================ */
(() => {
  const put = (id, text) => { const el = document.getElementById(id); if (el) el.textContent = text; };
  const now = new Date();
  const day = Math.min(365, Math.max(1, Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 864e5)));
  const locale = { id: 'id-ID', nl: 'nl-NL' }[window.swLang] || 'en-GB';
  const date = now.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' });
  put('home-date', date.charAt(0).toUpperCase() + date.slice(1));

  const verse = DEVOTIONAL.find((d) => d.day === day) || DEVOTIONAL[0];
  const [open, close] = window.swLang === 'nl' ? ['‘', '’'] : ['“', '”'];
  put('home-verse', open + verse.verse + close);
  put('home-verse-ref', verse.ref);

  const miracle = MIRACLES.find((m) => m.day === day) || MIRACLES[0];
  put('home-miracle', miracle.title);
  // The first sentences, up to about 320 letters, ending where a sentence ends.
  const sentences = miracle.happened.match(/[^.!?]+[.!?]+[”’"')]*(\s|$)/g) || [miracle.happened];
  let text = '';
  for (const s of sentences) { if (text && (text + s).length > 320) break; text += s; }
  put('home-miracle-text', text.trim());
})();
