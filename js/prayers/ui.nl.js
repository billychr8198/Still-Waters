/* ============================================================
   STILL WATERS — Prayers tab, Calendar tab and the account window
   ------------------------------------------------------------
   Draws the three from what store.js knows, and redraws whenever
   that changes (a tap here, or a change arriving from another device).
============================================================ */
import { CLOSING, COMMON_PRAYERS } from './prayers-data.js';
import * as store from './store.js?v=5';

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const plural = (n,one) => n+' '+(one==='day'?(n===1?'dag':'dagen'):(n===1?'gebed':'gebeden'));

const LIMITS = { title: 120, text: 8000 };
const { state } = store;

if ($('#panel-prayers') && $('#panel-calendar')) start();

function start() {
  /* Redraw without losing the reader's place: remember which element had focus and give it back. */
  function redraw(fn) {
    const key = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.focusKey : null;
    fn();
    if (key) {
      const again = document.querySelector(`[data-focus-key="${CSS.escape(key)}"]`);
      if (again) again.focus({ preventScroll: true });
    }
  }

  /* ==================== WHERE IT'S SAVED ==================== */
  function syncText(withEmail = true) {
    const a = state.account;
    const signIn = '<button class="linklike" type="button" data-open-account>Log in of maak een account aan</button>';
    if (a.status === 'local') return ['local', 'Opgeslagen in deze browser op dit apparaat.'];
    if (a.status === 'unavailable') return ['warn', 'Opgeslagen op dit apparaat. Inloggen lukt nu niet. Laad de pagina opnieuw om het nog eens te proberen.'];
    if (a.status === 'starting') return state.sync === 'loading' ? ['busy', 'Je account wordt geopend…'] : ['local', 'Opgeslagen op dit apparaat.'];
    if (a.status === 'signedOut') return ['local', `Alleen opgeslagen op dit apparaat. ${signIn} om je gebeden en kalender op al je apparaten te gebruiken.`];
    const who = withEmail && a.email ? ` · ${esc(a.email)}` : '';
    if (state.sync === 'synced') return ['ok', `Gesynchroniseerd met je account${who}`];
    if (state.sync === 'saving') return ['busy', 'Bezig met opslaan in je account…'];
    if (state.sync === 'offline') return ['warn', 'Je bent offline. Je wijzigingen worden op dit apparaat bewaard en gesynchroniseerd zodra je weer online bent.'];
    if (state.sync === 'error') return ['warn', 'Je bent ingelogd, maar je opgeslagen gebeden zijn niet bereikbaar. Je wijzigingen blijven voorlopig op dit apparaat staan.'];
    return ['busy', 'Verbinding maken met je account…'];
  }

  function renderSync() {
    const [tone, text] = syncText();
    let html = `<p class="sync-line" data-tone="${tone}"><span class="sync-dot" aria-hidden="true"></span><span>${text}</span></p>`;
    const g = state.guestWaiting;
    if (g) {
      const parts = [];
      if (g.days) parts.push(`${plural(g.days, 'day')} geregistreerd`);
      if (g.prayers) parts.push(`${plural(g.prayers, 'prayer')} van jezelf`);
      const what = parts.length ? parts.join(' en ') : 'wijzigingen in je gebedslijst';
      html += `<div class="sync-offer">
        <p>Op dit apparaat staan nog ${what} van vóór het inloggen.</p>
        <div class="sync-offer-actions">
          <button class="btn btn-gold pr-mini" type="button" data-guest="merge">Toevoegen aan mijn account</button>
          <button class="btn btn-ghost pr-mini" type="button" data-guest="keep">Apart houden</button>
        </div>
      </div>`;
    }
    $$('[data-sync-bar]').forEach((el) => { el.innerHTML = html; });

    const btn = $('#acct-btn');
    const a = state.account.status;
    btn.textContent = a === 'signedIn' ? 'Account' : 'Inloggen';
    btn.classList.toggle('is-in', a === 'signedIn');
    btn.title = a === 'local' || a === 'unavailable' ? btn.textContent : a === 'signedIn' ? state.account.email : 'Log in om je gebeden op al je apparaten te bewaren';
  }

  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-open-account]')) openAccount();
    const g = e.target.closest('[data-guest]');
    if (g) { if (g.dataset.guest === 'merge') store.mergeGuest(); else store.keepGuestSeparate(); }
  });

  /* ==================== PRAYERS TAB ==================== */
  const list = $('#pr-list');
  const openItems = new Set();
  let noticeTimer = 0;

  const words = (key) => {
    try { if (typeof ROSARY !== 'undefined' && ROSARY.prayers[swLang][key]) return ROSARY.prayers[swLang][key]; } catch { /* fall through */ }
    return COMMON_PRAYERS[key];
  };
  const paragraphs = (text) => String(text || '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
    .map((p) => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('');

  function bodyHtml(p, note = '') {
    if (p.kind === 'guide') {
      return `<p class="pr-summary">${esc(p.summary)}</p>
        <p><button class="linklike" type="button" data-nav="${p.nav}">${esc(p.linkText)}</button></p>`;
    }
    if (p.custom) {
      const closing = swClosing.of(p);
      const text = `${note}<div class="pr-text"${p.shownIn ? ` lang="${p.shownIn}"` : ''}>${paragraphs(p.text) || '<p class="pr-empty">Er staat geen tekst bij dit gebed. Bid het zoals je het kent.</p>'}</div>`;
      return closing ? `${text}
      <h4>${esc(swClosing.lead)}</h4>
      ${swClosing.html(p.id, closing, words, true)}
      <p class="pr-closing">${esc(ROSARY.prayers[swLang].sign)}</p>` : text;
    }
    return `<div class="pr-text">
        <p class="pr-address">${esc(p.address)}</p>
        ${p.body.map((t) => `<p>${esc(t)}</p>`).join('')}
      </div>
      <h4>${esc(p.concludeLead.replace(/:$/, ''))}</h4>
      ${swClosing.html(p.id, p.conclude, words)}
      <p class="pr-saints">${p.saints.map(esc).join('<br>')}</p>
      <p class="pr-closing">${esc(ROSARY.prayers[swLang].sign)}</p>`;
  }

  function itemHtml(p, i, today) {
    const shown = swTranslate.view(p); // in the site's language, if they wrote it in another
    const done = store.isLogged(today, p.id);
    return `<details class="miracle-item pr-item" data-id="${esc(p.id)}"${openItems.has(p.id) ? ' open' : ''}>
      <summary data-focus-key="sum:${esc(p.id)}">
        <span class="m-day">${i + 1}</span>
        <span class="m-title">${esc(shown.title)}</span>
        ${done ? '<span class="pr-done">✓ Vandaag gebeden</span>' : p.custom ? '<span class="m-era">Eigen gebed</span>' : ''}
      </summary>
      <div class="m-body">
        ${bodyHtml(shown, swTranslate.note(p))}
        <div class="pr-actions">
          <button class="btn ${done ? 'btn-ghost' : 'btn-gold'} pr-mini" type="button" data-act="today" data-focus-key="today:${esc(p.id)}" aria-pressed="${done}">${done ? '✓ Vandaag gebeden · ongedaan maken' : 'Vandaag gebeden'}</button>
          ${p.custom ? `<button class="btn btn-ghost pr-mini" type="button" data-act="edit" data-focus-key="edit:${esc(p.id)}">Bewerken</button>` : ''}
          <button class="pr-remove" type="button" data-act="remove">Van mijn lijst halen</button>
        </div>
      </div>
    </details>`;
  }

  function renderPrayers() {
    const today = store.todayKey();
    const active = store.activePrayers();
    const removed = store.removedPrayers();
    const prayedToday = active.filter((p) => store.isLogged(today, p.id)).length;

    list.innerHTML = active.length
      ? active.map((p, i) => itemHtml(p, i, today)).join('')
      : '<p class="pr-none">Je lijst is leeg. Voeg een eigen gebed toe of zet een van de verwijderde gebeden hieronder terug.</p>';

    $('#pr-count').textContent = `${plural(active.length, 'prayer')} op je lijst` + (prayedToday ? ` · ${prayedToday} vandaag gebeden` : '');

    const drawer = $('#pr-removed');
    drawer.hidden = !removed.length;
    if (!removed.length) drawer.open = false;
    $('#pr-removed-count').textContent = removed.length;
    $('#pr-removed-list').innerHTML = removed.map((p) => `
      <li data-id="${esc(p.id)}">
        <span class="pr-removed-title">${esc(swTranslate.view(p).title)}</span>
        <span class="pr-removed-actions">
          <button class="linklike" type="button" data-act="restore" data-focus-key="restore:${esc(p.id)}">Terugzetten</button>
          ${p.custom ? '<button class="linklike pr-danger" type="button" data-act="forever">Definitief verwijderen</button>' : ''}
        </span>
      </li>`).join('');
  }

  function notice(html) {
    const box = $('#pr-notice');
    clearTimeout(noticeTimer);
    box.innerHTML = html;
    box.hidden = !html;
    if (html) noticeTimer = setTimeout(() => { box.hidden = true; box.innerHTML = ''; }, 9000);
  }

  // <details> open/close doesn't bubble, so listen on the way down.
  list.addEventListener('toggle', (e) => {
    const d = e.target;
    if (d.matches('.pr-item')) { if (d.open) openItems.add(d.dataset.id); else openItems.delete(d.dataset.id); }
  }, true);

  $('#panel-prayers').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const holder = btn.closest('[data-id]');
    const id = holder && holder.dataset.id;
    const p = id && store.getPrayer(id);
    const act = btn.dataset.act;

    if (act === 'today' && id) {
      store.toggleLog(store.todayKey(), id);
    } else if (act === 'edit' && p) {
      openPrayerForm(p);
    } else if (act === 'tr-fix' && p) {
      openPrayerForm(p, true);
    } else if (swTranslate.press(act, id)) {
      // showing the original, or asking for the translation: translate.js has done it
    } else if (act === 'remove' && p) {
      openItems.delete(id);
      store.removePrayer(id);
      notice(`‘${esc(p.short || swTranslate.view(p).title)}’ is van je lijst gehaald. <button class="linklike" type="button" data-act="undo" data-undo="${esc(id)}">Ongedaan maken</button>`);
    } else if (act === 'undo') {
      store.restorePrayer(btn.dataset.undo);
      notice('');
    } else if (act === 'restore' && id) {
      store.restorePrayer(id);
    } else if (act === 'forever' && p) {
      if (window.confirm(`‘${swTranslate.view(p).title}’ definitief verwijderen?\n\nDe dagen waarop je dit gebed hebt aangevinkt, blijven op je kalender staan.`)) store.deletePrayerForever(id);
    }
  });

  /* ---------- add or edit a prayer of your own ---------- */
  const prayerModal = $('#prayer-modal');
  const prayerForm = $('#prayer-form');
  let editingId = null;
  let correcting = false; // the form holds a translation, not the original
  let returnFocus = null;

  function openPrayerForm(p, fixing = false) {
    const words = fixing ? swTranslate.view(p) : p;
    editingId = p ? p.id : null;
    correcting = fixing;
    returnFocus = document.activeElement;
    $('#prayer-modal-title').textContent = fixing ? swTranslate.fixTitle : p ? 'Je gebed bewerken' : 'Een eigen gebed toevoegen';
    $('#prayer-form-note').textContent = swTranslate.formNote(p, fixing);
    $('#prayer-form-note').hidden = !$('#prayer-form-note').textContent;
    prayerForm.elements.title.value = p ? words.title : '';
    prayerForm.elements.text.value = p ? words.text || '' : '';
    swClosing.fillForm(prayerForm, words);
    // Whether it ends with the three prayers belongs to the original; here only their words can change.
    $('.closing-set .switch', prayerForm).hidden = fixing;
    $('.closing-set', prayerForm).hidden = fixing && !swClosing.of(p);
    $('#prayer-form-error').hidden = true;
    prayerModal.hidden = false;
    prayerForm.elements.title.focus();
  }
  $('#pr-add').addEventListener('click', () => openPrayerForm(null));

  prayerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = prayerForm.elements.title.value.trim().slice(0, LIMITS.title);
    const text = prayerForm.elements.text.value.trim().slice(0, LIMITS.text);
    if (!title) {
      const err = $('#prayer-form-error');
      err.textContent = 'Geef je gebed een naam zodat je het terugvindt in je lijst.';
      err.hidden = false;
      prayerForm.elements.title.focus();
      return;
    }
    const closing = swClosing.readForm(prayerForm);
    if (correcting) {
      swTranslate.correct(store.getPrayer(editingId), { title, text, closing });
    } else if (editingId) {
      store.updatePrayer(editingId, { title, text, closing });
    } else {
      const id = store.addPrayer({ title, text, closing });
      openItems.add(id);
      renderPrayers();
      const added = list.querySelector(`[data-id="${CSS.escape(id)}"]`);
      if (added) added.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
    prayerModal.hidden = true;
    if (returnFocus && document.contains(returnFocus)) returnFocus.focus();
  });

  /* ==================== CALENDAR TAB ==================== */
  const grid = $('#cal-grid');
  const now = new Date();
  let viewYear = now.getFullYear();
  let viewMonth = now.getMonth();
  let selected = store.todayKey();

  const monthName = (y, m) => new Date(y, m, 1).toLocaleDateString('nl-NL', { month: 'long' });
  const parseKey = (key) => { const [y, m, d] = key.split('-').map(Number); return new Date(y, m - 1, d); };

  $('#cal-weekdays').innerHTML = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'].map((d) => `<span>${d}</span>`).join('');

  function renderCalendar() {
    const today = store.todayKey();
    const first = new Date(viewYear, viewMonth, 1);
    const days = new Date(viewYear, viewMonth + 1, 0).getDate();
    $('#cal-title').textContent = `${monthName(viewYear, viewMonth)} ${viewYear}`;

    // Only one day is in the Tab order; the arrow keys move between days.
    const inView = parseKey(selected).getFullYear() === viewYear && parseKey(selected).getMonth() === viewMonth;
    const todayInView = parseKey(today).getFullYear() === viewYear && parseKey(today).getMonth() === viewMonth;
    const tabStop = inView ? selected : todayInView ? today : store.dateKey(first);

    let html = '<span class="cal-blank"></span>'.repeat(first.getDay());
    for (let d = 1; d <= days; d++) {
      const date = store.dateKey(new Date(viewYear, viewMonth, d));
      const n = store.dayLog(date).length;
      const cls = ['cal-day'];
      if (date === today) cls.push('is-today');
      if (date === selected) cls.push('is-selected');
      if (n) cls.push('has-log');
      if (date > today) cls.push('is-future');
      const label = parseKey(date).toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' })
        + (date === today ? ', vandaag' : '') + (n ? `, ${plural(n, 'prayer')} gebeden` : '');
      const dots = n ? '<i></i>'.repeat(Math.min(n, 3)) + (n > 3 ? `<b>+${n - 3}</b>` : '') : '';
      html += `<button class="${cls.join(' ')}" type="button" data-date="${date}" data-focus-key="cell:${date}"
        tabindex="${date === tabStop ? 0 : -1}" aria-pressed="${date === selected}" aria-label="${esc(label)}">
        <span class="cal-num">${d}</span><span class="cal-dots" aria-hidden="true">${dots}</span></button>`;
    }
    grid.innerHTML = html;

    const s = store.stats(viewYear, viewMonth);
    $('#cal-stats').innerHTML = `
      <div class="cal-stat"><span class="cal-stat-n">${s.monthDays}</span><span class="cal-stat-l">${s.monthDays === 1 ? 'gebedsdag' : 'gebedsdagen'} in ${monthName(viewYear, viewMonth)}</span></div>
      <div class="cal-stat"><span class="cal-stat-n">${s.streak}</span><span class="cal-stat-l">${s.streak === 1 ? 'dag' : 'dagen'} op rij</span></div>
      <div class="cal-stat"><span class="cal-stat-n">${s.total}</span><span class="cal-stat-l">${s.total === 1 ? 'gebed' : 'gebeden'} in totaal</span></div>`;

    renderDay(today);
  }

  function renderDay(today) {
    const date = parseKey(selected);
    const future = selected > today;
    const logged = store.dayLog(selected);
    const active = store.activePrayers();
    const activeIds = new Set(active.map((p) => p.id));
    // Prayers logged on this day that have since been removed from the list still show, so the record stays true.
    const gone = logged.filter((id) => !activeIds.has(id));
    const when = selected === today ? ', vandaag' : '';

    const row = (id, name, extra = '') => {
      const on = logged.includes(id);
      return `<li><button class="day-row${on ? ' is-on' : ''}" type="button" data-id="${esc(id)}" data-focus-key="day:${esc(id)}" aria-pressed="${on}">
        <span class="day-tick" aria-hidden="true">${on ? '✓' : ''}</span><span class="day-name">${esc(name)}${extra}</span></button></li>`;
    };

    let body;
    if (future) {
      body = '<p class="day-note">Deze dag ligt nog in de toekomst.</p>';
    } else if (!active.length && !gone.length) {
      body = '<p class="day-note">Je gebedslijst is leeg.</p>';
    } else {
      body = `<ul class="day-list">
        ${active.map((p) => row(p.id, p.short || swTranslate.view(p).title)).join('')}
        ${gone.map((id) => row(id, store.prayerName(id), ' <em>(van je lijst gehaald)</em>')).join('')}
      </ul>`;
    }

    $('#day-card').innerHTML = `
      <p class="eyebrow">${date.toLocaleDateString('nl-NL', { weekday: 'long' })}${when}</p>
      <h3>${date.toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' })}</h3>
      <p class="day-sum">${future ? '' : logged.length ? `${plural(logged.length, 'prayer')} gebeden` : 'Nog niets aangevinkt. Tik een gebed aan nadat je het hebt gebeden.'}</p>
      ${body}
      <p class="day-foot"><button class="linklike" type="button" data-nav="prayers">Naar de gebeden</button></p>`;
  }

  function select(dateKey, focus) {
    const d = parseKey(dateKey);
    selected = dateKey;
    viewYear = d.getFullYear();
    viewMonth = d.getMonth();
    renderCalendar();
    if (focus) { const cell = grid.querySelector(`[data-date="${dateKey}"]`); if (cell) cell.focus(); }
  }

  function shiftMonth(by) {
    const d = new Date(viewYear, viewMonth + by, 1);
    viewYear = d.getFullYear();
    viewMonth = d.getMonth();
    redraw(renderCalendar);
  }

  grid.addEventListener('click', (e) => {
    const cell = e.target.closest('.cal-day');
    if (cell) select(cell.dataset.date, true);
  });
  grid.addEventListener('keydown', (e) => {
    const cell = e.target.closest('.cal-day');
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!cell || !step) return;
    e.preventDefault();
    const d = parseKey(cell.dataset.date);
    d.setDate(d.getDate() + step);
    select(store.dateKey(d), true);
  });
  $('#cal-prev').addEventListener('click', () => shiftMonth(-1));
  $('#cal-next').addEventListener('click', () => shiftMonth(1));
  $('#cal-today').addEventListener('click', () => select(store.todayKey(), false));

  $('#day-card').addEventListener('click', (e) => {
    const row = e.target.closest('.day-row');
    if (row) store.toggleLog(selected, row.dataset.id);
  });

  /* ==================== ACCOUNT WINDOW ==================== */
  const acctModal = $('#account-modal');
  const acctBody = $('#account-body');
  let mode = 'signin';
  let drawn = '';

  const AUTH_ERRORS = {
    'auth/invalid-email': 'Dit e-mailadres lijkt niet te kloppen.',
    'auth/missing-email': 'Vul je e-mailadres in.',
    'auth/missing-password': 'Vul je wachtwoord in.',
    'auth/invalid-credential': 'Het e-mailadres en het wachtwoord komen niet overeen. Controleer ze of stel een nieuw wachtwoord in.',
    'auth/wrong-password': 'Het e-mailadres en het wachtwoord komen niet overeen. Controleer ze of stel een nieuw wachtwoord in.',
    'auth/user-not-found': 'Het e-mailadres en het wachtwoord komen niet overeen. Controleer ze of stel een nieuw wachtwoord in.',
    'auth/email-already-in-use': 'Er bestaat al een account met dit e-mailadres. Probeer in te loggen.',
    'auth/weak-password': 'Kies een wachtwoord van minstens 6 tekens.',
    'auth/password-does-not-meet-requirements': 'Dit wachtwoord voldoet niet aan de eisen. Probeer een langer wachtwoord met letters en cijfers.',
    'auth/too-many-requests': 'Te veel pogingen. Wacht een paar minuten en probeer het opnieuw.',
    'auth/network-request-failed': 'Geen verbinding. Controleer je internetverbinding en probeer het opnieuw.',
    'auth/popup-blocked': 'Je browser blokkeert het Google-venster. Sta pop-ups toe voor deze site en probeer het opnieuw.',
    'auth/account-exists-with-different-credential': 'Er bestaat al een account met dit e-mailadres. Log in met je e-mailadres en wachtwoord.',
    'auth/operation-not-allowed': 'Deze manier van inloggen is nog niet ingeschakeld voor deze site.',
    'auth/unauthorized-domain': 'Dit webadres is nog niet goedgekeurd voor inloggen.',
    'auth/user-disabled': 'Dit account is uitgeschakeld.',
    'auth/requires-recent-login': 'Log voor je veiligheid uit en weer in. Probeer het dan opnieuw.',
    'sw/unavailable': 'Inloggen lukt nu niet. Controleer je verbinding en laad de pagina opnieuw.',
  };
  const SILENT = ['auth/popup-closed-by-user', 'auth/cancelled-popup-request', 'auth/user-cancelled'];

  function explain(err) {
    const code = (err && err.code) || '';
    if (SILENT.includes(code)) return '';
    if (code === 'auth/operation-not-allowed' || code === 'auth/unauthorized-domain') {
      console.warn('[Still Waters] Sign-in is not fully set up in the Firebase console (see FIREBASE-SETUP.md, steps 2 and 3).', err);
    } else if (!AUTH_ERRORS[code]) {
      console.warn('[Still Waters] Account error', err);
    }
    return AUTH_ERRORS[code] || 'Er ging iets mis. Probeer het straks opnieuw.';
  }

  function showError(sel, text) {
    const el = $(sel, acctBody);
    if (!el) return;
    el.textContent = text;
    el.hidden = !text;
  }

  function renderAccount(force) {
    const a = state.account;
    // Keep the account entry point available even without a connection.
    if (a.status === 'local' || a.status === 'unavailable') {
      if (!force && drawn === a.status) return;
      drawn = a.status;
      const offline = a.status === 'unavailable';
      const message = offline ? AUTH_ERRORS['sw/unavailable']
        : location.protocol === 'file:' ? 'In dit lokale voorbeeld kun je niet inloggen. Open de online versie van de website om in te loggen.' : 'Inloggen is op deze website nog niet ingesteld.';
      acctBody.innerHTML = `
        <h3 id="acct-title">Inloggen</h3>
        <p class="acct-lead">${esc(message)}</p>
        <p class="acct-lead">Je kunt je gebeden en kalender nog steeds in deze browser bewaren.</p>
        <div class="acct-row">
          ${offline ? '<button class="btn btn-gold" type="button" data-reload>Pagina opnieuw laden</button>' : ''}
          <button class="btn btn-ghost" type="button" data-close>Doorgaan zonder in te loggen</button>
        </div>`;
      if (offline) $('[data-reload]', acctBody).onclick = () => location.reload();
      return;
    }
    const view = a.status === 'signedIn' ? 'in' : `out:${mode}`;
    if (a.status === 'signedIn') {
      const line = $('#acct-sync', acctBody);
      if (line && drawn === view) { line.innerHTML = syncText(false)[1]; return; }
    }
    if (drawn === view && !force) return;
    drawn = view;

    if (a.status === 'signedIn') {
      acctBody.innerHTML = `
        <p class="eyebrow">Je account</p>
        <h3 id="acct-title">Je bent ingelogd</h3>
        <p class="acct-email">${esc(a.email)}</p>
        <p class="acct-lead" id="acct-sync">${syncText(false)[1]}</p>
        <p class="acct-lead">Je gebedslijst en kalender zijn beschikbaar op elk apparaat waarop je inlogt. Alleen jij kunt ze zien.</p>
        <div class="acct-row">
          <button class="btn btn-ghost" type="button" data-acct="signout">Uitloggen</button>
        </div>
        <details class="acct-danger">
          <summary>Mijn account verwijderen</summary>
          <p>Hiermee verwijder je je account, je eigen gebeden en je hele kalender definitief van alle apparaten. Dit kun je niet ongedaan maken.</p>
          ${a.password
            ? '<label class="field"><span>Je wachtwoord ter bevestiging</span><input type="password" id="acct-del-pw" autocomplete="current-password"></label>'
            : '<p>Je moet dit eerst via Google bevestigen.</p>'}
          <p class="form-error" id="acct-del-error" role="alert" hidden></p>
          <button class="btn acct-delete" type="button" data-acct="delete">Alles verwijderen</button>
        </details>`;
      return;
    }

    const up = mode === 'signup';
    acctBody.innerHTML = `
      <p class="eyebrow">Je account</p>
      <h3 id="acct-title">Je gebeden op elk apparaat</h3>
      <p class="acct-lead">Met een account heb je je gebedslijst en kalender bij de hand op je telefoon, tablet en computer. Alleen jij kunt ze zien.</p>
      <div class="chips acct-modes">
        <button class="chip${up ? '' : ' is-active'}" type="button" data-mode="signin" aria-pressed="${!up}">Inloggen</button>
        <button class="chip${up ? ' is-active' : ''}" type="button" data-mode="signup" aria-pressed="${up}">Account aanmaken</button>
      </div>
      <form id="acct-form" novalidate>
        <label class="field"><span>E-mailadres</span>
          <input type="email" name="email" autocomplete="email" inputmode="email" required></label>
        <label class="field"><span>Wachtwoord${up ? ' <em>minstens 6 tekens</em>' : ''}</span>
          <input type="password" name="password" autocomplete="${up ? 'new-password' : 'current-password'}" required minlength="6"></label>
        <p class="form-error" id="acct-error" role="alert" hidden></p>
        <p class="form-ok" id="acct-ok" role="status" hidden></p>
        <button class="btn btn-gold acct-submit" type="submit">${up ? 'Account aanmaken' : 'Inloggen'}</button>
        ${up ? '' : '<button class="linklike acct-forgot" type="button" data-acct="forgot">Wachtwoord vergeten?</button>'}
      </form>
      <div class="acct-or"><span>of</span></div>
      <button class="btn btn-ghost acct-google" type="button" data-acct="google">
        <svg viewBox="0 0 18 18" aria-hidden="true"><path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62z"/><path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.33-1.58-5.04-3.7H.96v2.33A9 9 0 0 0 9 18z"/><path fill="#FBBC05" d="M3.96 10.72a5.4 5.4 0 0 1 0-3.44V4.95H.96a9 9 0 0 0 0 8.1l3-2.33z"/><path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0A9 9 0 0 0 .96 4.95l3 2.33C4.67 5.16 6.66 3.58 9 3.58z"/></svg>
        Doorgaan met Google
      </button>`;
  }

  function openAccount() {
    returnFocus = document.activeElement;
    renderAccount(true);
    acctModal.hidden = false;
    const first = $('input, button', acctBody);
    if (first) first.focus();
  }
  $('#acct-btn').addEventListener('click', openAccount);

  async function busy(btn, label, work) {
    const old = btn.innerHTML;
    btn.disabled = true;
    btn.textContent = label;
    try { return await work(); } finally {
      if (document.contains(btn)) { btn.disabled = false; btn.innerHTML = old; }
    }
  }

  acctBody.addEventListener('submit', async (e) => {
    if (e.target.id !== 'acct-form') return;
    e.preventDefault();
    const form = e.target;
    const email = form.elements.email.value.trim();
    const password = form.elements.password.value;
    showError('#acct-error', '');
    $('#acct-ok', acctBody).hidden = true;
    if (!email) { showError('#acct-error', AUTH_ERRORS['auth/missing-email']); form.elements.email.focus(); return; }
    if (!password) { showError('#acct-error', AUTH_ERRORS['auth/missing-password']); form.elements.password.focus(); return; }
    if (mode === 'signup' && password.length < 6) { showError('#acct-error', AUTH_ERRORS['auth/weak-password']); form.elements.password.focus(); return; }
    const btn = $('.acct-submit', form);
    try {
      await busy(btn, mode === 'signup' ? 'Account aanmaken…' : 'Inloggen…',
        () => (mode === 'signup' ? store.signUp(email, password) : store.signIn(email, password)));
      acctModal.hidden = true;
    } catch (err) {
      showError('#acct-error', explain(err));
    }
  });

  acctBody.addEventListener('click', async (e) => {
    const m = e.target.closest('[data-mode]');
    if (m) {
      // Keep what was typed when switching between Sign in and Account aanmaken.
      const form = $('#acct-form', acctBody);
      const kept = form ? [form.elements.email.value, form.elements.password.value] : ['', ''];
      mode = m.dataset.mode;
      renderAccount(true);
      const f = $('#acct-form', acctBody);
      f.elements.email.value = kept[0];
      f.elements.password.value = kept[1];
      $(`[data-mode="${mode}"]`, acctBody).focus();
      return;
    }
    const btn = e.target.closest('[data-acct]');
    if (!btn) return;
    const act = btn.dataset.acct;

    if (act === 'google') {
      showError('#acct-error', '');
      try { await store.signInWithGoogle(); acctModal.hidden = true; } catch (err) { showError('#acct-error', explain(err)); }
    } else if (act === 'forgot') {
      const form = $('#acct-form', acctBody);
      const email = form.elements.email.value.trim();
      showError('#acct-error', '');
      if (!email) { showError('#acct-error', 'Vul hierboven eerst je e-mailadres in en kies opnieuw ‘Wachtwoord vergeten?’.'); form.elements.email.focus(); return; }
      try {
        await store.resetPassword(email);
        const ok = $('#acct-ok', acctBody);
        ok.textContent = `Als er een account voor ${email} bestaat, ontvang je een e-mail met een link om een nieuw wachtwoord te kiezen.`;
        ok.hidden = false;
      } catch (err) { showError('#acct-error', explain(err)); }
    } else if (act === 'signout') {
      if (store.hasUnsynced() && !window.confirm('Sommige wijzigingen zijn nog niet opgeslagen in je account. Als je nu uitlogt, gaan ze verloren.\n\nToch uitloggen?')) return;
      try { await busy(btn, 'Uitloggen…', () => store.signOut()); acctModal.hidden = true; } catch (err) { console.warn(err); }
    } else if (act === 'delete') {
      const pw = $('#acct-del-pw', acctBody);
      showError('#acct-del-error', '');
      if (pw && !pw.value) { showError('#acct-del-error', AUTH_ERRORS['auth/missing-password']); pw.focus(); return; }
      if (!window.confirm('Je account, je eigen gebeden en je volledige kalender definitief verwijderen?')) return;
      try {
        await busy(btn, 'Verwijderen…', () => store.deleteAccount(pw ? pw.value : ''));
        acctModal.hidden = true;
      } catch (err) {
        const text = explain(err);
        if (text) showError('#acct-del-error', text.replace('Het e-mailadres en het wachtwoord komen niet overeen. Controleer ze of stel een nieuw wachtwoord in.', 'Het wachtwoord klopt niet.'));
      }
    }
  });

  /* ==================== KEEPING IT ALL CURRENT ==================== */
  function renderAll() {
    redraw(() => {
      renderSync();
      renderPrayers();
      renderCalendar();
      if (!acctModal.hidden) renderAccount(false);
    });
  }
  store.subscribe(renderAll);
  renderAll();
  swTranslate.start(store, renderAll);

  // A new day may have begun since the page was opened.
  let lastDay = store.todayKey();
  const freshen = () => {
    const t = store.todayKey();
    if (t === lastDay) return;
    if (selected === lastDay) { selected = t; const d = new Date(); viewYear = d.getFullYear(); viewMonth = d.getMonth(); }
    lastDay = t;
    renderAll();
  };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) freshen(); });
  document.addEventListener('click', (e) => { if (e.target.closest('[data-nav]')) freshen(); });
}
