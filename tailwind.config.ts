import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: { extend: { colors: { ink: "#111827", panel: "#171d2b", line: "#273244", mint: "#35d3a0" } } },
  plugins: []
};
export default config;
