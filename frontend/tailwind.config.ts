import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        indigo: {
          DEFAULT: "#4338CA",
          deep: "#312E81",
          soft: "#EEF2FF",
        },
        amber: {
          DEFAULT: "#F5A623",
        },
        ink: "#171717",
        slate: {
          DEFAULT: "#64748B",
          light: "#94A3B8",
        },
        line: "#E5E7EB",
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        sans: ["Inter", "sans-serif"],
        mono: ["'IBM Plex Mono'", "monospace"],
      },
      borderRadius: {
        card: "12px",
      },
    },
  },
  plugins: [],
};
export default config;
