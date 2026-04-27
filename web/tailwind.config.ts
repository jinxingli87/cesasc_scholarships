import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          50: "#f6f7fb",
          100: "#eceef5",
          200: "#d4d8e8",
          300: "#aab2cc",
          400: "#7783a8",
          500: "#525e85",
          600: "#3c466a",
          700: "#2c3554",
          800: "#1d2440",
          900: "#0f1530",
        },
        crimson: {
          50: "#fdf2f4",
          100: "#fae6ea",
          200: "#f4ccd4",
          300: "#eba3b1",
          400: "#dc6b80",
          500: "#c93f59",
          600: "#a81f3f",
          700: "#86182f",
          800: "#5e1124",
          900: "#3d0a18",
        },
        gold: {
          50: "#fdf9ef",
          100: "#faf0d4",
          200: "#f3deab",
          300: "#ebc77a",
          400: "#e1ad4b",
          500: "#cc8e2a",
          600: "#a76e1c",
          700: "#7d501a",
          800: "#553617",
          900: "#332010",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "ui-sans-serif", "system-ui"],
        serif: [
          "var(--font-fraunces)",
          "ui-serif",
          "Georgia",
          "Cambria",
          "serif",
        ],
      },
      backgroundImage: {
        "ink-radial":
          "radial-gradient(circle at 20% 0%, rgba(168, 31, 63, 0.18), transparent 45%), radial-gradient(circle at 80% 20%, rgba(204, 142, 42, 0.18), transparent 50%), radial-gradient(circle at 50% 100%, rgba(82, 94, 133, 0.22), transparent 55%)",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(15, 21, 48, 0.04), 0 8px 24px rgba(15, 21, 48, 0.06)",
        lift: "0 1px 2px rgba(15, 21, 48, 0.06), 0 18px 40px rgba(15, 21, 48, 0.10)",
      },
    },
  },
  plugins: [],
};
export default config;
