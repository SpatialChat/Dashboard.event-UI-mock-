import { defineConfig } from "vite";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const vendorFiles = {
  "/vendor/react-18.3.1.js": resolve("node_modules/react/umd/react.development.js"),
  "/vendor/react-dom-18.3.1.js": resolve("node_modules/react-dom/umd/react-dom.development.js"),
  "/vendor/babel-7.29.0.js": resolve("node_modules/@babel/standalone/babel.min.js"),
};

const localVendorPlugin = {
  name: "local-browser-runtime",
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const file = vendorFiles[req.url || ""];
      if (!file) return next();
      res.setHeader("Content-Type", "text/javascript; charset=utf-8");
      res.setHeader("Cache-Control", "no-cache");
      res.end(readFileSync(file));
    });
  },
  generateBundle() {
    Object.entries(vendorFiles).forEach(([url, file]) => {
      this.emitFile({ type: "asset", fileName: url.slice(1), source: readFileSync(file) });
    });
  },
};

export default defineConfig({
  plugins: [localVendorPlugin],
  server: { port: 8080, host: true },
  // Serve everything in /public as-is; .jsx files are loaded via in-browser Babel.
  publicDir: "public",
});
