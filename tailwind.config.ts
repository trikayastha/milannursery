import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        leaf: {
          50: "#f3f8f4",
          100: "#e3efe6",
          200: "#c5dec9",
          300: "#9bc4a3",
          400: "#6ba377",
          500: "#47865a",
          600: "#346b45",
          700: "#2a5538",
          800: "#23442e",
          900: "#1d3827",
          950: "#0f1f15",
        },
        cream: {
          50: "#fbfaf7",
          100: "#f5f2ea",
          200: "#ebe4d4",
        },
        soil: {
          700: "#3d3429",
          800: "#2c241c",
          900: "#1a1510",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 12px 40px -20px rgba(15, 31, 21, 0.35)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "scale-soft": {
          "0%": { opacity: "0", transform: "scale(1.04)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.7s ease-out both",
        "fade-in": "fade-in 0.5s ease-out both",
        "scale-soft": "scale-soft 1.1s ease-out both",
      },
    },
  },
  plugins: [],
};

export default config;
