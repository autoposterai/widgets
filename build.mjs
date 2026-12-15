// Builds dist/ (embed.js, resize.js, iframe.mjs, logo.png) and fails if embed.js grows past the budget.
import { build } from "esbuild";
import { gzipSync } from "node:zlib";
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";

const LIMIT = 30 * 1024; // spec: embed.js under ~30 KB gzipped
const common = { bundle: true, minify: true, target: ["es2019", "safari14"], legalComments: "none", logLevel: "warning" };
mkdirSync("dist", { recursive: true });

const runtime = await build({ ...common, entryPoints: ["src/iframe-runtime.js"], format: "iife", write: false });
await Promise.all([
  build({ ...common, entryPoints: ["src/embed.js"], format: "iife", outfile: "dist/embed.js" }),
  build({ ...common, entryPoints: ["src/resize.js"], format: "iife", outfile: "dist/resize.js" }),
  build({
    ...common,
    minify: false,
    entryPoints: ["src/iframe.js"],
    format: "esm",
    platform: "neutral",
    outfile: "dist/iframe.mjs",
    define: { __RUNTIME__: JSON.stringify(runtime.outputFiles[0].text) },
  }),
]);
copyFileSync("assets/logo.png", "dist/logo.png");

let fail = false;
for (const f of ["embed.js", "resize.js"]) {
  const buf = readFileSync("dist/" + f);
  const gz = gzipSync(buf, { level: 9 }).length;
  console.log(`${f.padEnd(10)} ${(buf.length / 1024).toFixed(1)} KB, ${(gz / 1024).toFixed(1)} KB gzipped`);
  if (f === "embed.js" && gz > LIMIT) {
    console.error(`embed.js is over the ${LIMIT / 1024} KB gzipped budget`);
    fail = true;
  }
}
process.exit(fail ? 1 : 0);
