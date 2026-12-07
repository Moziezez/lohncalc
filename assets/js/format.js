/**
 * Formatierung & Parsing von Zahlen im deutschen Format.
 */
window.Format = (function () {
  const currency = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" });

  /** "1.234,56" / "1234.56" / "18,5" -> Number (oder NaN) */
  function parse(value) {
    if (value == null) return NaN;
    let s = String(value).trim().replace(/\s|€/g, "");
    if (s === "") return NaN;
    // Wenn Komma vorhanden: Punkte sind Tausendertrenner
    if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
    const n = Number(s);
    return Number.isFinite(n) ? n : NaN;
  }

  /** Zahl für ein Eingabefeld (ohne Tausenderpunkt, max. 2 Nachkommastellen) */
  function input(n) {
    if (!Number.isFinite(n)) return "";
    return n.toLocaleString("de-DE", { maximumFractionDigits: 2, useGrouping: false });
  }

  function money(n) {
    return Number.isFinite(n) ? currency.format(n) : "–";
  }

  /** Dezimalstunden -> "7 h 48 min" */
  function hours(h) {
    if (!Number.isFinite(h)) return "–";
    const totalMin = Math.round(h * 60);
    const hh = Math.floor(totalMin / 60);
    const mm = totalMin % 60;
    return mm === 0 ? `${hh} h` : `${hh} h ${mm} min`;
  }

  function decimalHours(h) {
    if (!Number.isFinite(h)) return "–";
    return h.toLocaleString("de-DE", { maximumFractionDigits: 1 }) + " h";
  }

  function percent(p) {
    return p.toLocaleString("de-DE", { maximumFractionDigits: 1 }) + " %";
  }

  return { parse, input, money, hours, decimalHours, percent };
})();
