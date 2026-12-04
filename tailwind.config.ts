import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: "#101D3A",
          light: "#1B2E59",
        },
        primary: {
          DEFAULT: "#2563EB",
          electric: "#3B82F6",
          soft: "#EFF6FF",
        },
        surface: "#FFFFFF",
        background: "#F7F9FC",
        ink: {
          DEFAULT: "#172033",
          muted: "#64748B",
        },
        border: "#E2E8F0",
        success: "#16A34A",
        warning: "#F59E0B",
        danger: "#DC2626",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "var(--font-oriya)", "system-ui", "sans-serif"],
        oriya: ["var(--font-oriya)", "var(--font-inter)", "sans-serif"],
      },
      borderRadius: {
        card: "16px",
        input: "12px",
      },
      boxShadow: {
        soft: "0 4px 20px -2px rgba(16, 29, 58, 0.06)",
        card: "0 2px 12px rgba(16, 29, 58, 0.05)",
        capsule: "0 10px 30px -5px rgba(16, 29, 58, 0.12)",
      },
    },
  },
  plugins: [],
};

export default config;
