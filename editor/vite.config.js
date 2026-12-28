import dutch from './dutch.js';
import { defineConfig } from "vite";
export default defineConfig({
  plugins: [dutch()],
  base: "./",
  test: { include: ["tests/**/*.test.js", "lib/**/*.test.ts"] },
});
