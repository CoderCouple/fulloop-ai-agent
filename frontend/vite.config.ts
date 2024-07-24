import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path"; // Ensure path is imported
import dotenv from "dotenv";

dotenv.config();

// https://vitejs.dev/config/
export default defineConfig({
  define: {
    __APP_ENV__: process.env.VITE_VERCEL_ENV,
    "process.env": process.env,
  },
  plugins: [react()],
  resolve: {
    alias: [
      { find: "@src", replacement: "/src" },
      {
        find: "@assets",
        replacement: path.resolve(__dirname, "public/assets"),
      }, // Corrected this line
    ],
  },
});
