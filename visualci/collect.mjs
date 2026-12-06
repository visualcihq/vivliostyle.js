// Copies the page images that scripts/layout-regression.mjs wrote for the
// "actual" viewer into a folder for VisualCI, named by test file and page
// (Table/table/table-cell-split.html/p0002.png) rather than by run index, so a
// snapshot keeps its name when test files are added or reordered.
//
// usage: node visualci/collect.mjs <layout-regression out dir> <dest dir>
import fs from "node:fs";
import path from "node:path";

const [outDir, dest] = process.argv.slice(2);
const report = JSON.parse(fs.readFileSync(path.join(outDir, "report.json"), "utf8"));
const actualDir = path.join(outDir, "actual");
const images = fs.readdirSync(actualDir).filter((f) => f.endsWith(".png"));
const slug = (s) => s.replace(/[^A-Za-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "");

let copied = 0;
const skipped = [];
for (const entry of report.entries) {
  const pages = images.filter((f) => f.startsWith(`${entry.id}-`)).sort();
  if (entry.changeType === "error" || pages.length === 0) {
    skipped.push(`${entry.category} :: ${entry.title} (${entry.changeType})`);
    continue;
  }
  const name = entry.file.length ? entry.file.join("+") : "start-page";
  for (const file of pages) {
    const page = file.match(/-(p\d{4})\.png$/)[1];
    const target = path.join(dest, slug(entry.category), name, `${page}.png`);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(path.join(actualDir, file), target);
    copied++;
  }
}
console.log(`Copied ${copied} page images from ${report.entries.length} test entries.`);
if (skipped.length) console.log(`Skipped (no images):\n  ${skipped.join("\n  ")}`);
