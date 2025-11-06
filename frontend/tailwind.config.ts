import type { Config } from "tailwindcss";

export default {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: "#0B6E4F",
        warn: "#FF8A3D",
        alert: "#E53935",
        deepblue: "#0B1F3A",
      }
    },
  },
  plugins: [],
} satisfies Config;


