import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path"; // Ensure path is imported

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      { find: "@src", replacement: "/src" },
      { find: "@assets", replacement: path.resolve(__dirname, "public/assets") }, // Corrected this line
    ],
  },
});