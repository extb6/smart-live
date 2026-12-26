import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#03110f",
          900: "#051915",
          850: "#07201b",
          800: "#0a2b24",
          750: "#0e362d",
          700: "#13463a",
        },
        brand: {
          DEFAULT: "#10d98c",
          bright: "#34f0a8",
          cyan: "#22d3ee",
          deep: "#058f61",
        },
        up: "#10d98c",
        down: "#ff6b7a",
        vx: {
          bg: "#03110f",
          card: "#07201b",
          border: "#16483c",
          muted: "#0a2b24",
          mutedfg: "#86b5a8",
          primary: "#10d98c",
          accent: "#22d3ee",
        },
        neon: {
          violet: "#0ea5e9",
          cyan: "#22d3ee",
          lime: "#34f0a8",
          pink: "#f472b6",
          amber: "#fbbf24",
          red: "#fb7185",
        },
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "monospace"],
      },
      boxShadow: {
        glow: "0 0 60px -15px rgba(16, 217, 140, 0.45)",
        panel: "0 24px 80px -30px rgba(0, 0, 0, 0.8)",
        "neon-violet": "0 0 24px rgba(14,165,233,.35), 0 0 64px rgba(14,165,233,.12)",
        "neon-cyan": "0 0 24px rgba(34,211,238,.3), 0 0 64px rgba(34,211,238,.1)",
        "neon-lime": "0 0 24px rgba(52,240,168,.25)",
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        float: {
          "0%,100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
        pulseSoft: {
          "0%,100%": { opacity: "0.55" },
          "50%": { opacity: "1" },
        },
        pulseGlow: {
          "0%,100%": { opacity: "0.65" },
          "50%": { opacity: "1" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        marquee: "marquee 44s linear infinite",
        float: "float 8s ease-in-out infinite",
        "pulse-soft": "pulseSoft 2.4s ease-in-out infinite",
        "pulse-glow": "pulseGlow 3.2s ease-in-out infinite",
        shimmer: "shimmer 2.6s linear infinite",
      },
    },
  },
  plugins: [],
};
export default config;
