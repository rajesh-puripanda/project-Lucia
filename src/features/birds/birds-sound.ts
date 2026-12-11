// The flock's two sounds, synthesised on the spot: no audio files, no autoplay.
// Both run only from a click, so the browser's gesture rules are happy.

let context: AudioContext | null = null;

function audio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    const Ctor =
      window.AudioContext ??
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    if (!context || context.state === "closed") context = new Ctor();
    if (context.state === "suspended") void context.resume();
    return context;
  } catch {
    // A blocked or broken context must never break the egg.
    return null;
  }
}

/** A quick two-note chirp; each bird sings a little higher than the last. */
export function playBirdCatch(index: number) {
  const ac = audio();
  if (!ac) return;
  const at = ac.currentTime;
  const base = 880 + index * 90;
  [1, 1.32].forEach((ratio, note) => {
    const start = at + note * 0.07;
    const end = start + 0.09;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.03, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);
    gain.connect(ac.destination);
    const osc = ac.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(base * ratio, start);
    osc.frequency.exponentialRampToValueAtTime(base * ratio * 1.18, end - 0.01);
    osc.connect(gain);
    osc.start(start);
    osc.stop(end + 0.01);
  });
}

/** Five notes up the scale: the flock has finished the word. */
export function playFlockComplete() {
  const ac = audio();
  if (!ac) return;
  const at = ac.currentTime;
  [523.25, 659.25, 783.99, 987.77, 1318.5].forEach((freq, index) => {
    const start = at + index * 0.09;
    const end = start + 0.26;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.022, start + 0.02);
    gain.gain.setValueAtTime(0.022, end - 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);
    gain.connect(ac.destination);
    const osc = ac.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, start);
    osc.connect(gain);
    osc.start(start);
    osc.stop(end + 0.01);
  });
}
