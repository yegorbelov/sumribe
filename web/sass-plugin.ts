import { compile } from "sass";
import type { BunPlugin } from "bun";

function makeClassName(filePath: string, localName: string) {
  let hash = 2166136261;
  const input = `${filePath}:${localName}`;

  for (let index = 0; index < input.length; index++) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }

  return `${localName}_${(hash >>> 0).toString(36)}`;
}

function installStyle(id: string, css: string) {
  let style = document.querySelector<HTMLStyleElement>(`style[data-bun-sass="${id}"]`);

  if (!style) {
    style = document.createElement("style");
    style.dataset.bunSass = id;
    document.head.append(style);
  }

  style.textContent = css;
}

const sassPlugin: BunPlugin = {
  name: "sass-and-css-modules",
  setup(build) {
    build.onLoad({ filter: /\.module\.scss$/ }, async ({ path }) => {
      const css = compile(path).css;
      const classes = new Map<string, string>();
      const scopedCss = css.replace(/\.([_a-zA-Z][\w-]*)/g, (_match, localName: string) => {
        const scopedName = classes.get(localName) ?? makeClassName(path, localName);
        classes.set(localName, scopedName);
        return `.${scopedName}`;
      });
      const styleId = makeClassName(path, "style");

      return {
        loader: "js",
        contents: `
          const classes = ${JSON.stringify(Object.fromEntries(classes))};
          const css = ${JSON.stringify(scopedCss)};
          const id = ${JSON.stringify(styleId)};
          if (typeof document !== "undefined") {
            let style = document.querySelector('style[data-bun-sass="' + id + '"]');
            if (!style) {
              style = document.createElement("style");
              style.dataset.bunSass = id;
              document.head.append(style);
            }
            style.textContent = css;
          }
          export default classes;
        `,
      };
    });

    build.onLoad({ filter: /(?<!\.module)\.scss$/ }, async ({ path }) => {
      const css = compile(path).css;
      const styleId = makeClassName(path, "style");

      return {
        loader: "js",
        contents: `
          const css = ${JSON.stringify(css)};
          const id = ${JSON.stringify(styleId)};
          if (typeof document !== "undefined") {
            let style = document.querySelector('style[data-bun-sass="' + id + '"]');
            if (!style) {
              style = document.createElement("style");
              style.dataset.bunSass = id;
              document.head.append(style);
            }
            style.textContent = css;
          }
          export {};
        `,
      };
    });
  },
};

export default sassPlugin;
