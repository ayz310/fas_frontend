/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      animation: {
        "custom-spin": "spin 0.9s  infinite",
      },
    },
  },
  plugins: [],
};
