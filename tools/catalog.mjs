// Checks every module and writes catalog.json, the list Raidtech Edge Hub reads to install modules.
//
//   node tools/catalog.mjs           check + write catalog.json (files pinned to the current commit)
//   node tools/catalog.mjs --check   check only (pull requests)
//
// The commit is GITHUB_SHA in GitHub Actions, else `git rev-parse HEAD`: the module files must be committed
// at that commit, because the hub downloads them from it (never from a branch) and checks each SHA-256.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const REPO = "raidoudou/raidtech-edge-modules";
const MODULE_SDK = 1;
const ID_RE = /^[a-z0-9][a-z0-9-]{0,63}$/;
const RESERVED = new Set(["hub", "ui", "store", "update"]);
const FILE_RE = /^[\w-][\w.-]*(\/[\w-][\w.-]*)*$/;
const MAX_FILES = 100;
const MAX_BYTES = 20 * 1024 * 1024;
const check = process.argv.includes("--check");

const errors = [];
const fail = (id, msg) => errors.push(`${id}: ${msg}`);
const isText = (v) =>
  (typeof v === "string" && v.trim() !== "") ||
  (v && typeof v === "object" && typeof v.en === "string" && v.en.trim() !== "" && (v.fr === undefined || typeof v.fr === "string"));

function listFiles(dir, base = dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...listFiles(p, base));
    else out.push(path.relative(base, p).split(path.sep).join("/"));
  }
  return out.sort();
}

/** a > b, by numbers ("0.16.21" > "0.16.9"). */
function newer(a, b) {
  const x = a.split(".").map(Number);
  const y = b.split(".").map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const d = (x[i] || 0) - (y[i] || 0);
    if (d) return d > 0;
  }
  return false;
}

/**
 * A skin's stylesheet stays on the PC: no @import, no url() outside its own folder (nothing fetched from the web),
 * and every rule under its own [data-skin~="<id>"] so it never dresses the default look or another style. Several
 * styles are worn at once (hub 0.16.23+: data-skin lists them, space-separated), hence ~= rather than =.
 */
