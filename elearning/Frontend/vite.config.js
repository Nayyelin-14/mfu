// File: ./elearning/Frontend/vite.config.js

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { fileURLToPath } from "url"; // ✅ สำหรับ ESM
import { dirname } from "path";

// ✅ สร้าง __dirname แบบที่ใช้ใน ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export default defineConfig({
  // base: "/elearning/", // ✅ สำคัญสำหรับ production
  base: "/", // ✅ สำคัญสำหรับ production
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"), // ✅ ใช้ __dirname ที่เราสร้างเอง
    },
  },
  optimizeDeps: {
    exclude: ["i18next", "react-i18next"],
    include: ["void-elements"],
  },
});
