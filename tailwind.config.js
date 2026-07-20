/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        base: "#10141A",
        surface: "#171C24",
        surface2: "#1E2530",
        line: "#2A323F",
        ink: "#E7EAEE",
        dim: "#8993A3",
        teal: "#2FD4C0",
        amber: "#F0A868",
        coral: "#F0665C",
      },
      fontFamily: {
        display: ["Space Grotesk", "sans-serif"],
        body: ["Inter", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
    },
  },
  plugins: [],
};