function checkSkinCss(id, css) {
  const code = css.replace(/\/\*[\s\S]*?\*\//g, "");
  if (/@import\b/i.test(code)) fail(id, "a skin's CSS may not @import");
  for (const [, raw] of code.matchAll(/url\(\s*([^)]*?)\s*\)/gi)) {
    const u = raw.replace(/^["']|["']$/g, "");
    if (/^[a-z][a-z0-9+.-]*:/i.test(u) && !/^data:image\//i.test(u)) fail(id, `a skin's CSS may not load ${u}`);
    if (u.startsWith("/") || u.split("/").includes("..")) fail(id, `a skin's CSS may only use its own files (${u})`);
  }
  const scope = `[data-skin~="${id}"]`;
  if (code.includes(`[data-skin="${id}"]`)) fail(id, `use ${scope}: [data-skin="${id}"] stops matching once another style is worn with it`);
  // Selectors of plain rules (at-rules such as @media, @keyframes, @property, @supports wrap or hold none of them).
  const stripped = code.replace(/@(keyframes|-webkit-keyframes|property|font-face)\b[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/gi, "");
  for (const [, sel] of stripped.matchAll(/(?:^|[{};])\s*([^\s{};@][^{};]*?)\s*\{/g))
    for (const part of topLevel(sel))
      if (!part.includes(scope)) fail(id, `every rule of a skin is under ${scope} (found "${part.trim()}")`);
  return stripped;
}

// Styles worn together (hub 0.16.23+) each keep to their slot, so any shape, material and effect combine
// (the contract: Raidtech Edge's docs/DESIGN.md, "Wearing several").
/** The material's variables: the surface and how a picture shows through it. */
const SURFACE_VARS = ["--isl-black", "--isl-surface", "--isl-lift", "--isl-drop", "--isl-edge", "--isl-art-filter"];
/** The shape's variables: the outlines every layer follows. */
const OUTLINE_VARS = ["--isl-bar-radius", "--isl-part-radius"];
/** What draws or places a box: owned by one slot per element. */
const BOX_PROPS = ["background", "background-color", "background-image", "box-shadow", "border", "border-radius", "outline", "filter", "backdrop-filter", "-webkit-backdrop-filter", "padding", "margin", "position", "top", "bottom", "left", "right", "inset", "width", "height"];
/** What places the bar: the shape's. */
const PLACE_PROPS = ["box-shadow", "filter", "border-radius", "padding", "margin", "position", "top", "bottom", "left", "right", "inset", "width", "height"];

/** The element a selector styles, by its last compound: host, bar, bar-ornament, island, rim, fx, backdrop, other. */
function targets(sel) {
  const parts = [];
  let depth = 0;
  let cur = "";
  for (const c of sel.trim()) {
    if (c === "(" || c === "[") depth++;
    if (c === ")" || c === "]") depth--;
    if (depth === 0 && /[\s>+~]/.test(c)) {
      if (cur) parts.push(cur);
      cur = "";
    } else cur += c;
  }
  if (cur) parts.push(cur);
  const last = parts.at(-1) ?? "";
  const is = /^:(?:is|where)\((.*)\)([^()]*)$/.exec(last);
  if (is) return topLevel(is[1]).flatMap((p) => targets(p.trim() + is[2]));
  const bare = last.replace(/\[[^\]]*\]/g, "").replace(/\((?:[^()]|\([^()]*\))*\)/g, "()");
  if (/^\.hisl-host(?![\w-])/.test(bare) || (!bare && parts.length === 1)) return ["host"];
  if (/^\.hisl-bar(?![\w-])/.test(bare)) return [bare.includes("::") ? "bar-ornament" : "bar"];
  if (/^\.hisl-fx(?![\w-])/.test(bare)) return ["fx"];
  if (/^\.hisl-backdrop(?![\w-])/.test(bare)) return ["backdrop"];
  if (/^\.hisl(?![\w-])/.test(bare)) return [/::after$/.test(bare) ? "rim" : bare.includes("::") ? "other" : "island"];
  return ["other"];
}

/** Each rule of a style of `slot` keeps to what its slot owns. */
function checkSlot(id, slot, stripped, conflicts = []) {
  // A style that has to break into another slot says so: "conflicts": ["slot:<that slot>"] (worn, it takes that
  // slot's style off), and the rules protecting that slot no longer apply to it.
  const bad = (victim, what) => {
    if (!conflicts.includes(`slot:${victim}`))
      fail(id, `${slot === "effect" ? "an" : "a"} ${slot} style ${what} (DESIGN.md "Wearing several"; or declare "conflicts": ["slot:${victim}"])`);
  };
  for (const [, sel, body] of stripped.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const decls = body
      .split(";")
      .map((d) => d.split(":"))
      .filter(([p, ...v]) => p.trim() && v.length)
      .map(([p, ...v]) => [p.trim().toLowerCase(), v.join(":").trim()]);
    for (const t of topLevel(sel).flatMap((p) => targets(p))) {
      for (const [p, v] of decls) {
        if (slot !== "material" && SURFACE_VARS.includes(p)) bad("material", `may not set ${p}: the surface is the material's`);
        if (slot !== "shape" && OUTLINE_VARS.includes(p)) bad("shape", `may not set ${p}: outlines are the shape's`);
        if (slot === "shape") {
          if (["fx", "rim", "island", "backdrop"].includes(t) && BOX_PROPS.includes(p)) bad("material", `may not set ${p} on an island or its layers (only the bar's outline)`);
          if (t === "bar" && p.startsWith("background") && !/^var\(--isl-(black|surface)\b/.test(v)) bad("material", `fills the bar with var(--isl-black) or var(--isl-surface), not ${v}`);
        }
        if (slot === "material") {
          if (t === "bar" && PLACE_PROPS.includes(p)) bad("shape", `may not set ${p} on the bar: give --isl-lift, --isl-drop, --isl-edge instead`);
          if (t === "host" && !p.startsWith("--")) bad("shape", `may not set ${p} on the host: placing is the shape's`);
          if (t === "bar-ornament" || t === "fx") bad(t === "fx" ? "effect" : "shape", `may not style ${t === "fx" ? ".hisl-fx (the effect's layer)" : "the bar's ::before / ::after (the shape's)"}`);
        }
        if (slot === "effect") {
          if (["bar", "island", "rim", "backdrop", "bar-ornament"].includes(t) && BOX_PROPS.includes(p))
            bad(t === "bar" || t === "bar-ornament" ? "shape" : "material", `may not set ${p} on the bar, an island or its rim: draw on .hisl-fx`);
          if (t === "host" && !p.startsWith("--")) bad("shape", `may not set ${p} on the host`);
        }
      }
    }
  }
}

/** A selector list split on its own commas, not those inside :is(), :not(), :where()… */
function topLevel(sel) {
  const out = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < sel.length; i++) {
    const c = sel[i];
    if (c === "(" || c === "[") depth++;
    else if (c === ")" || c === "]") depth--;
    else if (c === "," && depth === 0) {
      out.push(sel.slice(start, i));
      start = i + 1;
    }
  }
  out.push(sel.slice(start));
  return out;
}

function checkManifest(id, m) {
  if (m.id !== id) fail(id, `manifest id is "${m.id}", the folder is "${id}"`);
  if (!ID_RE.test(id) || RESERVED.has(id)) fail(id, "invalid or reserved id");
  if (!isText(m.name)) fail(id, "invalid name");
  if (typeof m.version !== "string" || !/^\d+\.\d+\.\d+/.test(m.version)) fail(id, "version must look like 1.2.3");
  if (m.description !== undefined && !isText(m.description)) fail(id, "invalid description");
  if (typeof m.author !== "string" || !m.author) fail(id, "author is required");
  if (m.sdk !== MODULE_SDK) fail(id, `sdk must be ${MODULE_SDK}`);
  if (typeof m.minHub !== "string" || !/^\d+\.\d+\.\d+/.test(m.minHub)) fail(id, "minHub is required (e.g. 0.10.0)");
  for (const f of ["hub", "view", "style", "icon"])
    if (m[f] !== undefined && (typeof m[f] !== "string" || !FILE_RE.test(m[f]))) fail(id, `invalid ${f}`);
  if (m.kind !== undefined && m.kind !== "cosmetic") fail(id, `unknown kind "${m.kind}"`);
  if (m.kind === "cosmetic") {
    // Cosmetics (hub 0.16.21+): a skin, a stylesheet and nothing that runs.
    if (m.target !== "island") fail(id, 'a cosmetic needs "target": "island"');
    if (!m.style) fail(id, "a cosmetic needs a style");
    if (m.hub !== undefined || m.view !== undefined || m.addonOf !== undefined) fail(id, "a cosmetic has only a style (no hub, view or addonOf)");
    if (typeof m.minHub === "string" && newer("0.16.21", m.minHub)) fail(id, "a cosmetic needs minHub 0.16.21 or newer");
    // Styles worn together (hub 0.16.23+): one per slot, never with those they conflict with.
    if (m.slot !== undefined && !["shape", "material", "effect"].includes(m.slot)) fail(id, 'slot is "shape", "material" or "effect"');
    if (m.conflicts !== undefined && (!Array.isArray(m.conflicts) || m.conflicts.some((c) => typeof c !== "string" || !(ID_RE.test(c) || /^slot:(shape|material|effect)$/.test(c)) || c === id || c === `slot:${m.slot ?? "material"}`)))
      fail(id, 'conflicts lists other style ids, or "slot:<shape|material|effect>" for every style of another slot');
  } else {
    if (m.target !== undefined) fail(id, "target is only for cosmetics");
    if (m.slot !== undefined || m.conflicts !== undefined) fail(id, "slot and conflicts are only for cosmetics");
    if (!m.hub && !m.view) fail(id, "needs hub or view");
  }
  if (!m.icon) fail(id, "an icon is required for the store");
  // Add-on modules (hub 0.14.0+): addonOf names the parent module, addonOfMin its lowest version.
  if (m.addonOf !== undefined && (typeof m.addonOf !== "string" || !ID_RE.test(m.addonOf) || m.addonOf === id)) fail(id, "invalid addonOf");
  if (m.addonOfMin !== undefined && (m.addonOf === undefined || typeof m.addonOfMin !== "string" || !/^\d+\.\d+\.\d+/.test(m.addonOfMin)))
    fail(id, "addonOfMin needs addonOf and must look like 1.2.3");
}

const modulesDir = path.join(root, "modules");
const ids = fs.readdirSync(modulesDir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort();
const modules = [];
for (const id of ids) {
  const dir = path.join(modulesDir, id);
  let manifest;
  try {
    manifest = JSON.parse(fs.readFileSync(path.join(dir, "manifest.json"), "utf8"));
  } catch (err) {
    fail(id, `manifest.json: ${err.message}`);
    continue;
  }
  checkManifest(id, manifest);
  const names = listFiles(dir).filter((f) => f !== "README.md");
  if (names.length > MAX_FILES) fail(id, `more than ${MAX_FILES} files`);
  for (const f of [manifest.hub, manifest.view, manifest.style, manifest.icon])
    if (f && !names.includes(f)) fail(id, `missing file ${f}`);
  if (manifest.kind === "cosmetic") {
    if (manifest.style && names.includes(manifest.style))
      checkSlot(id, manifest.slot ?? "material", checkSkinCss(id, fs.readFileSync(path.join(dir, manifest.style), "utf8")), manifest.conflicts);
    // A skin ships its stylesheet, its icon, pictures and fonts: nothing that runs.
    for (const f of names) if (!/\.(css|svg|png|webp|jpe?g|gif|woff2?|json)$/i.test(f)) fail(id, `a cosmetic may not ship ${f}`);
  }
  const files = {};
  let total = 0;
  for (const f of names) {
    if (!FILE_RE.test(f)) fail(id, `file name not allowed: ${f}`);
    const data = fs.readFileSync(path.join(dir, f));
    total += data.length;
    files[f] = { sha256: createHash("sha256").update(data).digest("hex"), size: data.length };
  }
  if (total > MAX_BYTES) fail(id, `more than ${MAX_BYTES / 1024 / 1024} MB`);
  modules.push({ id, version: manifest.version, verified: true, path: `modules/${id}`, files, manifest });
}

const revokedFile = path.join(root, "revoked.json");
const revoked = fs.existsSync(revokedFile) ? JSON.parse(fs.readFileSync(revokedFile, "utf8")) : [];

if (errors.length) {
  console.error(errors.map((e) => `✗ ${e}`).join("\n"));
  process.exit(1);
}
console.log(`✓ ${modules.length} module(s): ${modules.map((m) => `${m.id} ${m.version}`).join(", ")}`);
if (check) process.exit(0);

const commit = process.env.GITHUB_SHA || execFileSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" }).trim();
if (!/^[0-9a-f]{40}$/.test(commit)) throw new Error(`bad commit "${commit}"`);
// The files must be at that commit exactly as they are here.
const dirty = execFileSync("git", ["status", "--porcelain", "--", "modules"], { cwd: root, encoding: "utf8" }).trim();
if (dirty) throw new Error(`modules/ has uncommitted changes:\n${dirty}`);

const catalog = { schema: 1, repo: REPO, generated: new Date().toISOString(), modules: modules.map((m) => ({ ...m, commit })), revoked };
fs.writeFileSync(path.join(root, "catalog.json"), JSON.stringify(catalog, null, 2) + "\n");
console.log(`✓ catalog.json written (files at ${commit.slice(0, 7)})`);
