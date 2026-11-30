// Locally synthesized piano-like tones; no external samples or network loading.
const engines = new WeakMap();
export function getQuizAudio(ref) {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return null;
  if (!ref.current || ref.current.state === 'closed') {
    const context = new AudioContext();
    const master = context.createGain();
    const compressor = context.createDynamicsCompressor();
    const highpass = context.createBiquadFilter();
    master.gain.value = 0.68;
    compressor.threshold.value = -16;
    compressor.knee.value = 18;
    compressor.ratio.value = 3;
    compressor.attack.value = 0.004;
    compressor.release.value = 0.18;
    highpass.type = 'highpass'; highpass.frequency.value = 28;
    master.connect(highpass); highpass.connect(compressor); compressor.connect(context.destination);
    const real = new Float32Array(9), imag = new Float32Array(9);
    [0, 0, 0.62, 0.31, 0.14, 0.075, 0.04, 0.02, 0.01].forEach((v, i) => { imag[i] = v; });
    engines.set(context, { master, wave: context.createPeriodicWave(real, imag), voices: new Set(), stopped: false });
    ref.current = context;
  }
  if (ref.current.state === 'suspended') ref.current.resume().catch(() => {});
  return ref.current;
}
export function releaseQuizAudio(ref) {
  const context = ref.current;
  ref.current = null;
  if (!context || context.state === 'closed') return;
  const engine = engines.get(context);
  if (engine) {
    engine.stopped = true;
    const now = context.currentTime;
    engine.master.gain.cancelScheduledValues(now);
    engine.master.gain.setValueAtTime(engine.master.gain.value, now);
    engine.master.gain.linearRampToValueAtTime(0, now + 0.015);
    for (const voice of engine.voices) for (const oscillator of voice.oscillators) {
      try { oscillator.stop(now + 0.018); } catch { /* already ended */ }
    }
  }
  window.setTimeout(() => { if (context.state !== 'closed') context.close().catch(() => {}); }, 24);
}
export function isQuizAudioStopped(context) { return context.state === 'closed' || engines.get(context)?.stopped; }
export function pianoTone(context, frequency, startTime, duration = 0.8, volume = 0.12) {
  const engine = engines.get(context);
  if (!engine || engine.stopped) return;
  const start = Math.max(context.currentTime + 0.002, startTime);
  const held = Math.max(0.08, duration);
  const end = start + held + 0.18;
  const overlap = [...engine.voices].filter(v => v.start < end && v.end > start).length;
  if (overlap >= 24) return; // Bound polyphony, including already scheduled voices.
  const output = context.createGain();
  const filter = context.createBiquadFilter();
  filter.type = 'lowpass'; filter.Q.value = 0.3;
  filter.frequency.setValueAtTime(Math.min(7200, frequency * 11), start);
  filter.frequency.exponentialRampToValueAtTime(Math.max(600, frequency * 3), start + Math.min(held, 0.75));
  filter.connect(output); output.connect(engine.master);
  const peak = Math.min(0.22, Math.max(0.001, volume));
  output.gain.setValueAtTime(0, start);
  output.gain.linearRampToValueAtTime(peak, start + 0.006);
  output.gain.exponentialRampToValueAtTime(peak * 0.32, start + Math.min(held * 0.55, 0.45));
  output.gain.exponentialRampToValueAtTime(peak * 0.10, start + held);
  output.gain.exponentialRampToValueAtTime(0.0001, end);
  const body = context.createOscillator(), strike = context.createOscillator();
  body.type = 'sine'; body.frequency.value = frequency;
  strike.setPeriodicWave(engine.wave); strike.frequency.value = frequency * 1.0005;
  const strikeGain = context.createGain();
  strikeGain.gain.setValueAtTime(0.5, start);
  strikeGain.gain.exponentialRampToValueAtTime(0.012, start + Math.min(held, 0.42));
  body.connect(filter); strike.connect(strikeGain); strikeGain.connect(filter);
  const voice = { start, end, oscillators: [body, strike] };
  engine.voices.add(voice);
  let ended = 0;
  for (const oscillator of voice.oscillators) {
    oscillator.onended = () => {
      oscillator.disconnect();
      if (++ended === 2) { output.disconnect(); filter.disconnect(); strikeGain.disconnect(); engine.voices.delete(voice); }
    };
    oscillator.start(start); oscillator.stop(end + 0.01);
  }
}
