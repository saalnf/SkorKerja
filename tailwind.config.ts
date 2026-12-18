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
        primary: {
          DEFAULT: "#2563EB",
          50: "#EFF6FF",
          100: "#DBEAFE",
          200: "#BFDBFE",
          500: "#3B82F6",
          600: "#2563EB",
          700: "#1D4ED8",
        },
        navy: {
          DEFAULT: "#17345C",
          dark: "#0F2442",
          light: "#1E4273",
        },
        surface: {
          DEFAULT: "#FFFFFF",
          muted: "#F8FAFC",
          blue: "#EFF6FF",
          soft: "#DBEAFE",
        },
      },
      fontFamily: {
        sans: ["var(--font-plus-jakarta)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 4px 20px -2px rgba(23, 52, 92, 0.06)",
        "card-hover": "0 8px 28px -4px rgba(37, 99, 235, 0.12)",
      },
    },
  },
  plugins: [],
};

export default config;
