#!/usr/bin/env node
// Scaffold a new product from APP-TEMPLATE. Works on Windows, macOS and Linux.
//
//   node scripts/new-product.mjs "Invoice Bot" [--dir ../]
//
// Creates <dir>/app-NNN-slug (default: next to this repo) with the template copied in,
// renames it, writes PRODUCTS/app-NNN-slug.md and adds a registry entry.
// Then: cd into it, `git init`, create its GitHub repo, `npm install`, `npm run dev`.

import { cpSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const name = args.find((a) => !a.startsWith("--"));
const dirFlag = args.indexOf("--dir");
const parentDir = resolve(dirFlag >= 0 ? args[dirFlag + 1] : join(root, ".."));

if (!name) {
  console.error('Usage: node scripts/new-product.mjs "Product Name" [--dir <parent folder>]');
  process.exit(1);
}

const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const registryPath = join(root, "CONTROL-CENTER", "product-registry.json");
const registry = JSON.parse(readFileSync(registryPath, "utf8"));
const nextNum = registry.products.reduce((max, p) => Math.max(max, Number(p.id.split("-")[1]) || 0), 0) + 1;
const id = `app-${String(nextNum).padStart(3, "0")}`;
const folder = `${id}-${slug}`;
const target = join(parentDir, folder);

if (existsSync(target)) {
  console.error(`${target} already exists.`);
  process.exit(1);
}

const skip = new Set(["node_modules", ".next", ".vercel", ".env.local"]);
cpSync(join(root, "APP-TEMPLATE"), target, {
  recursive: true,
  filter: (src) => !skip.has(src.split(/[\\/]/).pop()),
});

const edit = (file, fn) => {
  const p = join(target, file);
  writeFileSync(p, fn(readFileSync(p, "utf8")));
};
edit("package.json", (s) => s.replace('"name": "app-000"', `"name": "${folder}"`));
edit("package-lock.json", (s) => s.replaceAll('"name": "app-000"', `"name": "${folder}"`));
edit("src/config/product.ts", (s) =>
  s.replace('slug: "app-000"', `slug: "${folder}"`).replace('name: "ProductName"', `name: ${JSON.stringify(name)}`),
);
edit("README.md", (s) => s.replace("# APP-TEMPLATE", `# ${name} (${id})`));

const today = new Date().toISOString().slice(0, 10);
registry.products.push({
  id,
  slug,
  name,
  status: "building",
  started: today,
  launched: null,
  repo: null,
  url: null,
  pricing: [],
  platform: "web",
  notes: "",
});
writeFileSync(registryPath, JSON.stringify(registry, null, 2) + "\n");

writeFileSync(
  join(root, "PRODUCTS", `${folder}.md`),
  `# ${name} (${id})

- **Status:** building (started ${today})
- **Repo:** 
- **Live URL:** 
- **Ship date (Fri):** 

## Problem
Who has it, how painful, how they solve it today.

## Buyer and price
Who pays, how much, which model (subscription / one-time / credits).

## The one core feature
What it does in one sentence.

## Out of scope this week
- 

## Launch channels (free)
- 

## Results
| Week | Visitors | Sign-ups | Paying | Revenue |
|---|---|---|---|---|
`,
);

console.log(`Created ${target}
Registry: ${id} added (status: building)
Brief:    PRODUCTS/${folder}.md

Next:
  cd "${target}"
  git init && git add -A && git commit -m "Scaffold ${id} from APP-TEMPLATE"
  npm install
  copy .env.example .env.local   (macOS/Linux: cp)
  npm run dev`);
