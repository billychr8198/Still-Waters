/* ============================================================
   STILL WATERS — the three prayers that close a prayer
   ------------------------------------------------------------
   One Our Father, three Hail Marys and one Glory Be, each with its
   own intention. The twelve built-in prayers already end this way;
   a prayer someone adds themselves now gets them automatically.

   What is saved with such a prayer:
     closing: { on: true, ourFather, hailMary, gloryBe }
   Each of the three is null (use the standard intention, in whatever
   language the site is in), or the words the person wrote instead.

   Loaded as an ordinary script so it works on the website and when
   index.html is opened straight from a folder.
============================================================ */
window.swClosing = (() => {
  const TEXT = {
    en: {
      names: { ourFather: 'Our Father', hailMary: 'Hail Marys', gloryBe: 'Glory Be' },
      one: { ourFather: 'Our Father', hailMary: 'Hail Mary', gloryBe: 'Glory Be' },
      intentions: {
        ourFather: 'for trust in God’s will in this intention',
        hailMary: 'asking Our Lady to pray with me for this intention',
        gloryBe: 'in thanksgiving, giving all glory to God',
      },
      lead: 'Close by praying',
      words: 'The words of these three prayers',
      bead: 'prayed',
      none: 'No intention',
    },
    id: {
      names: { ourFather: 'Bapa Kami', hailMary: 'Salam Maria', gloryBe: 'Kemuliaan' },
      one: { ourFather: 'Bapa Kami', hailMary: 'Salam Maria', gloryBe: 'Kemuliaan' },
      intentions: {
        ourFather: 'untuk memohon kepercayaan pada kehendak Allah dalam ujud ini',
        hailMary: 'untuk memohon agar Bunda Maria turut mendoakan ujud ini',
        gloryBe: 'sebagai ucapan syukur dan untuk memuliakan Allah',
      },
      lead: 'Tutuplah dengan mendaraskan',
      words: 'Teks ketiga doa ini',
      bead: 'sudah didaraskan',
      none: 'Tanpa ujud',
    },
    nl: {
      names: { ourFather: 'Onzevader', hailMary: 'Weesgegroet', gloryBe: 'Eer aan de Vader' },
      one: { ourFather: 'Onzevader', hailMary: 'Weesgegroet', gloryBe: 'Eer aan de Vader' },
      intentions: {
        ourFather: 'om vertrouwen in Gods wil bij deze intentie',
        hailMary: 'om Maria te vragen met mij te bidden voor deze intentie',
        gloryBe: 'uit dankbaarheid en tot eer van God',
      },
      lead: 'Sluit af met deze gebeden',
      words: 'De tekst van deze drie gebeden',
      bead: 'gebeden',
      none: 'Geen intentie',
    },
  };
  const T = TEXT[window.swLang] || TEXT.en;
  const ORDER = [['ourFather', 1], ['hailMary', 3], ['gloryBe', 1]];
  const MAX = 200;
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  // The three closing prayers of a prayer someone added, or null if it has none.
  function of(p) {
    const c = p && p.closing;
    if (!c || !c.on) return null;
    return ORDER.map(([key, count]) => ({
      key, count, name: T.names[key],
      intention: typeof c[key] === 'string' ? c[key] : T.intentions[key],
    }));
  }

  /* ---------- in an open prayer: beads to tap, intentions, and the words ---------- */
  const prayed = new Map(); // prayer id → beads tapped, for this visit
  const wordsOpen = new Map();

  function html(id, items, words, openAtFirst) {
    const done = prayed.get(id) || 0;
    let n = 0;
    const rows = items.map((c) => {
      const beads = Array.from({ length: c.count }, () => {
        n++;
        return `<button type="button" class="bead${n <= done ? ' done' : ''}" data-close-bead="${n}" data-close-for="${esc(id)}"
          aria-pressed="${n <= done}" aria-label="${esc(T.one[c.key])}, ${esc(T.bead)}"></button>`;
      }).join('');
      return `<li><span class="pr-beads">${beads}</span>
        <span class="pr-round"><strong>${c.count} ${esc(c.name)}</strong>${c.intention ? ` <span>${esc(c.intention)}</span>` : ''}</span></li>`;
    }).join('');
    const open = wordsOpen.has(id) ? wordsOpen.get(id) : !!openAtFirst;
    return `<ul class="pr-conclude">${rows}</ul>
      <details class="pr-words" data-words="${esc(id)}"${open ? ' open' : ''}>
        <summary>${esc(T.words)}</summary>
        ${items.map((c) => `<p><strong>${esc(T.one[c.key])}</strong>${esc(words(c.key))}</p>`).join('')}
      </details>`;
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-close-bead]');
    if (!b) return;
    const id = b.dataset.closeFor;
    const n = +b.dataset.closeBead;
    const now = prayed.get(id) === n ? n - 1 : n; // tapping the last lit bead puts it out again
    prayed.set(id, now);
    b.closest('.pr-conclude').querySelectorAll('.bead').forEach((x) => {
      const on = +x.dataset.closeBead <= now;
      x.classList.toggle('done', on);
      x.setAttribute('aria-pressed', on);
    });
  });
  document.addEventListener('toggle', (e) => {
    if (e.target.matches && e.target.matches('.pr-words')) wordsOpen.set(e.target.dataset.words, e.target.open);
  }, true);

  /* ---------- in the "add a prayer" window ---------- */
  function fillForm(form, p) {
    const c = p ? p.closing || { on: false } : { on: true };
    form.elements.closing.checked = !!c.on;
    document.getElementById('closing-rows').innerHTML = ORDER.map(([key, count]) => `
      <label class="closing-row">
        <span class="pr-beads" aria-hidden="true">${'<i class="bead done"></i>'.repeat(count)}</span>
        <span class="closing-name">${count} ${esc(T.names[key])}</span>
        <textarea name="closing-${key}" rows="1" maxlength="${MAX}" placeholder="${esc(T.none)}">${esc(typeof c[key] === 'string' ? c[key] : T.intentions[key])}</textarea>
      </label>`).join('');
    showRows(form);
  }
  function readForm(form) {
    const out = { on: form.elements.closing.checked };
    for (const [key] of ORDER) {
      const v = form.elements['closing-' + key].value.replace(/\s+/g, ' ').trim().slice(0, MAX);
      out[key] = v === T.intentions[key] ? null : v;
    }
    return out;
  }
  function showRows(form) {
    document.getElementById('closing-rows').hidden = !form.elements.closing.checked;
  }
  document.addEventListener('change', (e) => { if (e.target.name === 'closing' && e.target.form) showRows(e.target.form); });

  return { of, html, fillForm, readForm, lead: T.lead };
})();
