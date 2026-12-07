/**
 * Reine Rechenlogik – kein DOM-Zugriff.
 */
window.Calculator = (function () {
  /** Durchschnittliche Arbeitstage pro Monat bei einer 5-Tage-Woche */
  const WORKDAYS_PER_MONTH_5D = 21.67;

  const valid = (n) => Number.isFinite(n) && n > 0;

  /** Arbeitstage pro Monat, abhängig von den Arbeitstagen pro Woche */
  function workdaysPerMonth(daysPerWeek) {
    return (WORKDAYS_PER_MONTH_5D * daysPerWeek) / 5;
  }

  /** Arbeitsstunden pro Monat aus Wochenstunden */
  function monthlyHours(weekly) {
    return (weekly * WORKDAYS_PER_MONTH_5D) / 5;
  }

  /**
   * Berechnet den fehlenden Wert aus den beiden anderen.
   * @param {"weekly"|"hourly"|"monthly"} target
   * @param {{weekly:number, hourly:number, monthly:number}} v
   * @returns {number} NaN, wenn nicht berechenbar
   */
  function solve(target, v) {
    switch (target) {
      case "monthly":
        return valid(v.weekly) && valid(v.hourly) ? v.hourly * monthlyHours(v.weekly) : NaN;
      case "hourly":
        return valid(v.weekly) && valid(v.monthly) ? v.monthly / monthlyHours(v.weekly) : NaN;
      case "weekly":
        return valid(v.hourly) && valid(v.monthly)
          ? (v.monthly / v.hourly / WORKDAYS_PER_MONTH_5D) * 5
          : NaN;
      default:
        return NaN;
    }
  }

  /**
   * Komplette Auswertung inkl. Anfahrt.
   * Monatsgehalt und Arbeitsstunden bleiben gleich – die Fahrtzeit
   * erhöht nur die "investierte" Zeit, wodurch der effektive Stundenlohn sinkt.
   */
  function summary({ weekly, hourly, monthly, daysPerWeek, commute }) {
    const wdMonth = workdaysPerMonth(daysPerWeek);
    const mHours = valid(weekly) ? monthlyHours(weekly) : NaN;
    const dailyHours = valid(weekly) ? weekly / daysPerWeek : NaN;

    const commuteActive = commute.enabled && valid(commute.minutes);
    const commuteDaily = commuteActive ? (commute.minutes * (commute.roundTrip ? 2 : 1)) / 60 : 0;
    const commuteMonth = commuteDaily * wdMonth;

    const effectiveHourly =
      valid(monthly) && valid(mHours) ? monthly / (mHours + commuteMonth) : NaN;

    const lossPercent =
      valid(hourly) && valid(effectiveHourly) ? (1 - effectiveHourly / hourly) * 100 : 0;

    return {
      commuteActive,
      dailyHours,
      dailyWithCommute: dailyHours + commuteDaily,
      monthlyHours: mHours,
      commuteDaily,
      commuteMonth,
      yearly: valid(monthly) ? monthly * 12 : NaN,
      baseHourly: hourly,
      effectiveHourly,
      lossPercent,
    };
  }

  return { WORKDAYS_PER_MONTH_5D, solve, summary };
})();
