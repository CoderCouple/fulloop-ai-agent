/** @type {import('tailwindcss').Config} */
import { colors } from "./colors";

export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors,
      keyframes: {
        blinkingBg: {
          "0%, 100%": { backgroundColor: "#df463b" },
          "50%": { backgroundColor: "#fee2e2" },
        },
      },
      animation: {
        blinkingBg: "blinkingBg 2s ease-in-out infinite",
      },
    },
  },
  plugins: [
    require('tailwind-scrollbar'),
    require('tailwind-scrollbar-hide'),
  ],
};
