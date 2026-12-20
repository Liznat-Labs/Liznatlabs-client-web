import type { Config } from "tailwindcss";

// Liznat Labs palette: cool off-black and off-white with a single violet accent.
// "cyan" and "indigo" are kept as aliases of the accent so older class names stay on-palette.
const config: Config = {
  content: ["./src/components/**/*.{ts,tsx}", "./src/app/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#F4F4F7",
        surface: "#EAEAEF",
        lilac: "#ECEAF7",
        ice: "#F4F4F7",
        mist: "#ECEAF7",
        brand: "#6D28D9",
        "brand-dk": "#4C1D95",
        "brand-lt": "#A78BFA",
        cyan: "#6D28D9",
        "cyan-dk": "#4C1D95",
        indigo: "#4C1D95",
        ink: "#0B0B10",
        "ink-soft": "#44444F",
        line: "#D3D3DC",
        night: "#07070B",
        "night-2": "#101018",
        danger: "#B42318",
        // Aliases used by the legal pages
        cream: "#0B0B10",
        accent: "#6D28D9",
        muted: "#44444F",
        bg: "#F4F4F7",
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
        wide: ["var(--font-wide)", "var(--font-geist-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "monospace"],
        fraunces: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
        geist: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
      },
      // One sharp, technical corner system for the whole site
      borderRadius: { card: "4px", md: "3px", lg: "4px", xl: "4px", "2xl": "6px", "3xl": "6px" },
      keyframes: {
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-12px)" } },
        marquee: { from: { transform: "translateX(0)" }, to: { transform: "translateX(-50%)" } },
        flow: { from: { strokeDashoffset: "24" }, to: { strokeDashoffset: "0" } },
        blink: { "0%,100%": { opacity: "1" }, "50%": { opacity: "0" } },
      },
      animation: {
        float: "float 7s ease-in-out infinite",
        marquee: "marquee 40s linear infinite",
        flow: "flow 1.2s linear infinite",
        blink: "blink 1.1s step-end infinite",
      },
    },
  },
  plugins: [],
};

export default config;
