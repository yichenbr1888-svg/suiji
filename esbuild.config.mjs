import { context } from "esbuild";

const production = process.argv.includes("build");
const build = await context({
  entryPoints: ["src/main.ts"],
  outfile: "main.js",
  bundle: true,
  external: ["obsidian"],
  format: "cjs",
  target: "es2018",
  logLevel: "info",
  minify: production,
  sourcemap: production ? false : "inline",
});

if (production) {
  try {
    await build.rebuild();
  } finally {
    await build.dispose();
  }
} else {
  await build.watch();
}
