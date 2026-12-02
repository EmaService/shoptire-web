import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          red:    "#E11D2E",
          redDark:"#B91524",
          yellow: "#FFD400",
          ink:    "#0F172A",
          canvas: "#F2F4F5",
          // compat con Buen Fin
          black:  "#0A0A0A",
          orange: "#E11D2E",
        },
      },
      borderRadius: { card: "28px" },
      boxShadow: {
        soft: "0 1px 2px rgba(15,23,42,.04), 0 8px 24px rgba(15,23,42,.06)",
        lift: "0 2px 4px rgba(15,23,42,.05), 0 16px 40px rgba(15,23,42,.10)",
      },
      fontFamily: {
        heading: ["var(--font-montserrat)", "sans-serif"],
        body:    ["var(--font-inter)",      "sans-serif"],
        mono:    ["var(--font-roboto-mono)","monospace"],
      },
    },
  },
  plugins: [],
};
export default config;
