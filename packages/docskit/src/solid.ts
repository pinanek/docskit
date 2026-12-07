import { dirname, isAbsolute, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import solid from "@solidjs/vite-plugin";
import { prerender } from "prerender-crawler/vite";
import { defineConfig, searchForWorkspaceRoot, type UserConfig } from "vite";
import { withBasePath } from "./config.js";
import { discoveryPlugin } from "./plugins/discovery.js";
import { footerIconModule } from "./plugins/footer-icons.js";
import { markdownPlugin } from "./plugins/markdown.js";
import { readDocumentSources } from "./lib/document-sources.js";
import { writeRuntimeRoutes } from "./lib/runtime-routes.js";
import type { DiscoveryOptions } from "./lib/discovery.js";

interface RuntimeOptions extends DiscoveryOptions {
  projectRoot: string;
  runtime: string;
  routes: string[];
}

const solidJsxPackages = ["@pinanek/docskit", "@kobalte/core", "@lucide/solid"];

export function defineSiteConfig({
  config,
  projectRoot,
  runtime,
  contentRoot,
  routes,
}: RuntimeOptions): UserConfig {
  const fromPackage = (path: string) => fileURLToPath(new URL(path, import.meta.url));
  const customStyles = (config.styles ?? []).map((path) => resolve(projectRoot, path));
  const stylesId = "\0docskit:styles";
  const iconsId = "\0docskit:footer-icons";

  return defineConfig({
    base: config.basePath,
    css: { transformer: "lightningcss", lightningcss: { drafts: { customMedia: true } } },
    resolve: {
      dedupe: ["solid-js", "@solidjs/web", "@solidjs/router"],
      alias: {
        "virtual:docskit/config": resolve(projectRoot, "docskit.config.ts"),
        "virtual:docskit/content": resolve(runtime, "src/content.ts"),
        "virtual:docskit/routes": resolve(runtime, "src/routes.tsx"),
        "virtual:docskit/homepage": config.homepage
          ? resolve(projectRoot, config.homepage)
          : fromPackage("./homepage.jsx"),
        "virtual:docskit/components": config.components
          ? resolve(projectRoot, config.components)
          : fromPackage("./overrides.js"),
        "virtual:docskit/math-styles": fromPackage("./mdx/math-styles.jsx"),
      },
    },
    // These packages ship JSX that must go through the Solid compiler in dev too.
    optimizeDeps: { exclude: solidJsxPackages },
    ssr: { noExternal: solidJsxPackages },
    server: {
      watch: { ignored: ["**/.docskit/tasks/**"] },
      fs: {
        allow: [
          searchForWorkspaceRoot(projectRoot),
          fromPackage("../"),
          ...[
            "@fontsource-variable/hanken-grotesk",
            "@fontsource-variable/jetbrains-mono",
            "katex",
          ].map((name) => dirname(fileURLToPath(import.meta.resolve(name)))),
        ],
      },
    },
    define: {
      "process.env.DOCS_BASE_PATH": JSON.stringify(process.env.DOCS_BASE_PATH) ?? "undefined",
      "process.env.DOCS_SITE_URL": JSON.stringify(process.env.DOCS_SITE_URL) ?? "undefined",
    },
    plugins: [
      { ...markdownPlugin(), enforce: "pre" },
      solid({
        start: { renderMode: "async" },
        ssr: true,
        extensions: [".md", ".mdx"],
      }),
      prerender({
        mode: "static",
        crawlLinks: false,
        pages: routes.map((route) => ({
          path: withBasePath(route, config.basePath),
          filename: route === "/404/" ? "404.html" : `${route.slice(1)}index.html`,
        })),
      }),
      discoveryPlugin({ config, contentRoot }),
      {
        name: "docskit-bindings",
        async configureServer(server) {
          const updateRoutes = async () => {
            const { sources } = await readDocumentSources(contentRoot);
            await writeRuntimeRoutes(projectRoot, runtime, config.pages, sources);
          };
          server.watcher.add(contentRoot);

          let pendingUpdate = Promise.resolve();
          const onChange = (file: string) => {
            const path = relative(contentRoot, file);
            if (path.startsWith("../") || isAbsolute(path) || !/\.mdx?$/.test(path)) return;
            pendingUpdate = pendingUpdate.then(updateRoutes).catch((error: unknown) => {
              server.config.logger.error(error instanceof Error ? error.message : String(error));
            });
          };
          server.watcher.on("add", onChange).on("unlink", onChange);
        },
        resolveId(id) {
          if (id === "virtual:docskit/styles") return stylesId;
          if (id === "virtual:docskit/footer-icons") return iconsId;
        },
        load(id) {
          if (id === iconsId) return footerIconModule(config.footerLinks);
          if (id === stylesId) {
            return (
              customStyles.map((path) => `import ${JSON.stringify(path)};`).join("\n") ||
              "export {};"
            );
          }
        },
      },
    ],
  });
}
