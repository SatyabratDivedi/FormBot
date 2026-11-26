import {cwd} from "node:process";
import {defineConfig, loadEnv} from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({mode}) => {
  const {FORMBOT_API_TARGET} = loadEnv(mode, cwd(), "FORMBOT_");
  return {
    plugins: [react()],
    server: {
      port: 5173,
      strictPort: true,
      proxy: {
        "/api": {target: FORMBOT_API_TARGET || "http://127.0.0.1:3000"},
      },
    },
  };
});
