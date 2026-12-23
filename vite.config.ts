import { mkdtemp, rmdir, unlink } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { build, defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

let mode: string;
let site: string | undefined;

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "sokoon-admin-dev-rewrite",
      configureServer(server) {
        server.middlewares.use((req, _res, next) => {
          const url = req.url?.split("?")[0] ?? "";
          if (url === "/admin" || url.startsWith("/admin/")) {
            if (!path.extname(url)) {
              req.url = "/admin.html";
            }
          }
          next();
        });
      },
      configurePreviewServer(server) {
        server.middlewares.use((req, _res, next) => {
          const url = req.url?.split("?")[0] ?? "";
          if (url === "/admin" || url.startsWith("/admin/")) {
            if (!path.extname(url)) {
              req.url = "/admin.html";
            }
          }
          next();
        });
      },
    },
    {
      name: "sokoon-sharing",
      configResolved(config) {
        mode = config.mode;
        site = config.env.VITE_SITE_URL;
      },
      transformIndexHtml(html, ctx) {
        if (ctx.filename.endsWith("admin.html")) return html;
        if (!site) return html;
        const origin = new URL(site).origin;
        return html
          .replace(/content="\/sokoon\/Sokoon-Primary\.png"/g, `content="${origin}/sokoon/Sokoon-Primary.png"`)
          .replace(
            "</head>",
            `<link rel="canonical" href="${origin}/" />
    <meta property="og:url" content="${origin}/" />
  </head>`
          );
      },
    },
    {
      name: "sokoon-prerender",
      apply: "build",
      enforce: "post",
      async transformIndexHtml(html, ctx) {
        // Only prerender the public landing page index.html — never admin.html!
        if (ctx.filename.endsWith("admin.html") || !html.includes('<div id="root" data-initial="ar"></div>')) {
          return html;
        }
        const dir = await mkdtemp(path.join(__dirname, ".ssr-"));
        const file = path.join(dir, "render.mjs");
        try {
          await build({
            configFile: false,
            mode,
            esbuild: { jsx: "automatic" },
            logLevel: "warn",
            build: {
              ssr: "src/prerender.tsx",
              outDir: dir,
              copyPublicDir: false,
              rollupOptions: { output: { inlineDynamicImports: true, entryFileNames: "render.mjs" } },
            },
          });
          const { render } = await import(pathToFileURL(file).href);
          // A single-page storefront can paint immediately with its base styles.
          html = html
            .replace(/<link rel="stylesheet"[^>]*href="\/([^"]+)"[^>]*>/g, (tag, name) => {
              const css = ctx.bundle?.[name];
              return css?.type === "asset" ? "<style>" + css.source + "</style>" : tag;
            })
            .replace('<script type="module"', '<script fetchpriority="low" type="module"');
          return html
            .replace('<div id="root" data-initial="ar"></div>', () => '<div id="root" data-initial="ar">' + render("ar") + '</div>')
            .replace('<template id="english-page"></template>', () => '<template id="english-page">' + render("en") + '</template>');
        } finally {
          await unlink(file).catch(() => {});
          await rmdir(dir);
        }
      },
    },
  ],
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, "index.html"),
        admin: path.resolve(__dirname, "admin.html"),
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
