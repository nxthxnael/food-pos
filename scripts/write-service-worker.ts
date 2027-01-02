import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";

const isFile = (path: string) => statSync(`build/${path}`).isFile();
const files = (readdirSync("build", { recursive: true }) as string[])
  .map((path) => path.replaceAll("\\", "/"))
  .filter((path) => path !== "sw.js" && isFile(path))
  .sort();

const source = readFileSync("scripts/service-worker.js", "utf8");
const hash = createHash("sha256").update(source);
for (const file of files) hash.update(file).update(readFileSync(`build/${file}`));

writeFileSync(
  "build/sw.js",
  source
    .replace("__VERSION__", hash.digest("hex").slice(0, 12))
    // many hosts redirect index.html to the folder, and browsers refuse a redirected copy as a page
    .replace("__FILES__", JSON.stringify(files.map((f) => (f === "index.html" ? "./" : f)))),
);
console.log(`build/sw.js keeps ${files.length} files for offline use`);
