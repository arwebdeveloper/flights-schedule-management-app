/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#111827",
        runway: "#e7f0ea",
        radar: "#0f766e",
        signal: "#f59e0b",
      },
      boxShadow: {
        panel: "0 12px 34px rgba(15, 23, 42, 0.08)",
      },
    },
  },
  plugins: [],
};
