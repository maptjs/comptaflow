/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "var(--ink)",
        inksoft: "var(--ink-soft)",
        inkfaint: "var(--ink-faint)",
        paper: "var(--paper)",
        paperraised: "var(--paper-raised)",
        paperline: "var(--paper-line)",
        green: "var(--green)",
        greensoft: "var(--green-soft)",
        red: "var(--red)",
        redsoft: "var(--red-soft)",
        ochre: "var(--ochre)",
        ochresoft: "var(--ochre-soft)"
      },
      fontFamily: {
        display: ["Archivo", "sans-serif"],
        sans: ["Inter", "sans-serif"],
        mono: ["IBM Plex Mono", "monospace"]
      },
      borderRadius: {
        DEFAULT: "10px"
      }
    }
  },
  plugins: []
};
