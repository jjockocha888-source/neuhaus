// Besucherzähler GoatCounter (ohne Cookies). Solange ZAEHLER_CODE leer ist, wird nichts geladen.
const ZAEHLER_CODE = ""; // Name aus https://NAME.goatcounter.com

if (ZAEHLER_CODE) {
  const s = document.createElement("script");
  s.async = true;
  s.src = "https://gc.zgo.at/count.js";
  s.dataset.goatcounter = "https://" + ZAEHLER_CODE + ".goatcounter.com/count";
  document.head.appendChild(s);
}
