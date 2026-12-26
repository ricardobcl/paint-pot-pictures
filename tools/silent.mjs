// A voice that says nothing, for every browser these tools open. --mute-audio only mutes what the page plays: words
// given to speechSynthesis go to the Mac's own voice, which speaks them aloud anyway. This one takes as long as a real
// voice, one thing at a time, and sends the same events, so a game that waits for its words still waits.
//   await send('Page.addScriptToEvaluateOnNewDocument', { source: SILENT });   before the first page opens
function silent() {
  const s = window.speechSynthesis;
  if (!s || s.silent) return;
  const line = [];
  let now = null, timer = 0;
  const tell = (u, type, more) => { const e = new Event(type); Object.assign(e, { utterance: u, charIndex: 0, elapsedTime: 0 }, more); u.dispatchEvent(e); };
  const next = () => {
    now = line.shift() || null;
    if (!now) return;
    const u = now;
    timer = setTimeout(() => {
      tell(u, 'start');
      if (now === u) timer = setTimeout(() => { now = null; tell(u, 'end'); if (!now) next(); }, u.text ? 200 + (u.text.length * 65) / (u.rate || 1) : 0);
    }, 20);
  };
  s.silent = true;
  s.speak = (u) => { line.push(u); if (!now) next(); };
  s.cancel = () => {
    clearTimeout(timer);
    const cut = now ? [now, ...line] : [...line];
    now = null;
    line.length = 0;
    cut.forEach((u, i) => setTimeout(() => tell(u, 'error', { error: i ? 'canceled' : 'interrupted' }), 0));
  };
  Object.defineProperty(s, 'speaking', { get: () => !!now, configurable: true });
  Object.defineProperty(s, 'pending', { get: () => line.length > 0, configurable: true });
}
export const SILENT = `(${silent})();`;
