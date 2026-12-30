// Baut die Startseite (kleine Vorschauen) und die Instrument-Seiten (produkt.html?id=...) aus produkte.js.
// Hier musst du normalerweise nichts ändern.

function euro(zahl) {
  return zahl.toLocaleString("de-DE", { minimumFractionDigits: 0 }) + " €";
}

// Preis als Text; steht bei "preis" noch null, erscheint „Preis folgt“
function preisText(p) {
  return p.preis == null ? "Preis folgt" : euro(p.preis);
}

function seiteVon(p) {
  return "produkt.html?id=" + encodeURIComponent(p.id);
}

// ------------------------------------------------------------ Demos: was gibt es für welche Plattform?
const PLATTFORMEN = [["vst3", "VST3", "VST3-Plug-in"], ["windows", "Windows", "Windows-Programm"], ["android", "Android", "Android-App"]];

// Dateiname der Demo oder "" – nur Dateien mit „Demo“ im Namen, damit nie eine Vollversion auf die Seite gerät
function demoDatei(p, plattform) {
  const datei = (p.demos && p.demos[plattform]) || "";
  return /demo/i.test(datei) ? datei : "";
}
function hatDemo(p) {
  return PLATTFORMEN.some(([k]) => demoDatei(p, k));
}

// Startseite: kleine Schilder, orange = Demo zum Laden da, dunkel = noch nicht
function schilderBauen(p) {
  return `<div class="schilder">${PLATTFORMEN.map(([k, kurz]) => {
    const da = demoDatei(p, k);
    return `<span class="schild${da ? " da" : ""}">${kurz}<span class="nur-vorlesen">${da ? ": Demo verfügbar" : p.keineDemo ? ": keine Demo" : ": bald verfügbar"}</span></span>`;
  }).join("")}</div>`;
}

// Instrument-Seite: eine Zeile je Plattform; dieselbe Datei für zwei Plattformen ergibt eine gemeinsame Zeile
function demosBauen(p) {
  if (p.keineDemo) return `<p class="demo-hinweis">${p.keineDemo}</p>`;
  const zeilen = [];
  PLATTFORMEN.forEach(([k, , name]) => {
    const datei = demoDatei(p, k);
    const gleiche = datei && zeilen.find((z) => z.datei === datei);
    if (gleiche) gleiche.name += " + " + name; else zeilen.push({ name, datei });
  });
  return zeilen.map(({ name, datei }) => {
    const apk = /\.apk$/i.test(datei);
    return `<div class="fassung"><span class="fassung-name">${name}</span>
      ${datei
        ? `<a class="knopf haupt klein" href="downloads/${encodeURI(datei)}" download${apk ? ' type="application/vnd.android.package-archive"' : ""} aria-label="Demo laden: ${p.name}, ${name}">Demo laden${apk ? " (APK)" : ""}</a>`
        : `<span class="knopf klein" aria-disabled="true">bald verfügbar</span>`}</div>`;
  }).join("");
}

// ------------------------------------------------------------ Startseite: kleine, anklickbare Vorschau
const VORSCHAU_PUNKTE = 3; // so viele Stichpunkte zeigt die Vorschau

function vorschauBauen(p) {
  const nr = String(PRODUKTE.indexOf(p) + 1).padStart(2, "0");
  return `
    <a class="vorschau${p.id === "mixer" ? " breit" : ""}" href="${seiteVon(p)}" aria-label="${p.name} ansehen">
      <img class="vorschau-karte" src="${p.karte || "bilder/karte-leer.webp"}" alt="" loading="lazy" decoding="async">
      ${p.bild ? `<img class="vorschau-bild${p.bildHoch ? " hoch" : ""}" src="${p.bild}" alt="Oberfläche von ${p.name}" loading="lazy" decoding="async">` : ""}
      <div class="vorschau-kopf"><span class="vorschau-nr">${nr}</span><span class="art">${p.art}</span></div>
      ${p.status ? `<span class="status">${p.status}</span>` : ""}
      <div class="vorschau-inhalt">
        ${p.status ? `<span class="status status-karte">${p.status}</span>` : ""}
        <h3>${p.name}</h3>
        <p class="kurz">${p.kurz}</p>
        <ul>${p.punkte.slice(0, VORSCHAU_PUNKTE).map((x) => `<li>${x}</li>`).join("")}</ul>
        ${schilderBauen(p)}
        <div class="vorschau-fuss">
          <span><span class="vorschau-preis">${preisText(p)}</span>${p.preis == null ? "" : ` <span class="preis-hinweis">geplant</span>`}</span>
          <span class="vorschau-mehr">Ansehen <span class="pfeil" aria-hidden="true">→</span></span>
        </div>
      </div>
    </a>`;
}

