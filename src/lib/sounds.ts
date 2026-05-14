// Web Audio synthesizer minimalista. Sin assets externos.
// Sonidos cortos, agradables, controlables vía toggle global.

let ctx: AudioContext | null = null;
let soundEnabled = true;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    } catch {
      return null;
    }
  }
  return ctx;
}

export function setSoundEnabled(on: boolean) {
  soundEnabled = on;
  if (typeof window !== "undefined") {
    localStorage.setItem("lifeos:sound", on ? "1" : "0");
  }
}

export function getSoundEnabled(): boolean {
  if (typeof window === "undefined") return true;
  const v = localStorage.getItem("lifeos:sound");
  if (v !== null) soundEnabled = v === "1";
  return soundEnabled;
}

function tone(freq: number, duration: number, type: OscillatorType = "sine", vol = 0.18) {
  const c = getCtx();
  if (!c) return;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.value = 0;
  gain.gain.linearRampToValueAtTime(vol, c.currentTime + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start();
  osc.stop(c.currentTime + duration + 0.02);
}

function chord(freqs: number[], duration: number, vol = 0.14) {
  for (const f of freqs) tone(f, duration, "sine", vol);
}

export function playCheckin() {
  if (!soundEnabled || !getSoundEnabled()) return;
  // Sube dos notas: clean confirmación
  tone(660, 0.08, "triangle", 0.18);
  setTimeout(() => tone(880, 0.12, "triangle", 0.18), 60);
}

export function playCritical() {
  if (!soundEnabled || !getSoundEnabled()) return;
  // Triada brillante + sparkle alto
  chord([880, 1108, 1318], 0.18, 0.15);
  setTimeout(() => tone(1760, 0.12, "sine", 0.12), 80);
}

export function playLevelUp() {
  if (!soundEnabled || !getSoundEnabled()) return;
  // Arpegio ascendente
  const notes = [523, 659, 784, 1047];
  notes.forEach((f, i) => setTimeout(() => tone(f, 0.16, "triangle", 0.18), i * 80));
  setTimeout(() => chord([1047, 1319], 0.4, 0.12), 380);
}

export function playGoal() {
  if (!soundEnabled || !getSoundEnabled()) return;
  // Fanfarria corta
  tone(523, 0.12, "triangle", 0.18);
  setTimeout(() => tone(659, 0.12, "triangle", 0.18), 100);
  setTimeout(() => chord([784, 1047], 0.35, 0.16), 200);
}

export function playError() {
  if (!soundEnabled || !getSoundEnabled()) return;
  tone(220, 0.18, "sawtooth", 0.12);
}
