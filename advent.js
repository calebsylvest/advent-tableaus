// Calendar rules shared by the calendar page and every scene: which doors are open, and preview mode.
//   ?preview=1          opens every door (or set preview: true in days.js)
//   ?today=2026-12-05   pretends it's that date, to check the lock
window.Advent = (() => {
  const A = window.ADVENT, q = new URLSearchParams(location.search);
  const preview = A.preview === true || q.get('preview') === '1';
  const forced = q.get('today');
  const today = forced && /^\d{4}-\d\d-\d\d$/.test(forced) ? new Date(forced + 'T12:00:00') : new Date();
  // keep only the switches that matter when following links between the calendar and the scenes
  const keep = new URLSearchParams();
  if (q.get('preview') === '1') keep.set('preview', '1');
  if (forced) keep.set('today', forced);
  const search = keep.toString() ? '?' + keep : '';
  const opensOn = day => new Date(A.year, 11, day); // local midnight on `day` December
  return {
    preview, today, search, opensOn,
    isOpen: day => preview || today >= opensOn(day),
    byDay: n => A.days.find(d => d.day === n) || null,
    byScene: id => A.days.find(d => d.scene === id) || null,
  };
})();
