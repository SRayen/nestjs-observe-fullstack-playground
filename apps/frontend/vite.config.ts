import { defineConfig, loadEnv, type PluginOption } from "vite";
import react from "@vitejs/plugin-react";
import { observeSourceMaps } from "@nestjs/observe-browser/vite";

export default defineConfig(({ mode }) => {
  // Load local .env files for Vite's own config without exposing server-only secrets to the client.
  const env = loadEnv(mode, process.cwd(), "");
  const apiTarget = env.VITE_DEV_API_TARGET || "http://localhost:3000";
  const release =
    process.env.GITHUB_SHA ||
    env.VITE_APP_RELEASE ||
    "local";
  const hasUploadToken = Boolean(process.env.OBSERVE_UPLOAD_TOKEN || env.OBSERVE_UPLOAD_TOKEN);

  const plugins: PluginOption[] = [react()];
  if (hasUploadToken) {
    plugins.push(
      observeSourceMaps({
        release,
        deleteAfter: true,
        failOnError: false,
      }),
    );
  }

  return {
    plugins,
    define: {
      __APP_RELEASE__: JSON.stringify(release.slice(0, 64)),
    },
    build: {
      // Upload maps to Observe when a token is provided, then delete them from build output.
      sourcemap: hasUploadToken,
    },
    server: {
      port: 5173,
      strictPort: true,
      proxy: {
        "/api": {
          target: apiTarget,
          changeOrigin: true,
        },
      },
    },
  };
});
