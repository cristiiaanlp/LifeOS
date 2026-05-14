// Canvas confetti minimalista, sin dependencias.
// Lanza un burst desde el centro inferior con colores LifeOS.

const COLORS = ["#F59E0B", "#FF2E9F", "#3B82F6", "#22F1B5", "#A855F7", "#22D3EE"];

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rot: number;
  vr: number;
  life: number;
}

let canvas: HTMLCanvasElement | null = null;

function ensureCanvas() {
  if (typeof window === "undefined") return null;
  if (canvas && document.body.contains(canvas)) return canvas;
  canvas = document.createElement("canvas");
  canvas.style.position = "fixed";
  canvas.style.inset = "0";
  canvas.style.pointerEvents = "none";
  canvas.style.zIndex = "9999";
  document.body.appendChild(canvas);
  function resize() {
    if (!canvas) return;
    canvas.width = window.innerWidth * devicePixelRatio;
    canvas.height = window.innerHeight * devicePixelRatio;
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";
  }
  resize();
  window.addEventListener("resize", resize);
  return canvas;
}

export function fireConfetti(opts?: { count?: number; origin?: "top" | "center" | "bottom" }) {
  const c = ensureCanvas();
  if (!c) return;
  const ctx = c.getContext("2d");
  if (!ctx) return;

  const count = opts?.count ?? 90;
  const w = c.width;
  const h = c.height;
  const cx = w / 2;
  const cy = opts?.origin === "top" ? h * 0.15 : opts?.origin === "bottom" ? h * 0.9 : h / 2;

  const particles: Particle[] = [];
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = (4 + Math.random() * 9) * devicePixelRatio;
    particles.push({
      x: cx,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 6 * devicePixelRatio,
      size: (4 + Math.random() * 6) * devicePixelRatio,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.3,
      life: 1,
    });
  }

  const gravity = 0.35 * devicePixelRatio;
  const drag = 0.985;

  let running = true;
  function frame() {
    if (!running || !ctx || !c) return;
    ctx.clearRect(0, 0, c.width, c.height);
    let alive = 0;
    for (const p of particles) {
      if (p.life <= 0) continue;
      alive++;
      p.vx *= drag;
      p.vy = p.vy * drag + gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      p.life -= 0.012;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.4);
      ctx.restore();
    }
    if (alive === 0) {
      running = false;
      ctx.clearRect(0, 0, c.width, c.height);
      return;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
