import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./services/**/*.{ts,tsx}", "./store/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        graphite: "#121417",
        panel: "rgba(22, 24, 27, 0.72)",
        limevolt: "#B7FF4A",
        cyanvolt: "#3CE7FF",
        amberline: "#FFB65C"
      },
      boxShadow: {
        glow: "0 0 35px rgba(183, 255, 74, 0.18)",
        glass: "inset 0 1px 0 rgba(255,255,255,0.18), 0 24px 80px rgba(0,0,0,0.35)"
      }
    }
  },
  plugins: []
};

export default config;
