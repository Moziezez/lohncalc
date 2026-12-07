/**
 * UI-Logik: verbindet Eingabefelder mit Calculator, Format und Storage.
 */
(function () {
  const { parse, input, money, hours, decimalHours, percent } = window.Format;
  const { solve, summary } = window.Calculator;

  const $ = (id) => document.getElementById(id);
  const FIELDS = ["weekly", "hourly", "monthly"];

  /** Startwerte: 40-Stunden-Woche zum gesetzlichen Mindestlohn (Stand 2026) */
  const DEFAULTS = {
    weekly: 40,
    hourly: 13.9,
    days: 5,
  };

  const el = {
    weekly: $("weekly"),
    hourly: $("hourly"),
    monthly: $("monthly"),
    days: $("days"),
    reset: $("reset"),
    commuteEnabled: $("commuteEnabled"),
    commuteMinutes: $("commuteMinutes"),
    roundTrip: $("roundTrip"),
    commuteBox: $("commuteBox"),
    heroLabel: $("heroLabel"),
    heroValue: $("heroValue"),
    heroDelta: $("heroDelta"),
    statDaily: $("statDaily"),
    statDailyCommute: $("statDailyCommute"),
    statMonthlyHours: $("statMonthlyHours"),
    statCommuteMonth: $("statCommuteMonth"),
    statYearly: $("statYearly"),
    statBaseHourly: $("statBaseHourly"),
  };

  /**
   * Reihenfolge der zuletzt bearbeiteten Felder (neuestes zuerst).
   * Das letzte Feld in der Liste ist immer das berechnete.
   */
  let order = ["weekly", "hourly", "monthly"];

  const computedField = () => order[order.length - 1];

  function values() {
    return {
      weekly: parse(el.weekly.value),
      hourly: parse(el.hourly.value),
      monthly: parse(el.monthly.value),
    };
  }

  /** Fehlenden Wert berechnen und eintragen */
  function recompute({ flash = false } = {}) {
    const target = computedField();
    const result = solve(target, values());
    const prev = el[target].value;
    el[target].value = input(result);

    FIELDS.forEach((f) => {
      const field = el[f].closest(".field");
      field.classList.toggle("is-computed", f === target && el[f].value !== "");
    });

    if (flash && prev !== el[target].value && el[target].value !== "") {
      const field = el[target].closest(".field");
      field.classList.remove("flash");
      void field.offsetWidth; // Animation neu starten
      field.classList.add("flash");
    }
  }

  /** Ergebnisbereich aktualisieren */
  function render() {
    const v = values();
    const s = summary({
      ...v,
      daysPerWeek: Number(el.days.value),
      commute: {
        enabled: el.commuteEnabled.checked,
        minutes: parse(el.commuteMinutes.value),
        roundTrip: el.roundTrip.checked,
      },
    });

    el.commuteBox.classList.toggle("is-disabled", !el.commuteEnabled.checked);

    if (s.commuteActive) {
      el.heroLabel.textContent = "Effektiver Stundenlohn inkl. Fahrtzeit";
      el.heroValue.textContent = money(s.effectiveHourly);
      el.heroDelta.textContent =
        Number.isFinite(s.effectiveHourly) && s.lossPercent > 0
          ? `−${money(s.baseHourly - s.effectiveHourly)} pro Stunde (−${percent(s.lossPercent)})`
          : "";
    } else {
      el.heroLabel.textContent = "Stundenlohn";
      el.heroValue.textContent = money(v.hourly);
      el.heroDelta.textContent = "";
    }

    el.statDaily.textContent = hours(s.dailyHours);
    el.statDailyCommute.textContent = s.commuteActive ? hours(s.dailyWithCommute) : "–";
    el.statMonthlyHours.textContent = decimalHours(s.monthlyHours);
    el.statCommuteMonth.textContent = s.commuteActive ? decimalHours(s.commuteMonth) : "–";
    el.statYearly.textContent = money(s.yearly);
    el.statBaseHourly.textContent = money(v.hourly);

    persist();
  }

  function persist() {
    window.SavedState.save({
      weekly: el.weekly.value,
      hourly: el.hourly.value,
      monthly: el.monthly.value,
      days: el.days.value,
      order,
      commuteEnabled: el.commuteEnabled.checked,
      commuteMinutes: el.commuteMinutes.value,
      roundTrip: el.roundTrip.checked,
    });
  }

  function applyDefaults() {
    el.weekly.value = input(DEFAULTS.weekly);
    el.hourly.value = input(DEFAULTS.hourly);
    el.monthly.value = "";
    el.days.value = String(DEFAULTS.days);
    el.commuteEnabled.checked = false;
    el.commuteMinutes.value = "";
    el.roundTrip.checked = true;
    order = ["weekly", "hourly", "monthly"]; // Monatsgehalt wird berechnet
  }

  function restore() {
    const s = window.SavedState.load();
    if (!s) return applyDefaults();
    FIELDS.forEach((f) => (el[f].value = s[f] ?? ""));
    el.days.value = s.days ?? "5";
    if (Array.isArray(s.order) && s.order.length === 3) order = s.order;
    el.commuteEnabled.checked = !!s.commuteEnabled;
    el.commuteMinutes.value = s.commuteMinutes ?? "";
    el.roundTrip.checked = s.roundTrip ?? true;
  }

  /* ---------- Events ---------- */

  FIELDS.forEach((f) => {
    el[f].addEventListener("input", () => {
      // Bearbeitetes Feld nach vorne – das älteste wird berechnet
      order = [f, ...order.filter((x) => x !== f)];
      recompute({ flash: true });
      render();
    });
  });

  el.days.addEventListener("change", render);

  [el.commuteEnabled, el.roundTrip].forEach((c) => c.addEventListener("change", render));
  el.commuteMinutes.addEventListener("input", render);

  el.reset.addEventListener("click", () => {
    window.SavedState.clear();
    applyDefaults();
    recompute();
    render();
    el.weekly.focus();
  });

  /* ---------- Start ---------- */
  restore();
  recompute();
  render();
})();
