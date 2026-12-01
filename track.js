// Analytics events, sent only through a GA4 tag the page already has. Advent never loads GA itself: the portfolio
// (calebsylvest.com/experiments/advent-tableaus/) injects its gtag tag into the pages it proxies, and on GitHub
// Pages or locally there is none, so this does nothing. No cookies or storage of its own and no personal data:
// only the event's name and a few plain params (the day, a title, a link). The events are listed in SCENES.md
// (Part 3, "Analytics events"). Load before calendar.js or tableau.js.
//   AdventTrack(name, params)        sends the event when window.gtag exists
//   AdventTrack.once(name, params)   sends it at most once per page view
window.AdventTrack = (() => {
  const sent = new Set();
  const track = (name, params) => {
    try {
      if (typeof window.gtag === 'function') window.gtag('event', name, params || {});
    } catch (e) { /* analytics never breaks the page */ }
  };
  track.once = (name, params) => {
    if (sent.has(name)) return;
    sent.add(name);
    track(name, params);
  };
  return track;
})();