// ------------------------------------------------------------ Instrument-Seite: alles zu einem Instrument
function produktSeiteBauen(p) {
  const anleitungKnopf = p.anleitung
    ? `<a class="knopf haupt" href="${p.anleitung}" target="_blank" rel="noopener">Anleitung (PDF)</a>`
    : `<span class="knopf" aria-disabled="true">Anleitung folgt bald</span>`;

  return `
    <a class="zurueck" href="index.html#plugins">← Alle Instrumente</a>
    <div class="produkt-raster${p.hoerproben && p.hoerproben.length ? "" : " ohne-proben"}">
      <img class="bild produkt-bild${p.bildHoch ? " hoch" : ""}" src="${p.bild || "bilder/karte-leer.webp"}" alt="${p.bild ? "Oberfläche von " + p.name : ""}" fetchpriority="high" decoding="async"${p.bild ? "" : ' style="object-fit:cover;max-height:520px"'}>
      <div class="tafel produkt-kasse">
        <div class="art">${p.art}</div>
        ${p.status ? `<span class="status status-seite">${p.status}</span>` : ""}
        <h1>${p.name}</h1>
        ${p.frueher ? `<p class="frueher">früher ${p.frueher}</p>` : ""}
        <p class="kurz">${p.kurz}</p>
        <div class="preiszeile">
          <span class="preis">${preisText(p)}</span>
          <span class="preis-hinweis"><b>${p.preisArt || "VST3-Plug-in"}</b> · ${p.preis == null ? "bald erhältlich" : EINSTELLUNGEN.preisHinweis}</span>
        </div>
        ${bundleBauen(p)}
        <div class="fassungen">
          <div class="hoerproben-titel">${p.keineDemo ? "Demo" : "Kostenlose Demo"}</div>
          ${demosBauen(p)}
        </div>
        ${hatDemo(p) && p.demoHinweis ? `<p class="demo-hinweis">${p.demoHinweis}</p>` : ""}
        ${demoDatei(p, "android") ? `<p class="demo-hinweis">Android: APK auf dem Handy öffnen und die Installation aus dieser Quelle erlauben.</p>` : ""}
        <div class="knoepfe">
          ${anleitungKnopf}
        </div>
      </div>
      ${tafelBauen("produkt-proben", hoerprobenBauen(p))}
      <div class="tafel produkt-eigenschaften">
        <div class="hoerproben-titel">Eigenschaften</div>
        <ul class="eigenschaften">${p.punkte.map((x) => `<li>${x}</li>`).join("")}</ul>
      </div>
      ${tafelBauen("produkt-midi", midiBauen(p))}
    </div>`;
}

