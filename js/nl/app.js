if (window.swLang === 'nl') {
/* ============================================================
   STILL WATERS — app.js
   Tabs · Daily Verse · 365 Miracles · 18 Holy Sites (+quiz) · Rosary · Drie weesgegroeten · Talks
============================================================ */
(function () {
  "use strict";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g,"&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  /* ==================== MIRACLES ==================== */
  const dayOfYear = Math.min(365, Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 864e5));
  const today = MIRACLES.find((m) => m.day === dayOfYear) || MIRACLES[0];

  $("#today-card").innerHTML = `
    <p class="eyebrow">Wonder van vandaag · Dag ${today.day} van 365</p>
    <h3>${esc(today.title)}</h3>
    <p class="today-era">${esc(today.era)}</p>
    <h4>Wat er gebeurde</h4>
    <p>${esc(today.happened)}</p>
    <h4>Hoe Christus ons hart raakt</h4>
    <p><em>${esc(today.reflection)}</em></p>`;

  // Era chips (grouped by leading era keyword)
  const eraGroups = ["Alle tijdperken", "Bijbelse tijd", "Vroege Kerk", "Middeleeuwen", "Moderne tijd"];
  const eraOf = (era) => {
    const e = era.toLowerCase();
    if (e.includes("bijbelse tijd")) return "Bijbelse tijd";
    if (e.includes("vroege kerk") || e.includes("patristic")) return "Vroege Kerk";
    if (e.includes("middle") || e.includes("middeleeuwen")) return "Middeleeuwen";
    return "Moderne tijd";
  };
  let activeEra = "Alle tijdperken", query = "", shown = 30;
  const chipsBox = $("#era-chips");
  eraGroups.forEach((g, i) => {
    const b = document.createElement("button");
    b.className = "chip" + (i === 0 ? " is-active" : "");
    b.textContent = g;
    b.onclick = () => { activeEra = g; shown = 30; $$(".chip", chipsBox).forEach((c) => c.classList.toggle("is-active", c === b)); renderMiracles(); };
    chipsBox.appendChild(b);
  });

  const filtered = () => MIRACLES.filter((m) => {
    if (activeEra !== "Alle tijdperken" && eraOf(m.era) !== activeEra) return false;
    if (!query) return true;
    const q = query.toLowerCase();
    return m.title.toLowerCase().includes(q) || m.happened.toLowerCase().includes(q) ||
           m.reflection.toLowerCase().includes(q) || m.era.toLowerCase().includes(q) ||
           String(m.day) === q.replace(/^(?:day|dag|hari(?:\s+ke-?)?)\s*/, "");
  });

  function renderMiracles() {
    const list = filtered();
    $("#miracle-count").textContent = list.length === 365
      ? "Alle 365 dagen staan hier. Kies een dag om het hele verhaal te lezen."
      : `${list.length} ${list.length === 1 ? "wonder" : "wonderen"} gevonden.`;
    $("#miracle-list").innerHTML = list.slice(0, shown).map((m) => `
      <details class="miracle-item">
        <summary>
          <span class="m-day">Dag ${m.day}</span>
          <span class="m-title">${esc(m.title)}</span>
          <span class="m-era">${esc(eraOf(m.era))}</span>
        </summary>
        <div class="m-body">
          <h4>Tijdperk</h4><p>${esc(m.era)}</p>
          <h4>Wat er gebeurde</h4><p>${esc(m.happened)}</p>
          <h4>Hoe Christus ons hart raakt</h4>
          <p class="m-reflect">${esc(m.reflection)}</p>
        </div>
      </details>`).join("");
    $("#miracle-more").style.display = shown < list.length ? "" : "none";
    $("#miracle-more").textContent = `Meer dagen tonen (${Math.min(shown, list.length)} van ${list.length})`;
  }
  $("#miracle-search").addEventListener("input", (e) => { query = e.target.value.trim(); shown = 30; renderMiracles(); });
  $("#miracle-more").addEventListener("click", () => { shown += 40; renderMiracles(); });
  renderMiracles();

  /* ==================== HOLY SITES ==================== */
  // The photographs are shown from images/small/ (about a tenth of the download).
  // A new photo without a small copy still works: the page falls back to the original.
  const small = (path) => path.replace(/^images\/(.+)\.\w+$/, "images/small/$1.webp");
  document.addEventListener("error", (e) => {
    const img = e.target;
    if (img.tagName !== "IMG" || !/images\/small\//.test(img.src) || img.dataset.full) return;
    const site = SITES_DATA.sites.find((x) => img.src.endsWith(small(x.image)));
    if (site) { img.dataset.full = "1"; img.src = site.image; }
  }, true);
  const SITES = SITES_DATA.sites;
  $("#sites-intro").innerHTML =
    esc(SITES_DATA.holylandIntro).slice(0, 0) + // keep structure simple
    `Wil je zelf door de verhalen van het Nieuwe Testament lopen? Volg het leven van Jezus langs twaalf plaatsen in het Heilige Land, van de aankondiging in Nazaret tot het lege graf in Jeruzalem. Reis daarna langs zes plaatsen in Rome, Vaticaanstad en Assisi om te zien hoe het geloof zich verspreidde. <strong>Tik op een foto om binnen te kijken.</strong>`;

  let region = "all";
  function renderSites() {
    const list = SITES.filter((s) => region === "all" || s.regionKey === region);
    $("#site-grid").innerHTML = list.map((s) => `
      <button class="site-card" data-site="${s.num}" aria-label="Open ${esc(s.name)}">
        <img src="${small(s.image)}" alt="" loading="lazy">
        <span class="sc-label">
          <span class="sc-name">${esc(s.name)}</span>
          <span class="sc-loc">${esc(s.location)}</span>
        </span>
      </button>`).join("");
  }
  $$("#region-chips .chip").forEach((c) => c.addEventListener("click", () => {
    region = c.dataset.region;
    $$("#region-chips .chip").forEach((x) => x.classList.toggle("is-active", x === c));
    renderSites();
  }));
  renderSites();

  // --- Site modal ---
  const siteModal = $("#site-modal");
  let currentSite = 0;
  function openSite(num) {
    const s = SITES.find((x) => x.num === num);
    if (!s) return;
    currentSite = num;
    $("#modal-img").src = small(s.image);
    $("#modal-img").alt = s.name;
    $("#modal-region").textContent = s.region;
    $("#modal-title").textContent = s.name;
    $("#modal-loc").textContent = s.location;
    $("#modal-text").innerHTML = s.body.split(/\n\n+/).map((p) => `<p>${esc(p)}</p>`).join("");
    $("#modal-count").textContent = `${num} van 18`;
    siteModal.hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeModals() {
    $$(".modal").forEach((m) => (m.hidden = true));
    if (typeof stopVideo === "function") stopVideo();       // save progress, kill the player
    const vf = $("#vm-frame"); if (vf) vf.innerHTML = "";
    document.body.style.overflow = "";
  }
  document.addEventListener("click", (e) => {
    const card = e.target.closest(".site-card");
    if (card) openSite(+card.dataset.site);
    if (e.target.closest("[data-close]")) closeModals();
  });
  $("#modal-prev").onclick = () => openSite(currentSite === 1 ? 18 : currentSite - 1);
  $("#modal-next").onclick = () => openSite(currentSite === 18 ? 1 : currentSite + 1);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModals();
    if (!siteModal.hidden) {
      if (e.key === "ArrowRight") $("#modal-next").click();
      if (e.key === "ArrowLeft") $("#modal-prev").click();
    }
  });

  /* ==================== PILGRIM QUIZ ==================== */
  const quizModal = $("#quiz-modal");
  let qOrder = [], qIndex = 0, qScore = 0;
  const shuffleArr = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function startQuiz() {
    qOrder = shuffleArr(SITES).slice(0, 6);
    qIndex = 0; qScore = 0;
    quizModal.hidden = false;
    document.body.style.overflow = "hidden";
    renderQuestion();
  }
  function renderQuestion() {
    if (qIndex >= qOrder.length) {
      const msg = qScore === 6 ? "Een echte pelgrim! Je kent deze heilige plaatsen op je duimpje."
        : qScore >= 4 ? "Goed gedaan! Je kent het grootste deel van de route."
        : "Elke bedevaart begint met één stap. Verken de plaatsen en probeer het nog eens.";
      $("#quiz-body").innerHTML = `
        <p class="eyebrow">Pelgrimsquiz · Voltooid</p>
        <div class="quiz-final">
          <div class="big">${qScore} / 6</div>
          <p style="margin:.6rem 0 1.2rem">${msg}</p>
          <button class="btn btn-gold" id="quiz-again">Opnieuw spelen</button>
        </div>`;
      $("#quiz-again").onclick = startQuiz;
      return;
    }
    const site = qOrder[qIndex];
    const wrong = shuffleArr(SITES.filter((s) => s.num !== site.num)).slice(0, 3);
    const opts = shuffleArr([site, ...wrong]);
    $("#quiz-body").innerHTML = `
      <p class="eyebrow">Pelgrimsquiz · Vraag ${qIndex + 1} van 6</p>
      <h3>Welke heilige plaats is dit?</h3>
      <div class="quiz-img"><img src="${small(site.image)}" alt="Herken je deze heilige plaats?"></div>
      <div class="quiz-opts">
        ${opts.map((o) => `<button class="quiz-opt" data-num="${o.num}">${esc(o.name)} <span style="opacity:.6;font-weight:400">· ${esc(o.location)}</span></button>`).join("")}
      </div>
      <div class="quiz-foot">
        <span class="quiz-score">Score: ${qScore}</span>
        <span style="font-size:.8rem;color:#8b989e">Kies een antwoord om verder te gaan</span>
      </div>`;
    $$(".quiz-opt").forEach((b) => b.addEventListener("click", () => {
      const right = +b.dataset.num === site.num;
      if (right) qScore++;
      $$(".quiz-opt").forEach((x) => {
        x.disabled = true;
        if (+x.dataset.num === site.num) x.classList.add("correct");
        else if (x === b) x.classList.add("wrong");
      });
      setTimeout(() => { qIndex++; renderQuestion(); }, 1100);
    }));
  }
  $("#quiz-open").addEventListener("click", startQuiz);

  /* ==================== ROSARY GUIDE ==================== */
  const mset = name => ({
 "Joyful": "Blijde geheimen",
 "Sorrowful": "Droevige geheimen",
 "Glorious": "Glorievolle geheimen",
 "Luminous": "Geheimen van het licht"
})[name];
  let rLang = swLang;
  let rSet = null;          // "Joyful" | "Sorrowful" | "Glorious"
  let rStep = 0;            // 0..20
  let rBeads = 0;           // beads tapped in current Hail Mary step

  // Default mystery set by day, per St. John Paul II's Rosarium Virginis Mariae (2002):
  // Sun Glorious · Mon Joyful · Tue Sorrowful · Wed Glorious · Thu Luminous · Fri Sorrowful · Sat Joyful
  const dow = new Date().getDay();
  const defaultSet = [ "Glorious", "Joyful", "Sorrowful", "Glorious", "Luminous", "Sorrowful", "Joyful" ][dow];

  const P = () => ROSARY.prayers[rLang];
  const paras = (t) => t.split(/\n+/).map((p) => `<p>${esc(p)}</p>`).join("");

  // step model: maps step index 0..20 to content
  function stepInfo(i) {
    const m = ROSARY.mysteries[rSet];
    if (i === 0) return { title: "Kruisteken", beads: 0, html: paras(P().sign) };
    if (i === 1) return { title: "Geloofsbelijdenis van de apostelen", beads: 0, html: paras(P().creed) };
    if (i === 2) return { title: "Onzevader", beads: 0, html: paras(P().ourFather) };
    if (i === 3) return { title: "Drie weesgegroeten", beads: 3, html: paras(P().hailMary) };
    if (i === 4) return { title: "Eer aan de Vader", beads: 0, html: paras(P().gloryBe) };
    if (i === 20) return { title: "Wees gegroet, Koningin en slotgebed", beads: 0, html: paras(P().hailHolyQueen) + paras(P().conclusion) };
    const d = Math.floor((i - 5) / 3);         // decade 0..4
    const phase = (i - 5) % 3;                  // 0 announce+OF, 1 ten HM, 2 glory+fatima
    const my = m[d];
    const ord = ["Eerste", "Tweede", "Derde", "Vierde", "Vijfde"][d];
    if (phase === 0) return {
      title: `${ord} geheim · ${mset(rSet)} — ${my.name}`, beads: 0,
      html: `<h4>Laten we overwegen</h4>${paras(my.reflect)}<h4>Laten we bidden</h4>${paras(my.pray)}<h4>Onzevader</h4>${paras(P().ourFather)}`
    };
    if (phase === 1) return { title: `Tien weesgegroeten — ${my.name}`, beads: 10, html: paras(P().hailMary) };
    return {
      title: "Eer aan de Vader en Fatimagebed", beads: 0,
      html: paras(P().gloryBe) + paras(P().fatima) + `<p><em>${esc(ROSARY.mysteryEnd)}</em></p>`
    };
  }

  function renderRosary() {
    const body = $("#rosary-body");
    if (!rSet) {
      body.innerHTML = `
        <div class="rg-start">
          <p>Volgens de traditie van de Kerk bidden we vandaag de <strong>${mset(defaultSet).toLowerCase()}</strong>.</p>
          <button class="btn btn-gold" id="rg-start-btn">Begin met de ${mset(defaultSet).toLowerCase()}</button>
          <p class="rg-hint">…of kies hierboven een andere reeks.</p>
        </div>`;
      $("#rg-start-btn").onclick = () => selectSet(defaultSet);
      return;
    }
    const s = stepInfo(rStep);
    const beadsHTML = s.beads
      ? `<div class="rg-beads" role="group" aria-label="Rozenkranskralen">${
          Array.from({ length: s.beads }, (_, i) =>
            `<button class="bead ${i < rBeads ? "done" : ""}" data-b="${i}" aria-label="Weesgegroet ${i + 1} van ${s.beads}"></button>`).join("")
        }</div><p class="rg-bead-count">${rBeads} van ${s.beads} weesgegroeten gebeden. Tik bij elk gebed een kraal aan.</p>`
      : "";
    body.innerHTML = `
      <div class="rg-progress"><div class="rg-progress-fill" style="width:${((rStep + 1) / 21) * 100}%"></div></div>
      <p class="rg-stepnum">Stap ${rStep + 1} van 21 · ${mset(rSet)}</p>
      <h3 class="rg-title">${esc(s.title)}</h3>
      <div class="rg-text">${s.html}</div>
      ${beadsHTML}
      <div class="rg-nav">
        <button class="btn btn-ghost" id="rg-prev" ${rStep === 0 ? "disabled" : ""}>Terug</button>
        <button class="btn btn-gold" id="rg-next">${rStep === 20 ? "Amen — afsluiten" : "Volgende stap"}</button>
      </div>`;
    $("#rg-prev").onclick = () => { if (rStep > 0) { rStep--; rBeads = 0; renderRosary(); } };
    $("#rg-next").onclick = () => {
      if (rStep === 20) { rSet = null; rStep = 0; rBeads = 0; $$("#mystery-chips .chip").forEach((c) => c.classList.remove("is-active")); renderRosary(); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
      rStep++; rBeads = 0; renderRosary();
    };
    $$(".bead", body).forEach((b) => b.addEventListener("click", () => {
      rBeads = Math.min(s.beads, Math.max(rBeads, +b.dataset.b + 1));
      renderRosary();
    }));
  }
  function selectSet(name) {
    rSet = name; rStep = 0; rBeads = 0;
    $$("#mystery-chips .chip").forEach((c) => c.classList.toggle("is-active", c.dataset.mset === name));
    renderRosary();
  }
  $$("#mystery-chips .chip").forEach((c) => c.addEventListener("click", () => selectSet(c.dataset.mset)));
  $$("#lang-chips .chip").forEach((c) => c.addEventListener("click", () => {
    rLang = c.dataset.lang;
    $$("#lang-chips .chip").forEach((x) => x.classList.toggle("is-active", x === c));
    renderRosary();
  }));

  // Reference accordions
  $("#steps-list").innerHTML = ROSARY.steps.map((s) => `<li>${esc(s)}</li>`).join("");
  $("#before-prayer").innerHTML = paras(ROSARY.beforePrayer) + `<p class="promise-note">Gebed na elk geheim: <em>${esc(ROSARY.mysteryEnd)}</em></p>`;
  $("#promise-list").innerHTML = ROSARY.promises.map((p) => `<li>${esc(p)}</li>`).join("");
  $("#fatima-words").innerHTML = ROSARY.fatimaWords.map((w) => `<p>“${esc(w.q)}” <span class="fw-date">— ${esc(w.d)}</span></p>`).join("") + `<p>${esc(ROSARY.sisterLucia)}</p>`;
  $("#fatima-seven").innerHTML = ROSARY.fatimaPrayers7.map((p) => `<p>${esc(p)}</p>`).join("");
  $("#novena-54").innerHTML = paras(ROSARY.novena.intro) + paras(ROSARY.novena.pattern) + `<h4>Oorsprong van de noveen</h4>` + paras(ROSARY.novena.story);
  renderRosary();

  /* ==================== THREE HAIL MARYS ==================== */
  $("#thm-what").textContent = THREE_HM.what;
  $("#thm-how").innerHTML = THREE_HM.how.map((h) => `<li>${esc(h)}</li>`).join("");
  $("#thm-benefits").innerHTML = THREE_HM.benefits.map((b) => `<li>${esc(b)}</li>`).join("");
  $("#thm-novena-title").textContent = THREE_HM.novenaTitle;
  $("#thm-novena-intro").textContent = THREE_HM.novenaIntro;
  $("#thm-sections").innerHTML = THREE_HM.sections.map((s) => `
    <div class="thm-section">
      <h4>${esc(s.title)}</h4>
      ${s.body.split(/\n+/).map((p) => `<p>${esc(p)}</p>`).join("")}
      <p class="thm-closing">${esc(s.closing)}</p>
    </div>`).join("");

  let candlesLit = [false, false, false];
  const hour = new Date().getHours();
  $("#thm-done").textContent = hour < 17
    ? "‘O mijn Moeder, behoed mij vandaag voor doodzonde.’ Amen."
    : "‘O mijn Moeder, behoed mij vannacht voor doodzonde.’ Amen.";
  $$("#thm-candles .candle").forEach((c) => c.addEventListener("click", () => {
    candlesLit[+c.dataset.c] = true;
    c.classList.add("lit");
    if (candlesLit.every(Boolean)) { $("#thm-done").hidden = false; $("#thm-reset").hidden = false; }
  }));
  $("#thm-reset").onclick = () => {
    candlesLit = [false, false, false];
    $$("#thm-candles .candle").forEach((c) => c.classList.remove("lit"));
    $("#thm-done").hidden = true; $("#thm-reset").hidden = true;
  };

  /* ==================== DAILY VERSE / DEVOTIONAL ==================== */
  const devDayOfYear = Math.min(365, Math.max(1, Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 864e5)));
  let vCurrent = devDayOfYear;   // day being shown on the stage
  const params=new URLSearchParams(location.search);
  const selectedDay=Number(params.get("day"));
  if (Number.isInteger(selectedDay) && selectedDay>=1 && selectedDay<=365) vCurrent=selectedDay;
  let vRevealed=params.get('read')==='1';
  let vShown = 30;
  let vQuery = "";
  let vFav = new Set();
  try {
    const saved = JSON.parse(localStorage.getItem('sw-fav-verses') || '[]');
    if (Array.isArray(saved)) vFav = new Set(saved.filter(n => Number.isInteger(n) && n >= 1 && n <= 365));
  } catch { /* Storage can be unavailable in private tabs and file previews. */ }

  const devOf = (day) => DEVOTIONAL.find((d) => d.day === day) || DEVOTIONAL[0];
  function saveFav() { try { localStorage.setItem("sw-fav-verses", JSON.stringify([...vFav])); } catch { /* Session-only favorites. */ } }

  function renderStage() {
    const d = devOf(vCurrent);
    const isToday = d.day === devDayOfYear;
    const faved = vFav.has(d.day);
    $("#verse-stage").innerHTML = `
      <div data-current="${d.day}" class="vs-card ${vRevealed ? "revealed" : ""}">
        <div class="vs-top">
          <span class="vs-daytag">${isToday ? "Vandaag · " : ""}Dag ${d.day} van 365</span>
          <button class="vs-fav ${faved ? "faved" : ""}" id="vs-fav" aria-label="Bewaar dit vers" title="Bewaar dit vers">
            <svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.9-10-9.3C.4 8.4 2.4 4.5 6.2 4.5c2.2 0 3.7 1.2 4.6 2.6.2.4.9.4 1.1 0 .9-1.4 2.5-2.6 4.7-2.6 3.8 0 5.8 3.9 4.2 7.2C19.5 16.1 12 21 12 21z"/></svg>
          </button>
        </div>
        <p class="vs-theme">${esc(d.theme)}</p>
        <p class="vs-verse">“${esc(d.verse)}”</p>
        <p class="vs-ref">${esc(d.ref)}</p>
        <div class="vs-reflect-wrap">
          ${vRevealed
            ? `<h4>Overdenking</h4><p class="vs-reflection">${esc(d.reflection)}</p>`
            : `<button class="btn btn-gold vs-reveal" id="vs-reveal">Lees de overdenking</button>
               <p class="vs-pause">…laat het vers eerst even op je inwerken.</p>`}
        </div>
      </div>`;
    if (!vRevealed) $("#vs-reveal").onclick = () => { vRevealed = true; renderStage(); };
    $("#vs-fav").onclick = () => {
      faved ? vFav.delete(d.day) : vFav.add(d.day);
      saveFav(); renderStage(); renderBrowse();
    };
  }
  function goDay(day, { reveal = false } = {}) {
    vCurrent = ((day - 1 + 365) % 365) + 1;   // wrap 1..365
    vRevealed = reveal;
    renderStage();
    document.getElementById("panel-devotional").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  $("#verse-prev").onclick = () => goDay(vCurrent - 1);
  $("#verse-next").onclick = () => goDay(vCurrent + 1);
  $("#verse-today").onclick = () => goDay(devDayOfYear);
  $("#verse-random").onclick = () => goDay(Math.floor(Math.random() * 365) + 1);

  // Browse / search list
  const devFiltered = () => DEVOTIONAL.filter((d) => {
    if (!vQuery) return true;
    const q = vQuery.toLowerCase();
    return d.ref.toLowerCase().includes(q) || d.verse.toLowerCase().includes(q) ||
           d.reflection.toLowerCase().includes(q) || d.theme.toLowerCase().includes(q) ||
           String(d.day) === q.replace(/^(?:day|dag|hari(?:\s+ke-?)?)\s*/, "");
  });
  function renderBrowse() {
    const list = devFiltered();
    $("#verse-count").textContent = list.length === 365
      ? "Je ziet alle 365 dagen. Tik op een dag om de tekst hierboven te lezen."
      : `${list.length} ${list.length === 1 ? "vers" : "verzen"} gevonden.`;
    $("#verse-browse").innerHTML = list.slice(0, vShown).map((d) => `
      <button class="verse-chip ${vFav.has(d.day) ? "faved" : ""}" data-day="${d.day}">
        <span class="vch-day">Dag ${d.day}</span>
        <span class="vch-ref">${esc(d.ref)}</span>
        <span class="vch-verse">${esc(d.verse.length > 90 ? d.verse.slice(0, 90) + "…" : d.verse)}</span>
        ${vFav.has(d.day) ? '<span class="vch-heart">❤</span>' : ""}
      </button>`).join("");
    $("#verse-more").style.display = vShown < list.length ? "" : "none";
    $("#verse-more").textContent = `Meer tonen (${Math.min(vShown, list.length)} van ${list.length})`;
  }
  $("#verse-browse").addEventListener("click", (e) => {
    const chip = e.target.closest("[data-day]");
    if (chip) goDay(+chip.dataset.day);
  });
  $("#verse-search").addEventListener("input", (e) => { vQuery = e.target.value.trim(); vShown = 30; renderBrowse(); });
  $("#verse-more").onclick = () => { vShown += 40; renderBrowse(); };
  $("#verse-showfav").onclick = () => {
    const favs = [...vFav].sort((a, b) => a - b);
    if (!favs.length) {
      $("#verse-browse").innerHTML = `<p class="verse-empty">Je hebt nog geen verzen bewaard. Tik op het ♡ bij een vers om het hier te bewaren.</p>`;
      $("#verse-count").textContent = ""; $("#verse-more").style.display = "none";
      return;
    }
    vQuery = ""; $("#verse-search").value = "";
    $("#verse-count").textContent = `${favs.length} ${favs.length === 1 ? "bewaard vers" : "bewaarde verzen"}.`;
    $("#verse-browse").innerHTML = favs.map((day) => { const d = devOf(day); return `
      <button class="verse-chip faved" data-day="${d.day}">
        <span class="vch-day">Dag ${d.day}</span>
        <span class="vch-ref">${esc(d.ref)}</span>
        <span class="vch-verse">${esc(d.verse.length > 90 ? d.verse.slice(0, 90) + "…" : d.verse)}</span>
        <span class="vch-heart">❤</span>
      </button>`; }).join("");
    $("#verse-more").style.display = "none";
  };
  renderStage();
  renderBrowse();

  /* ==================== TALKS / VIDEOS ==================== */
  /* Watch state + symbol tags, kept in this browser only (localStorage).
     Progress is read from the YouTube player when it will load; when it is
     blocked, time spent in the player is used instead — so the shelf still
     knows what you have started and finished either way.                    */

  const MARKS = [
    { id: "keep",  glyph: "✦", label: "Bewaren" },
    { id: "loved", glyph: "❤", label: "Favoriet" },
    { id: "again", glyph: "↻", label: "Opnieuw kijken" },
    { id: "act",   glyph: "✎", label: "Toepassen" },
    { id: "share", glyph: "⚑", label: "Delen" }
  ];
  const markOf = (id) => MARKS.find((m) => m.id === id);

  let vCat = "christian";
  let vFilter = "all";
  const THUMB = (id) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

  let talks = {};
  try { talks = JSON.parse(localStorage.getItem("sw-talks") || "{}"); } catch (e) { talks = {}; }
  const saveTalks = () => { try { localStorage.setItem("sw-talks", JSON.stringify(talks)); } catch (e) {} };
  const recOf = (id) => talks[id] || (talks[id] = { pct: 0, secs: 0, manual: null, marks: [] });

  // "new" · "partial" · "watched"
  function statusOf(id) {
    const r = talks[id];
    if (!r) return "new";
    if (r.manual === "watched") return "watched";
    if (r.manual === "unwatched") return "new";
    if (r.pct >= 90) return "watched";
    if (r.pct >= 3 || r.secs >= 45) return "partial";
    return "new";
  }
  const STATUS_TEXT = { new: "Nog niet bekeken", partial: "Deels bekeken", watched: "Bekeken" };
  function pctOf(id) {
    const r = talks[id];
    if (!r) return 0;
    if (statusOf(id) === "watched") return 100;
    if (r.pct) return Math.min(99, Math.round(r.pct));
    if (r.secs) return Math.min(60, Math.round(r.secs / 12));  // rough, time-in-player only
    return 0;
  }

  /* ---------- the shelf ---------- */
  function renderVideos() {
    const all = VIDEOS[vCat] || [];
    const list = all.filter((v) => {
      if (vFilter === "all") return true;
      if (vFilter === "marked") return (talks[v.id]?.marks || []).length > 0;
      return statusOf(v.id) === vFilter;
    });

    const watched = all.filter((v) => statusOf(v.id) === "watched").length;
    const started = all.filter((v) => statusOf(v.id) === "partial").length;
    $("#shelf-bar-fill").style.width = all.length ? (watched / all.length) * 100 + "%" : "0%";
    $("#shelf-count").textContent =
      `${watched} van ${all.length} bekeken` + (started ? ` · ${started} deels bekeken` : "");

    $("#video-grid").innerHTML = list.length ? list.map((v) => {
      const st = statusOf(v.id), pct = pctOf(v.id), marks = talks[v.id]?.marks || [];
      return `
      <article class="video-card is-${st}" data-id="${v.id}">
        <button class="vc-open" data-id="${v.id}" aria-label="Speel ${esc(v.title)} af">
          <span class="vc-thumb">
            <img src="${THUMB(v.id)}" alt="" loading="lazy"
                 onerror="this.style.display='none';this.parentElement.classList.add('no-thumb')">
            <span class="vc-play"><svg viewBox="0 0 24 24"><path d="M8 5v14l12-7z"/></svg></span>
            <span class="vc-status" title="${STATUS_TEXT[st]}">${
              st === "watched" ? "✓ Bekeken" : st === "partial" ? "◍ Deels bekeken" : "○ Nog niet bekeken"}</span>
            ${pct > 0 ? `<span class="vc-progress"><span style="width:${pct}%"></span></span>` : ""}
          </span>
          <span class="vc-meta">
            <span class="vc-title">${esc(v.title)}</span>
            ${v.speaker ? `<span class="vc-speaker">${esc(v.speaker)}</span>` : ""}
            ${v.note ? `<span class="vc-note">${esc(v.note)}</span>` : ""}
          </span>
        </button>
        <div class="vc-foot">
          <span class="vc-marks">${marks.map((m) => {
            const mk = markOf(m); return mk ? `<span class="vc-mark" title="${mk.label}">${mk.glyph}</span>` : ""; }).join("")}</span>
          <button class="vc-tag" data-tag="${v.id}" aria-label="Label ${esc(v.title)}" title="Label deze lezing"><span>Label</span></button>
        </div>
      </article>`; }).join("")
      : `<p class="verse-empty">Geen enkele lezing in deze reeks voldoet aan dit filter.</p>`;
  }

  $$("#vt-chips .chip").forEach((c) => c.addEventListener("click", () => {
    vCat = c.dataset.vcat;
    $$("#vt-chips .chip").forEach((x) => x.classList.toggle("is-active", x === c));
    closeMarkPop(); renderVideos();
  }));
  $$("#status-chips .chip").forEach((c) => c.addEventListener("click", () => {
    vFilter = c.dataset.vfilter;
    $$("#status-chips .chip").forEach((x) => x.classList.toggle("is-active", x === c));
    closeMarkPop(); renderVideos();
  }));

  /* ---------- symbol tags ---------- */
  const markPop = $("#mark-pop");
  let popFor = null;

  function drawMarkRow(container, id) {
    const marks = talks[id]?.marks || [];
    container.innerHTML = MARKS.map((m) => `
      <button class="mark-btn ${marks.includes(m.id) ? "on" : ""}" data-mark="${m.id}" data-for="${id}"
              aria-pressed="${marks.includes(m.id)}" title="${m.label}">
        <span class="mk-glyph">${m.glyph}</span><span class="mk-label">${m.label}</span>
      </button>`).join("");
  }
  function toggleMark(id, markId) {
    const r = recOf(id);
    r.marks = r.marks.includes(markId) ? r.marks.filter((x) => x !== markId) : [...r.marks, markId];
    saveTalks();
    if (popFor === id) drawMarkRow($("#mark-pop-row"), id);
    if (openId === id) drawMarkRow($("#vm-mark-row"), id);
    renderVideos();
  }
  function openMarkPop(id, anchor) {
    popFor = id;
    drawMarkRow($("#mark-pop-row"), id);
    markPop.hidden = false;
    const r = anchor.getBoundingClientRect();
    const w = 250;
    let left = r.right - w + window.scrollX;
    left = Math.max(12 + window.scrollX, Math.min(left, window.scrollX + document.documentElement.clientWidth - w - 12));
    markPop.style.left = left + "px";
    markPop.style.top = r.bottom + window.scrollY + 8 + "px";
  }
  function closeMarkPop() { markPop.hidden = true; popFor = null; }
  $("#mark-pop-close").onclick = closeMarkPop;
  markPop.addEventListener("click", (e) => {
    const b = e.target.closest("[data-mark]");
    if (b) toggleMark(b.dataset.for, b.dataset.mark);
  });
  document.addEventListener("click", (e) => {
    if (!markPop.hidden && !e.target.closest("#mark-pop") && !e.target.closest("[data-tag]")) closeMarkPop();
  });
  window.addEventListener("resize", closeMarkPop);

  /* ---------- the player ---------- */
  const videoModal = $("#video-modal");
  let openId = null, ytPlayer = null, poll = null, sessionSecs = 0;
  let ytApi = null;   // null = untried, true/false once known

  function loadYT(cb) {
    if (ytApi === false) return cb(false);
    if (window.YT && window.YT.Player) return cb(true);
    const done = (ok) => { ytApi = ok; cb(ok); };
    const t = setTimeout(() => done(false), 3500);          // blocked or slow fall back
    window.onYouTubeIframeAPIReady = () => { clearTimeout(t); done(true); };
    const s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    s.onerror = () => { clearTimeout(t); done(false); };
    document.head.appendChild(s);
  }

  function paintTrack() {
    if (!openId) return;
    const st = statusOf(openId), pct = pctOf(openId);
    $("#vm-status").innerHTML =
      `<span class="vm-dot is-${st}"></span>${STATUS_TEXT[st]}${pct > 0 && st !== "watched" ? ` · ongeveer ${pct}%` : ""}`;
    $("#vm-bar-fill").style.width = pct + "%";
    $("#vm-mark-watched").textContent = st === "watched" ? "✓ Bekeken" : "Markeer als bekeken";
    $("#vm-mark-watched").disabled = st === "watched";
    $("#vm-mark-unwatched").style.display = st === "new" ? "none" : "";
  }
  function bump(pct, secs) {
    if (!openId) return;
    const r = recOf(openId);
    if (pct != null && pct > r.pct) r.pct = pct;
    if (secs != null) r.secs = Math.max(r.secs, secs);
    if (r.manual === "unwatched" && (r.pct >= 3 || r.secs >= 45)) r.manual = null;
    saveTalks(); paintTrack();
  }

  function openVideo(v) {
    openId = v.id;
    sessionSecs = 0;
    recOf(v.id);
    $("#vm-title").textContent = v.title;
    $("#vm-speaker").textContent = [v.speaker, v.note].filter(Boolean).join(" · ");
    $("#vm-link").href = `https://www.youtube-nocookie.com/embed/${v.id}`;
    drawMarkRow($("#vm-mark-row"), v.id);
    paintTrack();
    videoModal.hidden = false;
    document.body.style.overflow = "hidden";

    $("#vm-frame").innerHTML = `<div id="yt-host"></div>`;
    loadYT((ok) => {
      if (openId !== v.id) return;                 // user already moved on
      if (ok) {
        ytPlayer = new YT.Player("yt-host", {
          videoId: v.id,
          host: "https://www.youtube-nocookie.com",
          playerVars: { autoplay: 1, rel: 0, hl: swLang, cc_lang_pref: swLang, modestbranding: 1 },
          events: {
            onReady: (e) => e.target.playVideo(),
            onStateChange: (e) => { if (e.data === YT.PlayerState.ENDED) bump(100, null); }
          }
        });
        poll = setInterval(() => {
          try {
            const d = ytPlayer.getDuration?.(), t = ytPlayer.getCurrentTime?.();
            if (d > 0 && t >= 0) bump((t / d) * 100, null);
          } catch (err) {}
        }, 4000);
      } else {
        // API blocked — plain embed, and count time spent watching instead
        $("#vm-frame").innerHTML = `<iframe
          src="https://www.youtube-nocookie.com/embed/${v.id}?hl=${swLang}&cc_lang_pref=${swLang}&autoplay=1&rel=0&modestbranding=1"
          title="${esc(v.title)}" frameborder="0" allowfullscreen
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"></iframe>`;
        poll = setInterval(() => { sessionSecs += 5; bump(null, (talks[v.id]?.secs || 0) + 5); }, 5000);
      }
    });
  }

  function stopVideo() {
    if (poll) { clearInterval(poll); poll = null; }
    if (ytPlayer) { try { ytPlayer.destroy(); } catch (e) {} ytPlayer = null; }
    openId = null;
    renderVideos();
  }

  $("#vm-mark-watched").onclick = () => { const r = recOf(openId); r.manual = "watched"; r.pct = 100; saveTalks(); paintTrack(); renderVideos(); };
  $("#vm-mark-unwatched").onclick = () => { const r = recOf(openId); r.manual = "unwatched"; r.pct = 0; r.secs = 0; saveTalks(); paintTrack(); renderVideos(); };
  $("#vm-mark-row").addEventListener("click", (e) => {
    const b = e.target.closest("[data-mark]");
    if (b) toggleMark(b.dataset.for, b.dataset.mark);
  });

  $("#video-grid").addEventListener("click", (e) => {
    const tag = e.target.closest("[data-tag]");
    if (tag) {
      if (popFor === tag.dataset.tag) { closeMarkPop(); return; }
      openMarkPop(tag.dataset.tag, tag);
      return;
    }
    const open = e.target.closest(".vc-open");
    if (open) {
      const v = (VIDEOS[vCat] || []).find((x) => x.id === open.dataset.id);
      if (v) openVideo(v);
    }
  });

  renderVideos();
  if (params.has('section') || params.has('day')) {
    try {
      const page = new URL(location.href);
      const tab = document.querySelector('.tab.is-active');
      if (tab) page.hash = 'panel-' + tab.dataset.nav;
      ['section','day','read'].forEach(k => page.searchParams.delete(k));
      history.replaceState(null, '', page);
    } catch {}
  }
})();

}
