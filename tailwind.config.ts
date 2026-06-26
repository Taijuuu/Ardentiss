import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: { 950: "#080C16", 900: "#0E1626", 800: "#1B2436", 700: "#334155", 600: "#475569" },
        cloud: { 50: "#F7F8FA", 100: "#F0F2F6", 200: "#E4E7EE", 300: "#D4D9E3" },
        brand: { 50: "#EEF2F7", 100: "#D9E1EC", 200: "#B2C2D6", 400: "#3D5F8A", 500: "#2C4C73", 600: "#1E3A5F", 700: "#162C49" },
        positive: { 50: "#ECFDF3", 100: "#D1FADF", 600: "#067647", 700: "#05603A" },
        warn: { 50: "#FFF7ED", 100: "#FFEDD5", 600: "#C2410C", 700: "#9A3412" },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Georgia", "Cambria", "serif"],
      },
      maxWidth: { container: "1180px" },
      borderRadius: { "4xl": "1rem" },
      boxShadow: {
        card: "0 1px 2px rgba(14,22,38,0.04), 0 1px 3px rgba(14,22,38,0.06)",
        "card-hover": "0 6px 16px -4px rgba(14,22,38,0.10), 0 2px 6px -2px rgba(14,22,38,0.06)",
      },
    },
  },
  plugins: [],
};

export default config;
