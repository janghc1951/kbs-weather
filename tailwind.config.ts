import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        kbs: {
          navy: "#0d1b3e",
          blue: "#1a3a6b",
          panel: "#13284d",
          high: "#ff8c1a",
          low: "#7ec8e3",
        },
      },
      fontFamily: {
        broadcast: [
          "'Pretendard'",
          "'Noto Sans KR'",
          "'Malgun Gothic'",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};

export default config;
