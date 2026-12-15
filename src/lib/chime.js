let ctx = null;

function getContext() {
  if (ctx) return ctx;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  try {
    ctx = new AudioCtx();
  } catch {
    ctx = null;
  }
  return ctx;
}

/**
 * Browsers keep audio suspended until the user interacts with the page.
 * Call this from any tap/keypress so a later chime can actually play.
 */
export function unlockAudio() {
  const c = getContext();
  if (c && c.state === "suspended") c.resume().catch(() => {});
}

/**
 * A gentle three-note bell (A5 → C#6 → E6), generated with the Web Audio API.
 * Plays only once the page has had a tap or key press (unlockAudio created the
 * context then); creating an AudioContext without one makes the browser log
 * an autoplay warning and stay silent anyway.
 */
export function playChime() {
  const c = ctx;
  if (!c) return;
  if (c.state === "suspended") c.resume().catch(() => {});

  const start = c.currentTime + 0.05;
  [880, 1108.73, 1318.51].forEach((freq, i) => {
    const t = start + i * 0.18;
    const osc = c.createOscillator();
    const overtone = c.createOscillator();
    const gain = c.createGain();

    osc.type = "sine";
    osc.frequency.value = freq;
    overtone.type = "sine";
    overtone.frequency.value = freq * 2;

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.22, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);

    osc.connect(gain);
    overtone.connect(gain);
    gain.connect(c.destination);
    osc.start(t);
    overtone.start(t);
    osc.stop(t + 1.5);
    overtone.stop(t + 1.5);
  });
}
