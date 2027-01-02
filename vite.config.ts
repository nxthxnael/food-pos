import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import tailwindcss from "@tailwindcss/vite";

// Limits what a bad dependency could do with the records and daraja keys: no outside scripts,
// and no requests except to the relay. Build only, because the dev server needs inline scripts.
let relayUrl = "";
const contentPolicy: Plugin = {
  name: "content-policy",
  apply: "build",
  configResolved: ({ env }) => {
    relayUrl = env.VITE_RELAY_URL ?? "";
  },
  transformIndexHtml: () => [
    {
      tag: "meta",
      injectTo: "head-prepend",
      attrs: {
        "http-equiv": "Content-Security-Policy",
        content: [
          "default-src 'self'",
          "style-src 'self' 'unsafe-inline'",
          "img-src 'self' data:",
          `connect-src 'self' ${relayUrl}`.trim(),
          "object-src 'none'",
          "base-uri 'none'",
          "form-action 'self'",
        ].join("; "),
      },
    },
  ],
};

export default defineConfig({
  base: "./", // lets the app be hosted in a subfolder
  plugins: [react(), tailwindcss(), contentPolicy],
  build: {
    target: "esnext",
    outDir: "build",
  },
  server: {
    port: 3000,
    open: true,
  },
});