// Kasten nur zeigen, wenn er auch Inhalt hat
function tafelBauen(klasse, inhalt) {
  return inhalt ? `<div class="tafel ${klasse}">${inhalt}</div>` : "";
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

// MIDI: was das Gerät per MIDI kann (nur vorhandene Einträge), dazu der Link zur vollständigen Belegung
function midiBauen(p) {
  if (!p.midi) return "";
  const zeilen = [["noten", "Noten"], ["trommel", "Trommel-Kanal"], ["regler", "Regler"], ["takt", "Takt"], ["ausgabe", "MIDI-Ausgabe"],
    ["vst3", "VST3-Plug-in"], ["standalone", "Windows-Programm"], ["android", "Android-App"], ["mixer", "Totmann Mixer"]]
    .filter(([k]) => p.midi[k])
    .map(([k, titel]) => `<div class="midi-zeile"><span class="midi-name">${titel}</span><span class="midi-text">${p.midi[k]}</span></div>`);
  if (!zeilen.length) return "";
  return `
    <div class="midi">
      <div class="hoerproben-titel">MIDI</div>
      ${zeilen.join("")}
      <a class="midi-mehr" href="midi.html#${p.id}">Zur MIDI-Belegung →</a>
    </div>`;
}

// Hörproben: kleine Abspielknöpfe mit Fortschrittsbalken
function hoerprobenBauen(p) {
  if (!p.hoerproben || !p.hoerproben.length) return "";
  return `
    <div class="hoerproben">
      <div class="hoerproben-titel">Hörproben${p.probenHinweis ? " · " + p.probenHinweis : ""}</div>
      ${p.hoerproben.map((h) => `
        <button class="probe" type="button" data-datei="${encodeURI(h.datei)}" aria-label="Hörprobe abspielen: ${h.titel}">
          <span class="probe-symbol" aria-hidden="true"></span>
          <span class="probe-text">${h.titel}</span>
          <span class="probe-zeit">0:07</span>
          <span class="probe-balken"><span></span></span>
        </button>`).join("")}
    </div>`;
}

// ------------------------------------------------------------ welche Seite ist offen?
const startRaster = document.getElementById("produkte");
if (startRaster) {
  startRaster.innerHTML = PRODUKTE.map(vorschauBauen).join("");
  document.getElementById("anzahl").textContent = PRODUKTE.length;
}

const produktBereich = document.getElementById("produkt");
if (produktBereich) {
  const id = new URLSearchParams(location.search).get("id");
  const p = PRODUKTE.find((x) => x.id === id);
  if (p) {
    document.title = p.name + " – Totmann Instruments";
    const beschreibung = document.querySelector('meta[name="description"]');
    if (beschreibung) beschreibung.content = p.name + ": " + p.kurz + (hatDemo(p) ? " Demo kostenlos." : "");
    produktBereich.innerHTML = produktSeiteBauen(p);
    document.getElementById("weitere").innerHTML = PRODUKTE.filter((x) => x !== p).map(vorschauBauen).join("");
  } else {
    produktBereich.innerHTML = `<a class="zurueck" href="index.html#plugins">← Alle Instrumente</a>
      <h1>Dieses Instrument gibt es hier nicht.</h1>`;
    document.getElementById("weitere").innerHTML = PRODUKTE.map(vorschauBauen).join("");
  }
}

// Spenden-Knopf: mit Link → öffnet die Spendenseite, ohne Link → kurzer Hinweis
const spendenKnopf = document.getElementById("spenden-knopf");
if (spendenKnopf && EINSTELLUNGEN.spendenLink) {
  spendenKnopf.href = EINSTELLUNGEN.spendenLink;
  spendenKnopf.target = "_blank";
  spendenKnopf.rel = "noopener";
} else if (spendenKnopf) {
  spendenKnopf.addEventListener("click", (e) => {
    e.preventDefault();
    document.getElementById("spende-notiz").style.display = "block";
  });
}

// Klick auf das große Bild der Instrument-Seite zeigt es groß
const gross = document.getElementById("gross");
if (gross) {
  document.addEventListener("click", (e) => {
    if (e.target.classList.contains("bild")) {
      gross.querySelector("img").src = e.target.src;
      gross.classList.add("offen");
    } else if (e.target.closest("#gross")) {
      gross.classList.remove("offen");
    }
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") gross.classList.remove("offen"); });
}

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

const jahr = document.getElementById("jahr");
if (jahr) jahr.textContent = new Date().getFullYear();
