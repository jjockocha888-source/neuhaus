// Baut die Produktkarten aus produkte.js. Hier musst du normalerweise nichts ändern.

function euro(zahl) {
  return zahl.toLocaleString("de-DE", { minimumFractionDigits: 0 }) + " €";
}

function karteBauen(p) {
  const demoKnopf = p.demo
    ? `<a class="knopf haupt" href="downloads/${encodeURI(p.demo)}" download>Demo kostenlos laden</a>`
    : `<span class="knopf haupt" aria-disabled="true" title="Die Demo-Fassung wird gerade vorbereitet">Demo folgt bald</span>`;

  return `
    <article class="karte">
      <img class="bild" src="${p.bild}" alt="Oberfläche von ${p.name}" loading="lazy">
      <div class="inhalt">
        <div class="art">${p.art}</div>
        <h3>${p.name}</h3>
        <p class="kurz">${p.kurz}</p>
        <ul class="eigenschaften">${p.punkte.map((x) => `<li>${x}</li>`).join("")}</ul>
        ${hoerprobenBauen(p)}
        <div class="preiszeile">
          <span class="preis">${euro(p.preis)}</span>
          <span class="preis-hinweis"><b>VST3-Plug-in</b> · ${EINSTELLUNGEN.preisHinweis}</span>
        </div>
        ${bundleBauen(p)}
        <div class="knoepfe">
          ${demoKnopf}
          <a class="knopf neben" href="${p.anleitung}" target="_blank" rel="noopener">Anleitung (PDF)</a>
        </div>
        <div class="fassungen">
          ${fassungBauen("Windows-Programm (Standalone)", p.standalone)}
          ${fassungBauen("Android-App", p.android)}
        </div>
        ${midiBauen(p)}
      </div>
    </article>`;
}

// Bundle: VST3 + Windows-Programm + Android-App zu einem eigenen (höheren) Preis, noch ohne Kauf-Knopf
function bundleBauen(p) {
  if (!p.bundlePreis) return "";
  return `
    <div class="bundle">
      <div class="bundle-links">
        <span class="bundle-titel">Bundle</span>
        <span class="bundle-inhalt">${EINSTELLUNGEN.bundleText}</span>
      </div>
      <div class="bundle-rechts">
        <span class="bundle-preis">${euro(p.bundlePreis)}</span>
        <span class="preis-hinweis">geplanter Preis</span>
      </div>
    </div>`;
}

// MIDI: was VST3, Windows-Programm und Android-App per MIDI können (nur vorhandene Einträge)
function midiBauen(p) {
  if (!p.midi) return "";
  const zeilen = [["vst3", "VST3-Plug-in"], ["standalone", "Windows-Programm"], ["android", "Android-App"]]
    .filter(([k]) => p.midi[k])
    .map(([k, titel]) => `<div class="midi-zeile"><span class="midi-name">${titel}</span><span class="midi-text">${p.midi[k]}</span></div>`);
  if (!zeilen.length) return "";
  return `
    <div class="midi">
      <div class="hoerproben-titel">MIDI-Verbindung</div>
      ${zeilen.join("")}
    </div>`;
}

// Hörproben: kleine Abspielknöpfe mit Fortschrittsbalken
function hoerprobenBauen(p) {
  if (!p.hoerproben || !p.hoerproben.length) return "";
  return `
    <div class="hoerproben">
      <div class="hoerproben-titel">Hörproben</div>
      ${p.hoerproben.map((h) => `
        <button class="probe" type="button" data-datei="${encodeURI(h.datei)}" aria-label="Hörprobe abspielen: ${h.titel}">
          <span class="probe-symbol" aria-hidden="true"></span>
          <span class="probe-text">${h.titel}</span>
          <span class="probe-zeit">0:07</span>
          <span class="probe-balken"><span></span></span>
        </button>`).join("")}
    </div>`;
}

// Standalone- und Android-Fassung: noch ohne klickbaren Knopf, nur mit Hinweis
//   "bald" = gibt es schon, Download folgt · "geplant" = noch nicht gebaut, Knopf zeigt „bald verfügbar“ · Dateiname = Download-Knopf
function fassungBauen(titel, wert) {
  if (wert && wert !== "bald" && wert !== "geplant") {
    return `<div class="fassung"><span class="fassung-name">${titel}</span>
      <a class="knopf neben klein" href="downloads/${encodeURI(wert)}" download>Laden</a></div>`;
  }
  const hinweis = wert === "bald" ? "Download bald erhältlich" : "bald verfügbar";
  return `<div class="fassung"><span class="fassung-name">${titel}</span>
    <span class="knopf klein" aria-disabled="true">${hinweis}</span></div>`;
}

document.getElementById("produkte").innerHTML = PRODUKTE.map(karteBauen).join("");
document.getElementById("anzahl").textContent = PRODUKTE.length;

// Spenden-Knopf: mit Link → öffnet die Spendenseite, ohne Link → kurzer Hinweis
const spendenKnopf = document.getElementById("spenden-knopf");
if (EINSTELLUNGEN.spendenLink) {
  spendenKnopf.href = EINSTELLUNGEN.spendenLink;
  spendenKnopf.target = "_blank";
  spendenKnopf.rel = "noopener";
} else {
  spendenKnopf.addEventListener("click", (e) => {
    e.preventDefault();
    document.getElementById("spende-notiz").style.display = "block";
  });
}

// Klick auf ein Bild zeigt es groß
const gross = document.getElementById("gross");
document.addEventListener("click", (e) => {
  if (e.target.classList.contains("bild")) {
    gross.querySelector("img").src = e.target.src;
    gross.classList.add("offen");
  } else if (e.target.closest("#gross")) {
    gross.classList.remove("offen");
  }
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") gross.classList.remove("offen"); });

// Hörproben abspielen: immer nur eine gleichzeitig, zweiter Klick hält an
const spieler = new Audio();
let aktiv = null;
function probeStop() {
  if (aktiv) {
    aktiv.classList.remove("spielt");
    aktiv.querySelector(".probe-balken span").style.width = "0";
    aktiv.querySelector(".probe-zeit").textContent = "0:07";
  }
  aktiv = null;
}
document.addEventListener("click", (e) => {
  const knopf = e.target.closest(".probe");
  if (!knopf) return;
  if (aktiv === knopf) { spieler.pause(); probeStop(); return; }
  probeStop();
  aktiv = knopf;
  knopf.classList.add("spielt");
  spieler.src = knopf.dataset.datei;
  spieler.currentTime = 0;
  spieler.play().catch(probeStop);
});
spieler.addEventListener("timeupdate", () => {
  if (!aktiv || !spieler.duration) return;
  aktiv.querySelector(".probe-balken span").style.width = (100 * spieler.currentTime / spieler.duration) + "%";
  const rest = Math.max(0, Math.ceil(spieler.duration - spieler.currentTime));
  aktiv.querySelector(".probe-zeit").textContent = "0:" + String(rest).padStart(2, "0");
});
spieler.addEventListener("ended", probeStop);

document.getElementById("jahr").textContent = new Date().getFullYear();
