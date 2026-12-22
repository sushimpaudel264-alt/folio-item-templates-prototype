import globalData from "@csstools/postcss-global-data";
import path from "node:path";
import type { AcceptedPlugin } from "postcss";
import customMedia from "postcss-custom-media";
import { transformWithOxc, type Plugin } from "vite";

/**
 * Lets Vite build @folio/stripes-components, which ships source written for FOLIO's webpack setup:
 * JSX in .js files, CSS modules in plain .css files, webpack's require.context for icons and a
 * webpack loader string for the rich-text editor's styles (the editor is not used here).
 */
const FOLIO = /[\\/]node_modules[\\/]@folio[\\/]/;
const MODULE_SUFFIX = "?stripes.module.css";
const EMPTY = "\0stripes-empty";
export const STRIPES_VARIABLES = path.resolve("node_modules/@folio/stripes-components/lib/variables.css");

const ICONS = `const raw = import.meta.glob("./icons/*.svg", { eager: true, query: "?raw", import: "default" });
  icons = Object.fromEntries(Object.entries(raw).map(([file, svg]) => {
    const inner = svg.replace(/^[\\s\\S]*?<svg[^>]*>/, "").replace(/<\\/svg>\\s*$/, "");
    const viewBox = (svg.match(/viewBox="([^"]+)"/) || [])[1] || "0 0 32 32";
    const Svg = (props) => React.createElement("svg", { viewBox, xmlns: "http://www.w3.org/2000/svg", focusable: "false", ...props, dangerouslySetInnerHTML: { __html: inner } });
    return [file.slice(8, -4), Svg];
  }));`;

export function stripesSource(): Plugin {
  return {
    name: "stripes-source",
    enforce: "pre",
    async resolveId(source, importer, options) {
      if (source.startsWith("!")) return EMPTY;
      if (!importer || !FOLIO.test(importer) || !/\.js$/.test(importer.split("?")[0] ?? "") || !source.endsWith(".css")) return null;
      const resolved = await this.resolve(source, importer, { ...options, skipSelf: true });
      return resolved && !resolved.id.includes("?") ? resolved.id + MODULE_SUFFIX : null;
    },
    load(id) {
      return id === EMPTY ? "export default {};" : null;
    },
    async transform(code, id) {
      if (!FOLIO.test(id) || !/\.js$/.test(id.split("?")[0] ?? "")) return null;
      const source = /[\\/]lib[\\/]Icon[\\/]icons\.js$/.test(id)
        ? code.replace(/const req = require\.context[\s\S]*?\}\), \{\}\);/, ICONS)
        : code;
      return transformWithOxc(source, id + "x", { lang: "jsx", jsx: { runtime: "automatic" } });
    },
  };
}

/** global.css is written as a CSS module with :global() rules; loaded as plain CSS, the wrapper is removed. */
const unwrapGlobal: AcceptedPlugin = {
  postcssPlugin: "unwrap-global",
  Rule(rule) {
    if (rule.selector.includes(":global(")) rule.selector = rule.selector.replace(/:global\(([^)]+)\)/g, "$1");
  },
};

/** Stripes' own build gives every stylesheet its shared variables and breakpoints; this does the same. */
export const stripesPostcss: AcceptedPlugin[] = [globalData({ files: [STRIPES_VARIABLES] }), customMedia(), unwrapGlobal];
