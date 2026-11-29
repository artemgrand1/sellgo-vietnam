import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" и обычный (не module) скрипт: собранный dist/index.html открывается двойным кликом (file://)
// и работает на любом статическом хостинге. JS вынесен в отдельный файл, чтобы HTML и главная картинка грузились первыми.
export default defineConfig(({ isSsrBuild }) => ({
  base: "./",
  plugins: [
    react(),
    {
      name: "classic-script",
      apply: "build",
      transformIndexHtml: {
        order: "post",
        handler(html) {
          return html.replace(/<script type="module" crossorigin src="([^"]+)"><\/script>/, '<script defer src="$1"></script>').replace(/ crossorigin href=/g, " href=");
        },
      },
    },
  ],
  build: {
    target: "es2020",
    modulePreload: false,
    cssCodeSplit: false,
    rollupOptions: isSsrBuild ? {} : { output: { format: "iife", inlineDynamicImports: true } },
  },
}));
