import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        game: {
          bg: "#13112A",
          panel: "rgba(30, 27, 75, 0.6)",
          btnStart: "#FACC15",
          btnAction: "#7C3AED",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
