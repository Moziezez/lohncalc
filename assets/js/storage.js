/**
 * Speichert die Eingaben im localStorage, damit sie beim nächsten Öffnen erhalten bleiben.
 */
window.SavedState = (function () {
  const KEY = "lohnrechner:v1";

  function load() {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || null;
    } catch {
      return null;
    }
  }

  function save(state) {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* z. B. privater Modus – ignorieren */
    }
  }

  function clear() {
    try {
      localStorage.removeItem(KEY);
    } catch {}
  }

  return { load, save, clear };
})();
