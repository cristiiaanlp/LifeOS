import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        // —— Fondos y textos (tinte leve azul oceánico) ——
        bg: {
          DEFAULT: "#0B0F17",
          elevated: "#0C1B25",   // leve tinte azul profundo
          card: "#142838",
        },
        ink: {
          DEFAULT: "#F9FAFB",
          muted: "#D1D5DB",
          dim: "#9CA3AF",
        },
        // —— Paleta Ocean Mint ——
        brand: {
          DEFAULT: "#06B6D4",    // cyan profundo (era azul eléctrico)
          hover: "#0891B2",
          glow: "rgba(6, 182, 212, 0.55)",
        },
        success: "#22F1B5",      // menta brillante (antes #10B981)
        xp: "#FBBF24",           // oro suave (antes naranja #F59E0B)
        danger: "#EF4444",
        // —— Acentos ——
        magenta: "#FB7185",      // coral (antes magenta hot)
        aurora:  "#10B981",      // verde esmeralda
        cyan:    "#22D3EE",      // cyan neón secundario
        violet:  "#A855F7",      // violeta (se mantiene)
        lime:    "#84CC16",
        line:  "rgba(255,255,255,0.06)",
        line2: "rgba(255,255,255,0.10)",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "monospace"],
      },
      boxShadow: {
        glow:           "0 0 40px rgba(6,182,212,0.55)",      // cyan
        "glow-magenta": "0 0 40px rgba(251,113,133,0.55)",     // coral
        "glow-xp":      "0 0 40px rgba(251,191,36,0.55)",      // oro suave
        "glow-success": "0 0 35px rgba(34,241,181,0.50)",      // menta
        "glow-aurora":  "0 0 40px rgba(16,185,129,0.50)",      // esmeralda
        card: "0 10px 30px rgba(0,0,0,0.45)",
        ring: "inset 0 1px 0 rgba(255,255,255,0.06)",
      },
      backgroundImage: {
        "grid-fade":
          "radial-gradient(circle at 50% 0%, rgba(59,130,246,0.18), transparent 60%)",
        "noise":
          "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.04 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
      },
      animation: {
        "shimmer": "shimmer 2.4s linear infinite",
        "pulse-glow": "pulseGlow 2.5s ease-in-out infinite",
        "float": "float 6s ease-in-out infinite",
        "rise": "rise 0.8s cubic-bezier(0.16,1,0.3,1) both",
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        pulseGlow: {
          "0%,100%": { boxShadow: "0 0 0 0 rgba(59,130,246,0.45)" },
          "50%": { boxShadow: "0 0 30px 8px rgba(59,130,246,0.25)" },
        },
        float: {
          "0%,100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
        rise: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
