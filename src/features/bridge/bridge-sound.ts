// The bridge lights' sounds, synthesised: no audio files, no autoplay.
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

/** A relay click: higher for the high bits, brighter when the lamp comes on. */
export function playLamp(value: number, on: boolean) {
  const ac = audio();
  if (!ac) return;
  const at = ac.currentTime;
  const freq = 180 + value * 34 + (on ? 120 : 0);
  const gain = ac.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(on ? 0.035 : 0.022, at + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.09);
  gain.connect(ac.destination);

  const osc = ac.createOscillator();
  osc.type = on ? "triangle" : "square";
  osc.frequency.setValueAtTime(freq, at);
  osc.frequency.exponentialRampToValueAtTime(freq * (on ? 1.18 : 0.9), at + 0.08);
  osc.connect(gain);
  osc.start(at);
  osc.stop(at + 0.1);
}

/** The span lights: a warm three-note chime, like bulbs coming on one after another down the wire. */
export function playSpanLit() {
  const ac = audio();
  if (!ac) return;
  const at = ac.currentTime;

  const warm = ac.createBiquadFilter();
  warm.type = "lowpass";
  warm.frequency.setValueAtTime(2600, at);
  warm.frequency.exponentialRampToValueAtTime(1400, at + 1.6);
  warm.Q.setValueAtTime(0.4, at);
  warm.connect(ac.destination);

  [392, 523.25, 659.25].forEach((freq, index) => {
    const start = at + index * 0.12;
    const end = start + 1.5;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.03, start + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);
    gain.connect(warm);

    [1, 2].forEach((partial) => {
      const osc = ac.createOscillator();
      osc.type = partial === 1 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq * partial, start);
      osc.connect(gain);
      osc.start(start);
      osc.stop(end + 0.01);
    });
  });
}
