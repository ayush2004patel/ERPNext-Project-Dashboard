import { readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = new URL("../dist", import.meta.url).pathname;
const limits = { js: 550 * 1024, css: 100 * 1024, totalJs: 1400 * 1024 };

function filesIn(directory) {
  return readdirSync(directory).flatMap((name) => {
    const path = join(directory, name);
    return statSync(path).isDirectory() ? filesIn(path) : [path];
  });
}

const assets = filesIn(root).map((path) => ({ path, name: relative(root, path), size: statSync(path).size }));
const violations = assets.filter((asset) => asset.name.endsWith(".js") && asset.size > limits.js || asset.name.endsWith(".css") && asset.size > limits.css);
const totalJs = assets.filter((asset) => asset.name.endsWith(".js")).reduce((sum, asset) => sum + asset.size, 0);
if (totalJs > limits.totalJs) violations.push({ name: "all JavaScript", size: totalJs });

if (violations.length) {
  console.error("Bundle budget exceeded:");
  violations.forEach((asset) => console.error(`- ${asset.name}: ${(asset.size / 1024).toFixed(1)} kB`));
  process.exit(1);
}
console.log(`Bundle budgets pass: ${(totalJs / 1024).toFixed(1)} kB total JavaScript, ${assets.length} output files.`);
