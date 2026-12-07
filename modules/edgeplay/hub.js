var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// hub-lib:x:\dev\raidtech edge\apps\hub\src\i18n.ts
var require_i18n = __commonJS({
  "hub-lib:x:\\dev\\raidtech edge\\apps\\hub\\src\\i18n.ts"(exports2, module2) {
    module2.exports = globalThis.RaidtechEdgeHub.i18n;
  }
});

// hub-lib:x:\dev\raidtech edge\apps\hub\src\module.ts
var require_module = __commonJS({
  "hub-lib:x:\\dev\\raidtech edge\\apps\\hub\\src\\module.ts"(exports2, module2) {
    module2.exports = globalThis.RaidtechEdgeHub.module;
  }
});

// hub-lib:x:\dev\raidtech edge\apps\hub\src\runtime.ts
var require_runtime = __commonJS({
  "hub-lib:x:\\dev\\raidtech edge\\apps\\hub\\src\\runtime.ts"(exports2, module2) {
    module2.exports = { ...globalThis.RaidtechEdgeHub.runtime, resourcePath: (name) => require("node:path").join(__dirname, name) };
  }
});

// modules/edgeplay/hub.ts
var hub_exports = {};
__export(hub_exports, {
  createEdgePlay: () => createEdgePlay,
  default: () => createEdgePlayModule
});
module.exports = __toCommonJS(hub_exports);
var import_node_child_process5 = require("node:child_process");
var import_node_crypto2 = require("node:crypto");
var import_node_fs6 = __toESM(require("node:fs"), 1);
var import_node_path6 = __toESM(require("node:path"), 1);
var import_i18n = __toESM(require_i18n(), 1);
var import_module = __toESM(require_module(), 1);

// modules/edgeplay/epic.ts
var import_node_crypto = require("node:crypto");
var import_node_fs = __toESM(require("node:fs"), 1);
var import_node_path = __toESM(require("node:path"), 1);
var MAX_ART_BYTES = 15 * 1024 * 1024;
var FETCH_TIMEOUT_MS = 15e3;
function str(v) {
  return typeof v === "string" ? v : "";
}
function parseEpicItem(text) {
  let raw;
  try {
    raw = JSON.parse(text.replace(/^﻿/, ""));
  } catch {
    return null;
  }
  if (!raw || typeof raw !== "object") return null;
  const o = raw;
  const appName = str(o.AppName);
  const displayName = str(o.DisplayName);
  if (!appName || !displayName) return null;
  if (o.bIsIncompleteInstall === true) return null;
  const main = str(o.MainGameAppName);
  if (main && main !== appName) return null;
  const size = Number(o.InstallSize);
  return {
    appName,
    displayName,
    installLocation: str(o.InstallLocation),
    installSize: Number.isFinite(size) && size > 0 ? size : 0,
    namespace: str(o.CatalogNamespace),
    itemId: str(o.CatalogItemId)
  };
}
function epicLaunchUri(i) {
  const part = [i.namespace, i.itemId, i.appName].map(encodeURIComponent).join("%3A");
  return `com.epicgames.launcher://apps/${part}?action=launch&silent=true`;
}
var IMAGE_KINDS = {
  DieselGameBoxTall: "cover",
  DieselGameBox: "hero",
  DieselGameBoxLogo: "logo"
};
function parseCatcache(base64) {
  const out = /* @__PURE__ */ new Map();
  let items;
  try {
    items = JSON.parse(Buffer.from(base64.trim(), "base64").toString("utf8"));
  } catch {
    return out;
  }
  if (!Array.isArray(items)) return out;
  for (const item of items) {
    if (!item || typeof item !== "object") continue;
    const { id, keyImages } = item;
    if (typeof id !== "string" || !Array.isArray(keyImages)) continue;
    const art = {};
    for (const img of keyImages) {
      if (!img || typeof img !== "object") continue;
      const { type, url } = img;
      const kind = typeof type === "string" ? IMAGE_KINDS[type] : void 0;
      if (!kind || typeof url !== "string" || art[kind]) continue;
      try {
        if (new URL(url).protocol !== "https:") continue;
      } catch {
        continue;
      }
      art[kind] = url;
    }
    if (art.cover || art.hero || art.logo) out.set(id, art);
  }
  return out;
}
function isFile(p) {
  try {
    return import_node_fs.default.statSync(p).isFile();
  } catch {
    return false;
  }
}
async function cacheArt(url, artDir) {
  try {
    if (new URL(url).protocol !== "https:") return void 0;
    const base = import_node_path.default.join(artDir, `epic-${(0, import_node_crypto.createHash)("sha1").update(url).digest("hex")}`);
    for (const ext of ["jpg", "png"]) {
      if (isFile(`${base}.${ext}`)) return `${base}.${ext}`;
    }
    const res = await fetch(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
    if (!res.ok) return void 0;
    const type = (res.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
    if (!type.startsWith("image/")) return void 0;
    const declared = Number(res.headers.get("content-length"));
    if (Number.isFinite(declared) && declared > MAX_ART_BYTES) return void 0;
    const bytes = Buffer.from(await res.arrayBuffer());
    if (bytes.length === 0 || bytes.length > MAX_ART_BYTES) return void 0;
    const file = `${base}.${type === "image/png" ? "png" : "jpg"}`;
    import_node_fs.default.mkdirSync(artDir, { recursive: true });
    import_node_fs.default.writeFileSync(`${file}.tmp`, bytes);
    import_node_fs.default.renameSync(`${file}.tmp`, file);
    return file;
  } catch {
    return void 0;
  }
}
async function readEpic(artDir, root = process.env.ProgramData) {
  if (!root) return [];
  const data = import_node_path.default.join(root, "Epic", "EpicGamesLauncher", "Data");
  let files;
  try {
    files = import_node_fs.default.readdirSync(import_node_path.default.join(data, "Manifests")).filter((f) => f.toLowerCase().endsWith(".item"));
  } catch {
    return [];
  }
  const items = [];
  const seen = /* @__PURE__ */ new Set();
  for (const file of files) {
    let text;
    try {
      text = import_node_fs.default.readFileSync(import_node_path.default.join(data, "Manifests", file), "utf8");
    } catch {
      continue;
    }
    const item = parseEpicItem(text);
    if (!item || seen.has(item.appName)) continue;
    seen.add(item.appName);
    items.push(item);
  }
  if (items.length === 0) return [];
  let catalog = /* @__PURE__ */ new Map();
  try {
    catalog = parseCatcache(import_node_fs.default.readFileSync(import_node_path.default.join(data, "Catalog", "catcache.bin"), "utf8"));
  } catch {
  }
  return Promise.all(
    items.map(async (item) => {
      const game2 = {
        id: `epic:${item.appName}`,
        source: "epic",
        name: item.displayName,
        sizeOnDisk: item.installSize,
        updatePending: false,
        installDir: item.installLocation,
        launch: epicLaunchUri(item),
        art: {}
      };
      const urls = catalog.get(item.itemId);
      if (urls) {
        const [cover, hero, logo] = await Promise.all([
          urls.cover ? cacheArt(urls.cover, artDir) : void 0,
          urls.hero ? cacheArt(urls.hero, artDir) : void 0,
          urls.logo ? cacheArt(urls.logo, artDir) : void 0
        ]);
        if (cover) game2.art.cover = cover;
        if (hero) {
          game2.art.hero = hero;
          game2.art.header = hero;
        }
        if (logo) game2.art.logo = logo;
      }
      return game2;
    })
  );
}

// modules/edgeplay/front.ts
var import_node_child_process = require("node:child_process");
var import_node_readline = __toESM(require("node:readline"), 1);
var import_runtime = __toESM(require_runtime(), 1);
var FrontHelper = class {
  child;
  seq = 0;
  pending = /* @__PURE__ */ new Map();
  script;
  /** Set by close(): from then on every call answers at once and PowerShell is never started again. */
  closed = false;
  constructor(script = (0, import_runtime.resourcePath)("front.ps1")) {
    this.script = script;
  }
  /**
   * If the game is already open, puts its window in front (restored if minimized) instead of launching it again.
   * "focused": done; "closed": no window of it (launch it); "failed": open but Windows refused (do not launch twice).
   */
  focus(match) {
    if (process.platform !== "win32" || this.closed) return Promise.resolve("closed");
    return this.run({ focus: true, ...match }, 5e3).then(
      () => "focused",
      (err) => /not open/.test(err.message) ? "closed" : "failed"
    );
  }
  /** Notes the windows open now: the next `raise` looks for a new one. Call right before launching. */
  snap() {
    return this.run({ snap: true }, 3e3).then(() => {
    });
  }
  /** Waits for the app's window (new, or one of its own) and puts it in front. */
  raise(match, ms = 8e3) {
    return this.run({ raise: true, ...match, ms }, ms + 3e3).then(() => {
    });
  }
  /** Index of the first folder of `dirs` with a running process inside it, -1 for none (or not on Windows). */
  running(dirs) {
    if (process.platform !== "win32" || dirs.length === 0) return Promise.resolve(-1);
    return this.run({ running: true, dirs }, 5e3);
  }
  /** Starts PowerShell ahead of time, so the first launch is not slower. */
  warm() {
    if (process.platform === "win32" && !this.closed) this.ensure();
  }
  close() {
    this.closed = true;
    const c = this.child;
    this.child = void 0;
    c?.stdin?.end();
    setTimeout(() => c?.kill(), 1e3).unref();
  }
  run(cmd, timeoutMs) {
    if (process.platform !== "win32" || this.closed) return Promise.resolve(-1);
    const child = this.ensure();
    const id = ++this.seq;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error("front helper timeout"));
      }, timeoutMs);
      this.pending.set(id, { resolve, reject, timer });
      child.stdin.write(JSON.stringify({ id, ...cmd }) + "\n");
    });
  }
  ensure() {
    if (this.child) return this.child;
    const child = (0, import_node_child_process.spawn)(
      "powershell.exe",
      ["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-WindowStyle", "Hidden", "-File", this.script],
      { stdio: ["pipe", "pipe", "pipe"], windowsHide: true }
    );
    this.child = child;
    const failAll = (err) => {
      for (const p of this.pending.values()) {
        clearTimeout(p.timer);
        p.reject(err);
      }
      this.pending.clear();
    };
    child.on("error", (err) => failAll(err));
    child.on("exit", () => {
      if (this.child === child) this.child = void 0;
      failAll(new Error("front helper stopped"));
    });
    child.stdin.on("error", () => {
    });
    import_node_readline.default.createInterface({ input: child.stdout }).on("line", (line) => {
      let msg;
      try {
        msg = JSON.parse(line.replace(/^﻿/, ""));
      } catch {
        return;
      }
      const p = msg.id !== void 0 ? this.pending.get(msg.id) : void 0;
      if (!p) return;
      this.pending.delete(msg.id);
      clearTimeout(p.timer);
      if (msg.ok) p.resolve(typeof msg.value === "number" ? msg.value : -1);
      else p.reject(new Error(msg.error || "failed"));
    });
    return child;
  }
};

// modules/edgeplay/launchers.ts
var import_node_fs3 = __toESM(require("node:fs"), 1);
var import_node_path3 = __toESM(require("node:path"), 1);

// modules/edgeplay/minecraft.ts
var import_node_fs2 = __toESM(require("node:fs"), 1);
var import_node_path2 = __toESM(require("node:path"), 1);
var MINECRAFT_LAUNCHER_PFN = /^Microsoft\.4297127D64EC6_/i;
function parseCfg(text) {
  const out = {};
  for (const line of text.split(/\r?\n/)) {
    const m = /^\s*([^=[\s][^=]*?)\s*=\s*(.*?)\s*$/.exec(line);
    if (!m) continue;
    let v = m[2];
    if (v.length >= 2 && v.startsWith('"') && v.endsWith('"')) v = v.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, "\\");
    out[m[1]] = v;
  }
  return out;
}
function read(file) {
  try {
    return import_node_fs2.default.readFileSync(file, "utf8");
  } catch {
    return void 0;
  }
}
var tileName = (instance) => `Minecraft \xB7 ${instance}`;
function official(reg, appx, p) {
  const dotMinecraft = import_node_path2.default.win32.join(p.appData, ".minecraft");
  const entry = uninstall(reg).find((k) => /^Minecraft Launcher$/i.test(k.values.DisplayName ?? "") && k.values.InstallLocation);
  const exes = [
    entry ? import_node_path2.default.win32.join(winPath(entry.values.InstallLocation), "MinecraftLauncher.exe") : "",
    import_node_path2.default.win32.join(p.programFilesX86, "Minecraft Launcher", "MinecraftLauncher.exe"),
    import_node_path2.default.win32.join(p.programFiles, "Minecraft Launcher", "MinecraftLauncher.exe")
  ];
  const exe = exes.find((e) => e && isFile2(e));
  const store = appx.find((a) => MINECRAFT_LAUNCHER_PFN.test(a.pfn) && isDir(winPath(a.dir)));
  if (!exe && !store) return [];
  const exec = exe ? { file: exe, args: [], cwd: import_node_path2.default.win32.dirname(exe) } : { file: import_node_path2.default.win32.join(process.env.SystemRoot || "C:\\Windows", "explorer.exe"), args: [`shell:AppsFolder\\${store.pfn}!${store.app && /^[\w.-]+$/.test(store.app) ? store.app : "Minecraft"}`] };
  const dir = isDir(dotMinecraft) ? dotMinecraft : exe ? import_node_path2.default.win32.dirname(exe) : winPath(store.dir);
  return [game("minecraft", "java", "Minecraft", dir, { exec })];
}
function multiMcLike(source, appName, exeName, cfgName, reg, p) {
  const entry = uninstall(reg).find((k) => k.key.toLowerCase() === appName.toLowerCase() && k.values.InstallLocation);
  const installDir = entry ? winPath(entry.values.InstallLocation) : import_node_path2.default.win32.join(p.localAppData, "Programs", appName);
  const exe = import_node_path2.default.win32.join(installDir, exeName);
  if (!isFile2(exe)) return [];
  const dataDir = isFile2(import_node_path2.default.win32.join(installDir, cfgName)) ? installDir : import_node_path2.default.win32.join(p.appData, appName);
  const cfg = parseCfg(read(import_node_path2.default.win32.join(dataDir, cfgName)) ?? "");
  const setting = cfg.InstanceDir || "instances";
  const instances = import_node_path2.default.win32.isAbsolute(setting) ? winPath(setting) : import_node_path2.default.win32.join(dataDir, setting);
  let folders;
  try {
    folders = import_node_fs2.default.readdirSync(instances).filter((f) => !/^[._]/.test(f));
  } catch {
    return [];
  }
  const out = [];
  for (const folder of folders) {
    const dir = import_node_path2.default.win32.join(instances, folder);
    const text = read(import_node_path2.default.win32.join(dir, "instance.cfg"));
    if (text === void 0) continue;
    const inst = parseCfg(text);
    const g = game(source, folder, tileName(inst.name || folder), dir, { exec: { file: exe, args: ["--launch", folder], cwd: installDir } });
    const seconds = Number(inst.totalTimePlayed);
    if (Number.isFinite(seconds) && seconds > 0) g.playtimeMin = Math.round(seconds / 60);
    const last = Number(inst.lastLaunchTime);
    if (Number.isFinite(last) && last > 0) g.lastPlayed = last;
    out.push(g);
  }
  return out;
}
function atlauncher(p) {
  const root = import_node_path2.default.win32.join(p.appData, "ATLauncher");
  const exe = import_node_path2.default.win32.join(root, "ATLauncher.exe");
  if (!isFile2(exe)) return [];
  let folders;
  try {
    folders = import_node_fs2.default.readdirSync(import_node_path2.default.win32.join(root, "instances"));
  } catch {
    return [];
  }
  const out = [];
  for (const folder of folders) {
    const dir = import_node_path2.default.win32.join(root, "instances", folder);
    let name = "";
    try {
      const json = JSON.parse(read(import_node_path2.default.win32.join(dir, "instance.json")) ?? "");
      if (typeof json.launcher?.name === "string") name = json.launcher.name;
    } catch {
      continue;
    }
    out.push(game("atlauncher", folder, tileName(name || folder), dir, { exec: { file: exe, args: ["--launch", name || folder], cwd: root } }));
  }
  return out;
}
function readMinecraft(reg, appx, places) {
  return [
    ...official(reg, appx, places),
    ...multiMcLike("prism", "PrismLauncher", "prismlauncher.exe", "prismlauncher.cfg", reg, places),
    ...multiMcLike("polymc", "PolyMC", "polymc.exe", "polymc.cfg", reg, places),
    ...atlauncher(places)
  ];
}

// modules/edgeplay/registry.ts
var import_node_child_process2 = require("node:child_process");
var REG_ROOTS = [
  "HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall",
  "HKLM:\\SOFTWARE\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall",
  "HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall",
  "HKLM:\\SOFTWARE\\WOW6432Node\\Ubisoft\\Launcher\\Installs",
  "HKLM:\\SOFTWARE\\WOW6432Node\\Rockstar Games",
  "HKLM:\\SOFTWARE\\WOW6432Node\\GOG.com\\Games"
];
var UNINSTALL_ROOTS = REG_ROOTS.slice(0, 3);
var REG_TREES = ["HKCU:\\Software\\Cognosphere\\HYP", "HKCU:\\Software\\miHoYo\\HYP"];
function parseRegJson(text) {
  let raw;
  try {
    raw = JSON.parse(text.replace(/^﻿/, "").trim() || "[]");
  } catch {
    return [];
  }
  const list = Array.isArray(raw) ? raw : [raw];
  const out = [];
  for (const item of list) {
    if (!item || typeof item !== "object") continue;
    const { root, key, values } = item;
    if (typeof root !== "string" || typeof key !== "string" || !values || typeof values !== "object") continue;
    const v = {};
    for (const [name, value] of Object.entries(values)) {
      if (typeof value === "string") v[name] = value;
      else if (typeof value === "number") v[name] = String(value);
    }
    out.push({ root, key, values: v });
  }
  return out;
}
var SCRIPT = `
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$out = foreach ($root in @(${REG_ROOTS.map((r) => `'${r}'`).join(",")})) {
  if (-not (Test-Path $root)) { continue }
  foreach ($k in Get-ChildItem $root -ErrorAction SilentlyContinue) {
    $v = @{}
    foreach ($n in $k.GetValueNames()) { if ($n) { $v[$n] = [string]$k.GetValue($n) } }
    [pscustomobject]@{ root = $root; key = $k.PSChildName; values = $v }
  }
}
$out = @($out) + @(foreach ($root in @(${REG_TREES.map((r) => `'${r}'`).join(",")})) {
  if (-not (Test-Path $root)) { continue }
  $base = (Get-Item $root).Name.Length + 1
  foreach ($k in Get-ChildItem $root -Recurse -ErrorAction SilentlyContinue) {
    $v = @{}
    foreach ($n in $k.GetValueNames()) { if ($n) { $v[$n] = [string]$k.GetValue($n) } }
    if ($v.Count) { [pscustomobject]@{ root = $root; key = $k.Name.Substring($base); values = $v } }
  }
})
ConvertTo-Json -InputObject @($out) -Depth 3 -Compress
`;
function readRegistry() {
  if (process.platform !== "win32") return Promise.resolve([]);
  return new Promise((resolve, reject) => {
    (0, import_node_child_process2.execFile)(
      "powershell.exe",
      ["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-Command", SCRIPT],
      { windowsHide: true, timeout: 2e4, maxBuffer: 32 * 1024 * 1024, encoding: "utf8" },
      (err, stdout) => err ? reject(err) : resolve(parseRegJson(stdout))
    );
  });
}

// modules/edgeplay/launchers.ts
function isDir(p) {
  try {
    return import_node_fs3.default.statSync(p).isDirectory();
  } catch {
    return false;
  }
}
function isFile2(p) {
  try {
    return import_node_fs3.default.statSync(p).isFile();
  } catch {
    return false;
  }
}
function winPath(p) {
  const n = import_node_path3.default.win32.normalize(p.trim().replace(/^"|"$/g, ""));
  return n.length > 3 ? n.replace(/[\\/]+$/, "") : n;
}
function commandFile(cmd) {
  const m = /^\s*"([^"]+)"|^\s*(\S+)/.exec(cmd);
  return m ? m[1] ?? m[2] ?? "" : "";
}
function splitArgs(s) {
  const out = [];
  for (const m of s.matchAll(/"([^"]*)"|(\S+)/g)) out.push(m[1] ?? m[2]);
  return out;
}
function sizeOf(values) {
  const kb = Number(values.EstimatedSize);
  return Number.isFinite(kb) && kb > 0 ? kb * 1024 : 0;
}
function game(source, id, name, installDir, how, size = 0) {
  return { id: `${source}:${id}`, source, name, sizeOnDisk: size, updatePending: false, installDir, art: {}, ...how };
}
var uninstall = (reg) => reg.filter((k) => UNINSTALL_ROOTS.includes(k.root));
var under = (reg, suffix) => reg.filter((k) => k.root.endsWith(suffix));
var BLIZZARD_CODES = {
  prometheus: "pro",
  wow: "wow",
  fenris: "fen",
  hs_beta: "wtcg",
  s1: "s1",
  s2: "s2",
  diablo3: "d3",
  heroes: "hero",
  osi: "osi",
  w3: "w3",
  viper: "vipr",
  odin: "odin",
  lazarus: "lazr",
  zeus: "zeus",
  fore: "fore",
  auks: "auks",
  rtro: "rtro",
  wlby: "wlby",
  anbs: "anbs",
  gryphon: "gry"
};
function readBattleNet(reg) {
  const entries = uninstall(reg).filter((k) => /blizzard/i.test(k.values.Publisher ?? ""));
  const uidOf = (k) => /--uid=("?)([^"\s]+)\1/.exec(k.values.UninstallString ?? "")?.[2];
  const app = entries.find((k) => uidOf(k) === "battle.net");
  const appExe = app?.values.InstallLocation ? import_node_path3.default.win32.join(winPath(app.values.InstallLocation), "Battle.net.exe") : void 0;
  const out = [];
  for (const k of entries) {
    const uid = uidOf(k);
    const dir = k.values.InstallLocation ? winPath(k.values.InstallLocation) : "";
    if (!uid || uid === "battle.net" || !dir || !isDir(dir)) continue;
    const code = BLIZZARD_CODES[uid];
    let launcher;
    try {
      launcher = import_node_fs3.default.readdirSync(dir).find((f) => / Launcher\.exe$/i.test(f));
    } catch {
    }
    let exec;
    if (launcher) exec = { file: import_node_path3.default.win32.join(dir, launcher), args: code ? [`--productcode=${code}`] : [], cwd: dir };
    else if (appExe && isFile2(appExe)) exec = { file: appExe, args: code ? [`--exec=launch ${code.toUpperCase()}`] : [] };
    if (!exec) continue;
    out.push(game("battlenet", uid, k.values.DisplayName || import_node_path3.default.win32.basename(dir), dir, { exec }, sizeOf(k.values)));
  }
  return out;
}
function readRiot(reg) {
  const out = [];
  for (const k of uninstall(reg)) {
    const m = /^Riot Game (.+)\.([^.]*)$/.exec(k.key);
    if (!m || /^riot[_ ]client$/i.test(m[1])) continue;
    const [, product, patchline] = m;
    const client = commandFile(k.values.UninstallString ?? "");
    const dir = k.values.InstallLocation ? winPath(k.values.InstallLocation) : "";
    if (!dir || !isDir(dir) || !/RiotClientServices\.exe$/i.test(client) || !isFile2(client)) continue;
    const args = [`--launch-product=${product}`];
    if (patchline) args.push(`--launch-patchline=${patchline}`);
    out.push(game("riot", `${product}.${patchline}`, k.values.DisplayName || product, dir, { exec: { file: winPath(client), args } }, sizeOf(k.values)));
  }
  return out;
}
function readUbisoft(reg) {
  const names = new Map(uninstall(reg).flatMap((k) => /^Uplay Install (\d+)$/.exec(k.key) ? [[k.key.slice(14), k]] : []));
  const out = [];
  for (const k of under(reg, "\\Ubisoft\\Launcher\\Installs")) {
    if (!/^\d+$/.test(k.key) || !k.values.InstallDir) continue;
    const dir = winPath(k.values.InstallDir);
    if (!isDir(dir)) continue;
    const u = names.get(k.key)?.values;
    out.push(game("ubisoft", k.key, u?.DisplayName || import_node_path3.default.win32.basename(dir), dir, { launch: `uplay://launch/${k.key}/0` }, u ? sizeOf(u) : 0));
  }
  return out;
}
function readGog(reg) {
  const out = [];
  for (const k of under(reg, "\\GOG.com\\Games")) {
    const v = k.values;
    if (v.dependsOn || !v.gameName || !v.path || !v.exe) continue;
    const dir = winPath(v.path);
    const exe = winPath(v.exe);
    if (!isDir(dir) || !isFile2(exe)) continue;
    const cwd = v.workingDir ? winPath(v.workingDir) : import_node_path3.default.win32.dirname(exe);
    out.push(game("gog", k.key, v.gameName, dir, { exec: { file: exe, args: splitArgs(v.launchParam ?? ""), cwd } }));
  }
  return out;
}
function readRockstar(reg) {
  const keys = under(reg, "\\Rockstar Games");
  const rgl = keys.find((k) => k.key === "Launcher")?.values.InstallFolder;
  const launcher = rgl ? import_node_path3.default.win32.join(winPath(rgl), "Launcher.exe") : void 0;
  const out = [];
  for (const k of keys) {
    if (k.key === "Launcher" || /social club/i.test(k.key) || !k.values.InstallFolder) continue;
    const dir = winPath(k.values.InstallFolder);
    if (!isDir(dir)) continue;
    let exec;
    if (launcher && isFile2(launcher)) exec = { file: launcher, args: ["-launchTitleInFolder", dir] };
    else {
      let play;
      try {
        play = import_node_fs3.default.readdirSync(dir).find((f) => /^Play.*\.exe$/i.test(f));
      } catch {
      }
      if (play) exec = { file: import_node_path3.default.win32.join(dir, play), args: [], cwd: dir };
    }
    if (!exec) continue;
    const id = k.key.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    out.push(game("rockstar", id, import_node_path3.default.win32.basename(dir), dir, { exec }));
  }
  return out;
}
var unxml = (s) => s.replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
function parseInstallerData(xml) {
  const contentIds = [...xml.matchAll(/<contentID>\s*([^<\s]+)\s*<\/contentID>/gi)].map((m) => unxml(m[1]));
  const exes = [];
  for (const m of xml.matchAll(/<launcher\b[^>]*>([\s\S]*?)<\/launcher>/gi)) {
    const block = m[1];
    if (/<trial>\s*(1|true)\s*<\/trial>/i.test(block)) continue;
    const file = /<filePath>\s*([^<]+?)\s*<\/filePath>/i.exec(block)?.[1];
    if (!file) continue;
    const rel = unxml(file).replace(/^\[[^\]]*\]/, "").replace(/^[\\/]+/, "");
    if (/\.exe$/i.test(rel) && !import_node_path3.default.win32.isAbsolute(rel) && !rel.split(/[\\/]/).includes("..")) exes.push(rel);
  }
  return { contentIds, exes };
}
function readEa(reg) {
  const out = [];
  for (const k of uninstall(reg)) {
    if (!/EAInstaller\\.*Cleanup\.exe/i.test(k.values.UninstallString ?? "")) continue;
    const dir = k.values.InstallLocation ? winPath(k.values.InstallLocation) : "";
    if (!dir || !isDir(dir)) continue;
    let data = { contentIds: [], exes: [] };
    try {
      data = parseInstallerData(import_node_fs3.default.readFileSync(import_node_path3.default.join(dir, "__Installer", "installerdata.xml"), "utf8"));
    } catch {
    }
    const exe = data.exes.map((e) => import_node_path3.default.win32.join(dir, e)).find(isFile2);
    let how;
    if (exe) how = { exec: { file: exe, args: [], cwd: import_node_path3.default.win32.dirname(exe) } };
    else if (data.contentIds.length) how = { launch: `origin2://game/launch?offerIds=${data.contentIds.map(encodeURIComponent).join(",")}&autoDownload=1` };
    else continue;
    const id = data.contentIds[0] ?? k.key.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    out.push(game("ea", id, k.values.DisplayName || import_node_path3.default.win32.basename(dir), dir, how, sizeOf(k.values)));
  }
  return out;
}
function readXbox(list, windir = process.env.SystemRoot || "C:\\Windows") {
  const out = [];
  const explorer = import_node_path3.default.win32.join(windir, "explorer.exe");
  for (const a of list) {
    if (!a.pfn || !/^[\w.-]+_[a-z0-9]+$/i.test(a.pfn) || !a.dir || MINECRAFT_LAUNCHER_PFN.test(a.pfn)) continue;
    const dir = winPath(a.dir);
    if (!isDir(dir)) continue;
    const app = a.app && /^[\w.-]+$/.test(a.app) ? a.app : "Game";
    const folder = /\\content$/i.test(dir) ? import_node_path3.default.win32.basename(import_node_path3.default.win32.dirname(dir)) : "";
    const name = a.name && !/^ms-resource:/i.test(a.name) ? a.name : folder || a.pkg || a.pfn;
    out.push(game("xbox", a.pfn, name, dir, { exec: { file: explorer, args: [`shell:AppsFolder\\${a.pfn}!${app}`] } }));
  }
  return out;
}
function readAmazon(reg) {
  const out = [];
  for (const k of uninstall(reg)) {
    const cmd = k.values.UninstallString ?? "";
    if (!/Amazon Game Remover\.exe/i.test(cmd)) continue;
    const id = /\s-p\s+"?([\w.-]+)"?/.exec(cmd)?.[1];
    const dir = k.values.InstallLocation ? winPath(k.values.InstallLocation) : "";
    if (!id || !dir || !isDir(dir)) continue;
    out.push(game("amazon", id, k.values.DisplayName || import_node_path3.default.win32.basename(dir), dir, { launch: `amazon-games://play/${encodeURIComponent(id)}` }, sizeOf(k.values)));
  }
  return out;
}
var HOYO = [
  { re: /^hk4e/, name: "Genshin Impact", exes: ["GenshinImpact.exe", "YuanShen.exe"] },
  { re: /^hkrpg/, name: "Honkai: Star Rail", exes: ["StarRail.exe"] },
  { re: /^nap/, name: "Zenless Zone Zero", exes: ["ZenlessZoneZero.exe"] },
  { re: /^bh3/, name: "Honkai Impact 3rd", exes: ["BH3.exe"] }
];
function readHoyo(reg) {
  const out = [];
  for (const k of reg.filter((r) => /\\HYP$/i.test(r.root))) {
    const code = k.key.split("\\").pop() ?? "";
    const known = HOYO.find((h) => h.re.test(code));
    const where = k.values.GameInstallPath;
    if (!known || !where) continue;
    const dir = winPath(where);
    const exe = known.exes.map((e) => import_node_path3.default.win32.join(dir, e)).find(isFile2);
    if (!exe) continue;
    out.push(game("hoyoplay", code, known.name, dir, { exec: { file: exe, args: [], cwd: dir } }));
  }
  return out;
}
var BLOXSTRAPS = ["Bloxstrap", "Fishstrap", "Voidstrap", "Lunastrap"];
function readRoblox(reg, localAppData = process.env.LOCALAPPDATA ?? "") {
  for (const k of uninstall(reg)) {
    const fork = BLOXSTRAPS.find((b) => k.key.toLowerCase() === b.toLowerCase());
    const dir2 = k.values.InstallLocation ? winPath(k.values.InstallLocation) : "";
    if (!fork || !dir2) continue;
    const exe = import_node_path3.default.win32.join(dir2, `${fork}.exe`);
    if (isFile2(exe)) return [game("roblox", "player", "Roblox", dir2, { exec: { file: exe, args: ["-player"], cwd: dir2 } })];
  }
  const official2 = uninstall(reg).find((k) => k.key === "roblox-player")?.values.InstallLocation;
  const dirs = official2 ? [winPath(official2)] : [];
  if (localAppData) {
    const versions = import_node_path3.default.win32.join(localAppData, "Roblox", "Versions");
    try {
      const found = import_node_fs3.default.readdirSync(versions).map((v) => import_node_path3.default.win32.join(versions, v)).filter((d) => isFile2(import_node_path3.default.win32.join(d, "RobloxPlayerBeta.exe"))).sort((a, b) => import_node_fs3.default.statSync(b).mtimeMs - import_node_fs3.default.statSync(a).mtimeMs);
      dirs.push(...found);
    } catch {
    }
  }
  const dir = dirs.find((d) => isFile2(import_node_path3.default.win32.join(d, "RobloxPlayerBeta.exe")));
  return dir ? [game("roblox", "player", "Roblox", dir, { exec: { file: import_node_path3.default.win32.join(dir, "RobloxPlayerBeta.exe"), args: [], cwd: dir } })] : [];
}
var SC_CHANNELS = { LIVE: "Star Citizen", PTU: "Star Citizen PTU", EPTU: "Star Citizen EPTU", "TECH-PREVIEW": "Star Citizen Tech Preview", HOTFIX: "Star Citizen Hotfix" };
function starCitizenRoots(log) {
  const out = [];
  for (const m of log.matchAll(/([A-Za-z]:(?:\\\\|\\|\/)[^"\n]*?StarCitizen)(?:\\\\|\\|\/)(?:LIVE|PTU|EPTU|TECH-PREVIEW|HOTFIX)\b/g)) {
    const root = winPath(m[1].replace(/\\\\/g, "\\"));
    const i = out.findIndex((r) => r.toLowerCase() === root.toLowerCase());
    if (i >= 0) out.splice(i, 1);
    out.push(root);
  }
  return out;
}
function readRsi(reg, appData = process.env.APPDATA ?? "", programFiles = process.env.ProgramFiles ?? "C:\\Program Files") {
  const entry = uninstall(reg).find((k) => /Uninstall RSI Launcher\.exe/i.test(k.values.UninstallString ?? ""));
  const launcherDir = entry ? import_node_path3.default.win32.dirname(commandFile(entry.values.UninstallString)) : import_node_path3.default.win32.join(programFiles, "Roberts Space Industries", "RSI Launcher");
  const launcher = import_node_path3.default.win32.join(launcherDir, "RSI Launcher.exe");
  if (!isFile2(launcher)) return [];
  const roots = [import_node_path3.default.win32.join(programFiles, "Roberts Space Industries", "StarCitizen")];
  const logs = import_node_path3.default.join(appData, "rsilauncher", "logs");
  try {
    for (const f of import_node_fs3.default.readdirSync(logs).filter((f2) => /\.log$/i.test(f2)).sort()) {
      roots.push(...starCitizenRoots(import_node_fs3.default.readFileSync(import_node_path3.default.join(logs, f), "utf8")));
    }
  } catch {
  }
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  for (const root of roots.reverse()) {
    for (const [channel, name] of Object.entries(SC_CHANNELS)) {
      const dir = import_node_path3.default.win32.join(root, channel);
      if (seen.has(channel) || !isFile2(import_node_path3.default.win32.join(dir, "Bin64", "StarCitizen.exe"))) continue;
      seen.add(channel);
      out.push(game("rsi", channel.toLowerCase(), name, dir, { exec: { file: launcher, args: [], cwd: launcherDir } }));
    }
  }
  return out;
}
function readLaunchers(reg, known = [], appx = [], places = {}) {
  const taken = known.map((g) => winPath(g.installDir).toLowerCase() + "\\");
  const inKnown = (dir) => {
    const d = dir.toLowerCase() + "\\";
    return taken.some((t) => d.startsWith(t) || t.startsWith(d));
  };
  const seen = /* @__PURE__ */ new Set();
  const out = [];
  const p = {
    appData: places.appData ?? process.env.APPDATA ?? "",
    localAppData: places.localAppData ?? process.env.LOCALAPPDATA ?? "",
    programFiles: places.programFiles ?? process.env.ProgramFiles ?? "C:\\Program Files",
    programFilesX86: places.programFilesX86 ?? process.env["ProgramFiles(x86)"] ?? "C:\\Program Files (x86)"
  };
  const readers = [readBattleNet, readRiot, readUbisoft, readGog, readRockstar, readEa, readAmazon, readHoyo].map((r) => () => r(reg));
  readers.push(
    () => readXbox(appx),
    () => readRsi(reg, p.appData, p.programFiles),
    () => readRoblox(reg, p.localAppData),
    () => readMinecraft(reg, appx, p)
  );
  for (const read2 of readers) {
    let found;
    try {
      found = read2();
    } catch {
      continue;
    }
    for (const g of found) {
      if (seen.has(g.id) || inKnown(g.installDir)) continue;
      seen.add(g.id);
      out.push(g);
    }
  }
  return out;
}

// modules/edgeplay/storeart.ts
var import_node_fs4 = __toESM(require("node:fs"), 1);
var import_node_path4 = __toESM(require("node:path"), 1);
var SEARCH = "https://store.steampowered.com/api/storesearch/";
var CDN = "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps";
var RETRY_MS = 7 * 24 * 36e5;
var TIMEOUT_MS = 1e4;
var SGDB = "https://cdn2.steamgriddb.com";
var KNOWN_ART = {
  rsi: {
    cover: `${SGDB}/grid/16170aed36104ea489ad3ab4683a8557.png`,
    hero: `${SGDB}/hero/92a795b46873063e419773b4f310fc29.jpg`,
    logo: `${SGDB}/logo/0b8becede7a3559aa2deeff99c51d9c6.png`
  },
  roblox: {
    cover: `${SGDB}/grid/15c08959e5e7b1930cb81c503058b4c4.png`,
    hero: `${SGDB}/hero/1e3b2280c3c02e5e9a89259bdf6e887c.png`,
    logo: `${SGDB}/logo/05959582fd11fd858d3280739df2b715.png`
  }
};
async function addKnownArt(g, urls, artDir) {
  const kinds = Object.keys(urls);
  const files = await Promise.all(kinds.map((k) => cacheArt(urls[k], artDir)));
  kinds.forEach((k, i) => {
    if (files[i]) g.art[k] = files[i];
  });
}
function normalizeName(name) {
  return name.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[®™©]/g, "").replace(/[’']/g, "").replace(/^tom clancys\s+/, "").replace(/[^a-z0-9]+/g, " ").trim();
}
function pickApp(name, items) {
  if (!Array.isArray(items)) return null;
  const want = normalizeName(name);
  if (!want) return null;
  for (const it of items.slice(0, 10)) {
    if (!it || typeof it !== "object") continue;
    const { id, name: n } = it;
    if (typeof id === "number" && Number.isInteger(id) && id > 0 && typeof n === "string" && normalizeName(n) === want) return id;
  }
  return null;
}
function readLookup(file) {
  try {
    const raw = JSON.parse(import_node_fs4.default.readFileSync(file, "utf8"));
    return raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  } catch {
    return {};
  }
}
async function search(name) {
  try {
    const url = `${SEARCH}?term=${encodeURIComponent(name)}&l=english&cc=US`;
    const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!res.ok) return void 0;
    const body = await res.json();
    return pickApp(name, body.items);
  } catch {
    return void 0;
  }
}
async function addStoreArt(games, artDir, now = Date.now()) {
  if (games.length === 0) return;
  const file = import_node_path4.default.join(artDir, "store-lookup.json");
  const lookup = readLookup(file);
  let dirty = false;
  for (const g of games) {
    const known = KNOWN_ART[g.source];
    if (known) {
      await addKnownArt(g, known, artDir);
      continue;
    }
    const key = normalizeName(g.name);
    if (!key) continue;
    let entry = lookup[key];
    if (!entry || entry.appid === null && now - entry.at > RETRY_MS) {
      const appid = await search(g.name);
      if (appid === void 0) continue;
      entry = lookup[key] = { appid, at: now };
      dirty = true;
    }
    if (!entry.appid) continue;
    const base = `${CDN}/${entry.appid}`;
    const [cover, hero, logo, header] = await Promise.all([
      cacheArt(`${base}/library_600x900_2x.jpg`, artDir),
      cacheArt(`${base}/library_hero.jpg`, artDir),
      cacheArt(`${base}/logo.png`, artDir),
      cacheArt(`${base}/header.jpg`, artDir)
    ]);
    if (cover) g.art.cover = cover;
    if (hero) g.art.hero = hero;
    if (logo) g.art.logo = logo;
    if (header) g.art.header = header;
  }
  if (dirty) {
    try {
      import_node_fs4.default.mkdirSync(artDir, { recursive: true });
      import_node_fs4.default.writeFileSync(`${file}.tmp`, JSON.stringify(lookup));
      import_node_fs4.default.renameSync(`${file}.tmp`, file);
    } catch {
    }
  }
}

// modules/edgeplay/xbox.ts
var import_node_child_process3 = require("node:child_process");
var SCRIPT2 = `
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$out = foreach ($p in Get-AppxPackage -ErrorAction SilentlyContinue) {
  if ($p.IsFramework -or $p.IsResourcePackage -or $p.SignatureKind -ne 'Store' -or -not $p.InstallLocation) { continue }
  $cfg = Join-Path $p.InstallLocation 'MicrosoftGame.config'
  # Minecraft's launcher and Bedrock edition are Store packages without a game config.
  $extra = @{ 'Microsoft.4297127D64EC6' = 'Minecraft Launcher'; 'Microsoft.MinecraftUWP' = 'Minecraft for Windows' }
  if (-not (Test-Path -LiteralPath $cfg) -and -not $extra.ContainsKey($p.Name)) { continue }
  $app = $null; $name = $extra[$p.Name]
  try { $m = [xml](Get-Content -LiteralPath (Join-Path $p.InstallLocation 'AppxManifest.xml') -Raw); $app = @($m.Package.Applications.Application)[0].Id } catch {}
  if (-not $name) { try { $g = [xml](Get-Content -LiteralPath $cfg -Raw); $name = $g.Game.ShellVisuals.DefaultDisplayName } catch {} }
  [pscustomobject]@{ pfn = $p.PackageFamilyName; dir = $p.InstallLocation; app = [string]$app; name = [string]$name; pkg = $p.Name }
}
ConvertTo-Json -InputObject @($out) -Compress
`;
function parseAppxJson(text) {
  let raw;
  try {
    raw = JSON.parse(text.replace(/^﻿/, "").trim() || "[]");
  } catch {
    return [];
  }
  const list = Array.isArray(raw) ? raw : [raw];
  const out = [];
  for (const item of list) {
    if (!item || typeof item !== "object") continue;
    const o = item;
    if (typeof o.pfn !== "string" || typeof o.dir !== "string") continue;
    const s = (v) => typeof v === "string" && v ? v : null;
    out.push({ pfn: o.pfn, dir: o.dir, app: s(o.app), name: s(o.name), pkg: s(o.pkg) });
  }
  return out;
}
function readAppx() {
  if (process.platform !== "win32") return Promise.resolve([]);
  return new Promise((resolve, reject) => {
    (0, import_node_child_process3.execFile)(
      "powershell.exe",
      ["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-Command", SCRIPT2],
      { windowsHide: true, timeout: 3e4, maxBuffer: 8 * 1024 * 1024, encoding: "utf8" },
      (err, stdout) => err ? reject(err) : resolve(parseAppxJson(stdout))
    );
  });
}

// modules/edgeplay/types.ts
var EDGEPLAY_ID = "edgeplay";
var MINECRAFT_SOURCES = /* @__PURE__ */ new Set(["minecraft", "prism", "polymc", "atlauncher"]);
var VIEW_IDS = ["featured", "grid", "shelf", "carousel", "list", "cartridges", "horizon", "moons"];

// modules/edgeplay/library.ts
var DAY_MS = 864e5;
var SORTS = ["recent", "playtime", "name"];
var isObj = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
var isNum = (v) => typeof v === "number" && Number.isFinite(v);
function parseFlags(raw) {
  const out = {};
  if (!isObj(raw)) return out;
  for (const [k, v] of Object.entries(raw)) if (typeof v === "boolean") out[k] = v;
  return out;
}
function parseSaved(raw) {
  const saved = { favorites: {}, hidden: {}, sort: "recent", view: "featured", animations: true, consoleKeys: false, sessions: {} };
  if (!isObj(raw)) return saved;
  saved.favorites = parseFlags(raw.favorites);
  saved.hidden = parseFlags(raw.hidden);
  if (SORTS.includes(raw.sort)) saved.sort = raw.sort;
  if (VIEW_IDS.includes(raw.view)) saved.view = raw.view;
  if (typeof raw.animations === "boolean") saved.animations = raw.animations;
  if (typeof raw.consoleKeys === "boolean") saved.consoleKeys = raw.consoleKeys;
  if (isObj(raw.sessions)) {
    for (const [id, s] of Object.entries(raw.sessions)) {
      if (isObj(s) && isNum(s.lastPlayed) && isNum(s.playtimeMin)) {
        saved.sessions[id] = { lastPlayed: s.lastPlayed, playtimeMin: s.playtimeMin };
      }
    }
  }
  if (isObj(raw.current) && typeof raw.current.id === "string" && isNum(raw.current.since)) {
    saved.current = { id: raw.current.id, since: raw.current.since };
  }
  return saved;
}
var isHidden = (g, saved) => saved.hidden[g.id] ?? (g.steamHidden || g.tool || false);
function toViews(games, saved, artUrl) {
  return games.map((g) => {
    const session = saved.sessions[g.id];
    const lastPlayed = Math.max(g.lastPlayed ?? 0, session?.lastPlayed ?? 0) || void 0;
    const view = {
      id: g.id,
      source: g.source,
      name: g.name,
      sizeOnDisk: g.sizeOnDisk,
      lastPlayed,
      playtimeMin: g.playtimeMin ?? session?.playtimeMin,
      updatePending: g.updatePending,
      favorite: saved.favorites[g.id] ?? g.steamFavorite ?? false,
      hidden: isHidden(g, saved)
    };
    if (g.art.cover) view.cover = artUrl(g.art.cover);
    if (g.art.hero) view.hero = artUrl(g.art.hero);
    if (g.art.logo) view.logo = artUrl(g.art.logo);
    if (g.art.header) view.header = artUrl(g.art.header);
    return view;
  });
}
var byName = (a, b) => a.name.localeCompare(b.name, void 0, { sensitivity: "base" });
function sortGames(list, by, runningId) {
  const order = (a, b) => {
    if (by === "name") return byName(a, b);
    if (by === "playtime") return (b.playtimeMin ?? 0) - (a.playtimeMin ?? 0) || byName(a, b);
    const la = a.lastPlayed ?? 0;
    const lb = b.lastPlayed ?? 0;
    return lb - la || byName(a, b);
  };
  return [...list].sort((a, b) => {
    const ra = a.id === runningId ? 0 : 1;
    const rb = b.id === runningId ? 0 : 1;
    return ra - rb || order(a, b);
  });
}
function pickSurprise(list, now, runningId, rand = Math.random) {
  const pool = list.filter((g) => !g.hidden && g.id !== runningId);
  if (pool.length === 0) return void 0;
  const weights = pool.map(
    (g) => g.lastPlayed === void 0 ? 366 : 1 + Math.min(Math.max((now - g.lastPlayed) / DAY_MS, 0), 365)
  );
  const total = weights.reduce((a, b) => a + b, 0);
  let target = rand() * total;
  for (let i = 0; i < pool.length; i++) {
    target -= weights[i];
    if (target < 0) return pool[i].id;
  }
  return pool[pool.length - 1].id;
}
function trackRunning(saved, runningId, now) {
  const cur = saved.current;
  if (cur && cur.id === runningId) return { saved, changed: false };
  if (!cur && runningId === null) return { saved, changed: false };
  const next = { ...saved, sessions: { ...saved.sessions } };
  if (cur) {
    const minutes = Math.max(0, Math.round((now - cur.since) / 6e4));
    next.sessions[cur.id] = {
      lastPlayed: now,
      playtimeMin: (saved.sessions[cur.id]?.playtimeMin ?? 0) + minutes
    };
    delete next.current;
  }
  if (runningId !== null) next.current = { id: runningId, since: now };
  return { saved: next, changed: true };
}

// modules/edgeplay/steam.ts
var import_node_child_process4 = require("node:child_process");
var import_node_fs5 = __toESM(require("node:fs"), 1);
var import_node_path5 = __toESM(require("node:path"), 1);

// modules/edgeplay/vdf.ts
function tokenize(text) {
  const out = [];
  let i = 0;
  const n = text.length;
  while (i < n) {
    const c = text[i];
    if (c === " " || c === "	" || c === "\r" || c === "\n") {
      i++;
    } else if (c === "/" && text[i + 1] === "/") {
      while (i < n && text[i] !== "\n") i++;
    } else if (c === "{") {
      out.push({ t: "open" });
      i++;
    } else if (c === "}") {
      out.push({ t: "close" });
      i++;
    } else if (c === '"') {
      i++;
      let v = "";
      let closed = false;
      while (i < n) {
        const d = text[i];
        if (d === "\\" && i + 1 < n) {
          const e = text[i + 1];
          v += e === "n" ? "\n" : e === "t" ? "	" : e;
          i += 2;
        } else if (d === '"') {
          closed = true;
          i++;
          break;
        } else {
          v += d;
          i++;
        }
      }
      if (!closed) throw new Error("VDF: unterminated string");
      out.push({ t: "str", v });
    } else {
      let v = "";
      while (i < n && !/[\s{}"]/.test(text.charAt(i))) v += text.charAt(i++);
      out.push({ t: "str", v });
    }
  }
  return out;
}
function parseVdf(text) {
  const tokens = tokenize(text);
  let pos = 0;
  function block(top) {
    const obj = {};
    for (; ; ) {
      const tok = tokens[pos++];
      if (!tok) {
        if (top) return obj;
        throw new Error("VDF: unbalanced braces");
      }
      if (tok.t === "close") {
        if (top) throw new Error("VDF: unbalanced braces");
        return obj;
      }
      if (tok.t === "open") throw new Error("VDF: unexpected {");
      const next = tokens[pos++];
      if (!next) throw new Error("VDF: key without value");
      if (next.t === "str") obj[tok.v] = next.v;
      else if (next.t === "open") obj[tok.v] = block(false);
      else throw new Error("VDF: unexpected }");
    }
  }
  return block(true);
}
function getCI(obj, ...path7) {
  let cur = obj;
  for (const key of path7) {
    if (cur === void 0 || typeof cur === "string") return void 0;
    const want = key.toLowerCase();
    const found = Object.keys(cur).find((k) => k.toLowerCase() === want);
    cur = found === void 0 ? void 0 : cur[found];
  }
  return cur;
}

// modules/edgeplay/steam-parse.ts
function asObj(v) {
  return typeof v === "object" ? v : void 0;
}
function asStr(v) {
  return typeof v === "string" ? v : void 0;
}
function libraryPaths(text) {
  try {
    const folders = asObj(getCI(parseVdf(text), "libraryfolders"));
    if (!folders) return [];
    const out = [];
    for (const entry of Object.values(folders)) {
      const p = typeof entry === "object" ? asStr(getCI(entry, "path")) : void 0;
      if (p) out.push(p);
    }
    return out;
  } catch {
    return [];
  }
}
function parseAppManifest(text) {
  let state;
  try {
    state = asObj(getCI(parseVdf(text), "appstate"));
  } catch {
    return null;
  }
  if (!state) return null;
  const appid = asStr(getCI(state, "appid"));
  const name = asStr(getCI(state, "name"));
  if (!appid || !name) return null;
  const last = Number(asStr(getCI(state, "LastPlayed")));
  const manifest = {
    appid,
    name,
    installdir: asStr(getCI(state, "installdir")) ?? "",
    sizeOnDisk: Number(asStr(getCI(state, "SizeOnDisk"))) || 0,
    stateFlags: Number(asStr(getCI(state, "StateFlags"))) || 0
  };
  if (last > 0) manifest.lastPlayed = last * 1e3;
  return manifest;
}
function updatePending(flags) {
  return flags !== 4;
}
function parsePlaytimes(text) {
  const out = /* @__PURE__ */ new Map();
  try {
    const apps = asObj(getCI(parseVdf(text), "UserLocalConfigStore", "Software", "Valve", "Steam", "apps"));
    if (!apps) return out;
    for (const [appid, entry] of Object.entries(apps)) {
      if (typeof entry !== "object") continue;
      const item = {};
      const play = Number(asStr(getCI(entry, "Playtime")));
      const last = Number(asStr(getCI(entry, "LastPlayed")));
      if (play > 0) item.playtimeMin = play;
      if (last > 0) item.lastPlayed = last * 1e3;
      out.set(appid, item);
    }
  } catch {
  }
  return out;
}
function parseCollections(text) {
  const result = { favorites: /* @__PURE__ */ new Set(), hidden: /* @__PURE__ */ new Set() };
  try {
    const entries = JSON.parse(text);
    if (!Array.isArray(entries)) return result;
    for (const entry of entries) {
      if (!Array.isArray(entry)) continue;
      const key = entry[0];
      const target = key === "user-collections.favorite" ? result.favorites : key === "user-collections.hidden" ? result.hidden : null;
      if (!target) continue;
      const value = entry[1]?.value;
      if (typeof value !== "string") continue;
      const parsed = JSON.parse(value);
      const removed = new Set(Array.isArray(parsed.removed) ? parsed.removed.map(String) : []);
      for (const id of Array.isArray(parsed.added) ? parsed.added.map(String) : []) {
        if (!removed.has(id)) target.add(id);
      }
    }
  } catch {
    return { favorites: /* @__PURE__ */ new Set(), hidden: /* @__PURE__ */ new Set() };
  }
  return result;
}
var TOOL_APPIDS = /* @__PURE__ */ new Set(["228980", "250820", "993090"]);
function isTool(appid, name) {
  return TOOL_APPIDS.has(appid) || /redistributable|steamvr|proton|steam linux runtime/i.test(name);
}
function steamLaunchUri(appid) {
  return `steam://rungameid/${appid}`;
}
function parseRegValue(stdout, name) {
  for (const line of stdout.split(/\r?\n/)) {
    const m = /^\s*(\S+)\s+(REG_\w+)\s*(.*?)\s*$/.exec(line);
    if (!m || (m[1] ?? "").toLowerCase() !== name.toLowerCase()) continue;
    const value = m[3] ?? "";
    if (m[2] === "REG_DWORD") {
      const n = Number(value);
      return Number.isFinite(n) ? String(n) : void 0;
    }
    return value;
  }
  return void 0;
}

// modules/edgeplay/steam.ts
function isFile3(p) {
  try {
    return import_node_fs5.default.statSync(p).isFile();
  } catch {
    return false;
  }
}
function readText(p) {
  try {
    return import_node_fs5.default.readFileSync(p, "utf8");
  } catch {
    return void 0;
  }
}
var ART_NAMES = {
  cover: { exact: ["library_600x900.jpg", "library_capsule.jpg"], suffixed: /^library_capsule_.+\.jpg$/i },
  hero: { exact: ["library_hero.jpg"], suffixed: /^library_hero_(?!blur).+\.jpg$/i },
  logo: { exact: ["logo.png"], suffixed: /^logo_.+\.png$/i },
  header: { exact: ["library_header.jpg"], suffixed: /^library_header_.+\.jpg$/i }
};
function listArt(steamPath, appid) {
  const cache = import_node_path5.default.join(steamPath, "appcache", "librarycache");
  const root = import_node_path5.default.join(cache, appid);
  const files = [];
  try {
    for (const entry of import_node_fs5.default.readdirSync(root, { withFileTypes: true })) {
      if (entry.isFile()) {
        files.push({ dir: root, name: entry.name });
      } else if (entry.isDirectory()) {
        const dir = import_node_path5.default.join(root, entry.name);
        try {
          for (const sub of import_node_fs5.default.readdirSync(dir, { withFileTypes: true })) {
            if (sub.isFile()) files.push({ dir, name: sub.name });
          }
        } catch {
        }
      }
    }
  } catch {
  }
  return { cache, appid, files };
}
function pickArt(listing, kind) {
  const { exact, suffixed } = ART_NAMES[kind];
  for (const name of exact) {
    const hit2 = listing.files.find((f) => f.name.toLowerCase() === name);
    if (hit2) return import_node_path5.default.join(hit2.dir, hit2.name);
  }
  const hit = listing.files.find((f) => suffixed.test(f.name));
  if (hit) return import_node_path5.default.join(hit.dir, hit.name);
  for (const name of exact) {
    const flat = import_node_path5.default.join(listing.cache, `${listing.appid}_${name}`);
    if (isFile3(flat)) return flat;
  }
  return void 0;
}
function libraries(steamPath) {
  const text = readText(import_node_path5.default.join(steamPath, "steamapps", "libraryfolders.vdf"));
  const listed = text ? libraryPaths(text) : [];
  const seen = /* @__PURE__ */ new Set();
  const out = [];
  for (const p of [steamPath, ...listed]) {
    const key = import_node_path5.default.normalize(p).toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(p);
  }
  return out;
}
async function readSteam(paths) {
  if (!paths) return [];
  const { steamPath, userId } = paths;
  const config = userId ? import_node_path5.default.join(steamPath, "userdata", userId, "config") : void 0;
  const localText = config ? readText(import_node_path5.default.join(config, "localconfig.vdf")) : void 0;
  const playtimes = localText ? parsePlaytimes(localText) : /* @__PURE__ */ new Map();
  const collText = config ? readText(import_node_path5.default.join(config, "cloudstorage", "cloud-storage-namespace-1.json")) : void 0;
  const collections = collText ? parseCollections(collText) : { favorites: /* @__PURE__ */ new Set(), hidden: /* @__PURE__ */ new Set() };
  const games = [];
  const seenIds = /* @__PURE__ */ new Set();
  for (const library of libraries(steamPath)) {
    const apps = import_node_path5.default.join(library, "steamapps");
    let files;
    try {
      files = import_node_fs5.default.readdirSync(apps).filter((f) => /^appmanifest_\d+\.acf$/i.test(f));
    } catch {
      continue;
    }
    for (const file of files) {
      const text = readText(import_node_path5.default.join(apps, file));
      const manifest = text ? parseAppManifest(text) : null;
      if (!manifest || seenIds.has(manifest.appid)) continue;
      const common = import_node_path5.default.join(apps, "common");
      const installDir = import_node_path5.default.join(common, manifest.installdir);
      const inside = import_node_path5.default.relative(common, installDir);
      if (!inside || inside === ".." || inside.startsWith(`..${import_node_path5.default.sep}`) || import_node_path5.default.isAbsolute(inside)) continue;
      seenIds.add(manifest.appid);
      const played = playtimes.get(manifest.appid);
      const game2 = {
        id: `steam:${manifest.appid}`,
        source: "steam",
        name: manifest.name,
        sizeOnDisk: manifest.sizeOnDisk,
        updatePending: updatePending(manifest.stateFlags),
        installDir,
        launch: steamLaunchUri(manifest.appid),
        art: {},
        steamFavorite: collections.favorites.has(manifest.appid),
        steamHidden: collections.hidden.has(manifest.appid)
      };
      const lastPlayed = Math.max(manifest.lastPlayed ?? 0, played?.lastPlayed ?? 0);
      if (lastPlayed > 0) game2.lastPlayed = lastPlayed;
      if (played?.playtimeMin !== void 0) game2.playtimeMin = played.playtimeMin;
      const art = listArt(steamPath, manifest.appid);
      const cover = pickArt(art, "cover");
      const hero = pickArt(art, "hero");
      const logo = pickArt(art, "logo");
      if (cover) game2.art.cover = cover;
      if (hero) game2.art.hero = hero;
      if (logo) game2.art.logo = logo;
      const header = pickArt(art, "header");
      if (header) game2.art.header = header;
      if (isTool(manifest.appid, manifest.name)) game2.tool = true;
      games.push(game2);
    }
  }
  return games;
}
function regQuery(key, name, strict = false) {
  return new Promise((resolve, reject) => {
    (0, import_node_child_process4.execFile)("reg.exe", ["query", key, "/v", name], { windowsHide: true, timeout: 5e3 }, (err, stdout) => {
      if (err) return strict && err.code !== 1 ? reject(err) : resolve(null);
      resolve(parseRegValue(String(stdout), name) ?? null);
    });
  });
}
function newestUser(steamPath) {
  let best;
  try {
    for (const entry of import_node_fs5.default.readdirSync(import_node_path5.default.join(steamPath, "userdata"), { withFileTypes: true })) {
      if (!entry.isDirectory() || entry.name === "0") continue;
      try {
        const mtime = import_node_fs5.default.statSync(import_node_path5.default.join(steamPath, "userdata", entry.name, "config", "localconfig.vdf")).mtimeMs;
        if (!best || mtime > best.mtime) best = { id: entry.name, mtime };
      } catch {
      }
    }
  } catch {
  }
  return best?.id;
}
async function steamPaths() {
  const raw = await regQuery("HKCU\\Software\\Valve\\Steam", "SteamPath");
  if (!raw) return null;
  const steamPath = import_node_path5.default.normalize(raw);
  try {
    if (!import_node_fs5.default.statSync(steamPath).isDirectory()) return null;
  } catch {
    return null;
  }
  const active = await regQuery("HKCU\\Software\\Valve\\Steam\\ActiveProcess", "ActiveUser");
  const userId = active && active !== "0" ? active : newestUser(steamPath);
  return userId ? { steamPath, userId } : { steamPath };
}
async function steamRunningAppId() {
  const id = await regQuery("HKCU\\Software\\Valve\\Steam", "RunningAppID", true);
  return id && id !== "0" ? id : null;
}

// modules/edgeplay/hub.ts
var POLL_MS = 5e3;
var RESCAN_DEBOUNCE_MS = 2e3;
var RAISE_WAIT_MS = 3e4;
var ART_ROUTE = /^\/art\/([a-f0-9]{40})\.(jpg|png)$/;
var SORTS2 = ["recent", "playtime", "name"];
function readJson(file) {
  try {
    return JSON.parse(import_node_fs6.default.readFileSync(file, "utf8"));
  } catch {
    return void 0;
  }
}
function writeJson(file, value) {
  import_node_fs6.default.mkdirSync(import_node_path6.default.dirname(file), { recursive: true });
  const tmp = `${file}.tmp`;
  import_node_fs6.default.writeFileSync(tmp, JSON.stringify(value));
  import_node_fs6.default.renameSync(tmp, file);
}
function isDir2(p) {
  try {
    return import_node_fs6.default.statSync(p).isDirectory();
  } catch {
    return false;
  }
}
function defaultOpen(uri) {
  const child = (0, import_node_child_process5.spawn)("rundll32.exe", ["url.dll,FileProtocolHandler", uri], {
    detached: true,
    stdio: "ignore",
    windowsHide: true
  });
  child.on("error", () => {
  });
  child.unref();
}
function defaultRun(exec) {
  const child = (0, import_node_child_process5.spawn)(exec.file, exec.args, { cwd: exec.cwd, detached: true, stdio: "ignore" });
  child.on("error", () => {
  });
  child.unref();
}
var invalid = () => new import_module.ModuleError((0, import_i18n.tr)("Invalid request", "Requ\xEAte invalide"));
var gone = () => new import_module.ModuleError((0, import_i18n.tr)("This game is no longer installed", "Ce jeu n'est plus install\xE9"));
function createEdgePlay(overrides = {}) {
  let ctx;
  let steamRoot;
  const defaults = {
    async scan(artDir2) {
      const paths = await steamPaths().catch(() => null);
      steamRoot = paths?.steamPath;
      const [steam, epic, reg, appx] = await Promise.all([
        readSteam(paths).catch((err) => (ctx.log.warn("Steam scan failed:", String(err)), [])),
        readEpic(artDir2).catch((err) => (ctx.log.warn("Epic scan failed:", String(err)), [])),
        readRegistry().catch((err) => (ctx.log.warn("launchers scan failed:", String(err)), [])),
        readAppx().catch((err) => (ctx.log.warn("Xbox scan failed:", String(err)), []))
      ]);
      const others = readLaunchers(reg, [...steam, ...epic], appx);
      await addStoreArt(others.filter((g) => !MINECRAFT_SOURCES.has(g.source)), artDir2).catch((err) => ctx.log.warn("store art failed:", String(err)));
      return [...steam, ...epic, ...others];
    },
    steamRunning: steamRunningAppId,
    open: defaultOpen,
    run: defaultRun,
    now: Date.now,
    watchDirs(games2) {
      const out = /* @__PURE__ */ new Set();
      if (steamRoot) out.add(import_node_path6.default.join(steamRoot, "steamapps"));
      for (const g of games2) if (g.source === "steam") out.add(import_node_path6.default.dirname(import_node_path6.default.dirname(g.installDir)));
      const programData = process.env.ProgramData;
      if (programData) {
        out.add(import_node_path6.default.join(programData, "Epic", "EpicGamesLauncher", "Data", "Manifests"));
        out.add(import_node_path6.default.join(programData, "Riot Games", "Metadata"));
        out.add(import_node_path6.default.join(programData, "Battle.net", "Agent"));
      }
      for (const g of games2) {
        if (g.source === "steam" || g.source === "epic") continue;
        out.add(import_node_path6.default.dirname(g.installDir));
        if (g.source === "xbox" && /\\content$/i.test(g.installDir)) out.add(import_node_path6.default.dirname(import_node_path6.default.dirname(g.installDir)));
      }
      return [...out];
    }
  };
  const deps = {
    ...defaults,
    ...overrides,
    front: overrides.front ?? new FrontHelper(),
    raiser: overrides.raiser ?? new FrontHelper()
  };
  let saved = parseSaved(void 0);
  let games = [];
  let scannedAt = 0;
  let signature = "";
  let ready = Promise.resolve();
  let scanning;
  let again = false;
  let stopped = true;
  let pollTimer;
  let polling = false;
  let firstPoll = true;
  let debounce;
  const watchers = /* @__PURE__ */ new Map();
  const art = /* @__PURE__ */ new Map();
  const stateFile = () => import_node_path6.default.join(ctx.dir, "state.json");
  const artDir = () => import_node_path6.default.join(ctx.dir, "art");
  function artUrl(file) {
    const ext = import_node_path6.default.extname(file).toLowerCase();
    const kind = ext === ".jpg" || ext === ".jpeg" ? "jpg" : ext === ".png" ? "png" : void 0;
    if (!kind) return void 0;
    let mtime = 0;
    try {
      mtime = import_node_fs6.default.statSync(file).mtimeMs;
    } catch {
    }
    const key = (0, import_node_crypto2.createHash)("sha1").update(`${file}|${mtime}`).digest("hex");
    art.set(key, file);
    return `/m/${EDGEPLAY_ID}/art/${key}.${kind}`;
  }
  function snapshot() {
    const views = toViews(games, saved, artUrl);
    return {
      games: sortGames(views, saved.sort, saved.current?.id),
      sort: saved.sort,
      view: saved.view,
      animations: saved.animations,
      consoleKeys: saved.consoleKeys,
      running: saved.current ?? null,
      scannedAt
    };
  }
  function save() {
    try {
      writeJson(stateFile(), saved);
    } catch (err) {
      ctx.log.warn("could not save state.json:", String(err));
    }
  }
  function commit() {
    save();
    const s = snapshot();
    ctx.broadcast("changed", s);
    return s;
  }
  function syncWatchers() {
    if (stopped) return;
    let wanted = [];
    try {
      wanted = deps.watchDirs(games).filter(isDir2);
    } catch (err) {
      ctx.log.warn("watch folders failed:", String(err));
    }
    const keys = new Map(wanted.map((d) => [import_node_path6.default.normalize(d).toLowerCase(), d]));
    for (const [key, w] of watchers) {
      if (!keys.has(key)) {
        w.close();
        watchers.delete(key);
      }
    }
    for (const [key, dir] of keys) {
      if (watchers.has(key)) continue;
      try {
        const w = import_node_fs6.default.watch(dir, () => {
          clearTimeout(debounce);
          debounce = setTimeout(() => void rescan(), RESCAN_DEBOUNCE_MS);
          debounce.unref?.();
        });
        w.on("error", () => {
          w.close();
          watchers.delete(key);
        });
        watchers.set(key, w);
      } catch (err) {
        ctx.log.warn(`cannot watch ${dir}:`, String(err));
      }
    }
  }
  async function scanOnce() {
    try {
      games = await deps.scan(artDir());
    } catch (err) {
      ctx.log.warn("library scan failed:", String(err));
    }
    scannedAt = deps.now();
    syncWatchers();
    const s = snapshot();
    const sig = JSON.stringify(s.games);
    if (sig !== signature) {
      signature = sig;
      ctx.broadcast("changed", s);
    }
  }
  function rescan() {
    if (scanning) {
      again = true;
      return scanning;
    }
    scanning = (async () => {
      try {
        do {
          again = false;
          await scanOnce();
        } while (again && !stopped);
      } finally {
        scanning = void 0;
      }
    })();
    return scanning;
  }
  const ignored = (g) => g.tool === true || isHidden(g, saved);
  async function detectRunning() {
    let appid;
    try {
      appid = await deps.steamRunning();
    } catch {
      return void 0;
    }
    const steamGame = appid ? games.find((g) => g.id === `steam:${appid}`) : void 0;
    if (appid && !(steamGame && ignored(steamGame))) return `steam:${appid}`;
    const candidates = games.filter((g) => g.installDir && !ignored(g));
    if (candidates.length === 0) return null;
    let i;
    try {
      i = await deps.front.running(candidates.map((g) => g.installDir));
    } catch {
      return void 0;
    }
    return i >= 0 ? candidates[i]?.id ?? null : null;
  }
  async function poll() {
    if (polling || stopped) return;
    polling = true;
    try {
      await ready;
      const id = await detectRunning();
      if (stopped || id === void 0) return;
      const before = saved.current;
      const now = deps.now();
      let base = saved;
      if (firstPoll && before && before.id !== id) {
        const { current: _stale, ...rest } = saved;
        base = {
          ...rest,
          sessions: {
            ...saved.sessions,
            [before.id]: { lastPlayed: before.since, playtimeMin: saved.sessions[before.id]?.playtimeMin ?? 0 }
          }
        };
      }
      firstPoll = false;
      const next = trackRunning(base, id, now);
      if (next.changed || base !== saved) {
        saved = next.saved;
        commit();
      }
      if (before?.id !== saved.current?.id || before?.since !== saved.current?.since) {
        ctx.broadcast("running", saved.current ?? null);
      }
    } catch (err) {
      ctx.log.warn("running poll failed:", String(err));
    } finally {
      polling = false;
    }
  }
  async function launch(game2) {
    if (!isDir2(game2.installDir)) {
      rescan().catch((err) => ctx.log.warn("library scan failed:", String(err)));
      throw gone();
    }
    const match = { dirs: [game2.installDir] };
    const found = await deps.front.focus(match);
    if (found !== "closed") {
      if (saved.current?.id !== game2.id) void poll();
      return;
    }
    await deps.raiser.snap().catch((err) => ctx.log.warn("window snapshot failed:", String(err)));
    try {
      if (game2.exec) deps.run(game2.exec);
      else if (game2.launch) deps.open(game2.launch);
      else throw new Error("no way to start it");
    } catch (err) {
      ctx.log.warn(`cannot start ${game2.id}:`, String(err));
      throw new import_module.ModuleError((0, import_i18n.tr)("Could not start the game", "Impossible de lancer le jeu"));
    }
    deps.raiser.raise(match, RAISE_WAIT_MS).catch((err) => ctx.log.info("no window to raise:", String(err)));
  }
  function request(payload) {
    if (typeof payload !== "object" || payload === null || Array.isArray(payload)) throw invalid();
    return payload;
  }
  async function knownGame(payload) {
    const p = request(payload);
    if (typeof p.id !== "string") throw invalid();
    await ready;
    const game2 = games.find((g) => g.id === p.id);
    if (!game2) throw gone();
    return { game: game2, p };
  }
  function art404(res) {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("Not found");
    return true;
  }
  return {
    info: { id: EDGEPLAY_ID, name: "EdgeStart", version: "0.2.0" },
    start(context) {
      ctx = context;
      stopped = false;
      firstPoll = true;
      saved = parseSaved(readJson(stateFile()));
      deps.front.warm();
      deps.raiser.warm();
      ready = rescan();
      void ready.then(() => poll());
      pollTimer = setInterval(() => void poll(), POLL_MS);
      pollTimer.unref?.();
    },
    async stop() {
      stopped = true;
      clearInterval(pollTimer);
      clearTimeout(debounce);
      for (const w of watchers.values()) w.close();
      watchers.clear();
      deps.front.close();
      deps.raiser.close();
    },
    async handle(action, payload) {
      switch (action) {
        case "state":
          await ready;
          return snapshot();
        case "refresh":
          await ready;
          await rescan();
          return snapshot();
        case "launch": {
          const { game: game2 } = await knownGame(payload);
          await launch(game2);
          return null;
        }
        case "favorite":
        case "hide": {
          const { game: game2, p } = await knownGame(payload);
          if (typeof p.value !== "boolean") throw invalid();
          const key = action === "favorite" ? "favorites" : "hidden";
          saved = { ...saved, [key]: { ...saved[key], [game2.id]: p.value } };
          return commit();
        }
        case "sort": {
          const p = request(payload);
          if (!SORTS2.includes(p.by)) throw invalid();
          saved = { ...saved, sort: p.by };
          return commit();
        }
        case "options": {
          const p = request(payload);
          const hasView = p.view !== void 0;
          const hasAnim = p.animations !== void 0;
          const hasKeys = p.consoleKeys !== void 0;
          if (!hasView && !hasAnim && !hasKeys) throw invalid();
          if (hasView && !VIEW_IDS.includes(p.view)) throw invalid();
          if (hasAnim && typeof p.animations !== "boolean") throw invalid();
          if (hasKeys && typeof p.consoleKeys !== "boolean") throw invalid();
          saved = {
            ...saved,
            ...hasView ? { view: p.view } : {},
            ...hasAnim ? { animations: p.animations } : {},
            ...hasKeys ? { consoleKeys: p.consoleKeys } : {}
          };
          return commit();
        }
        case "surprise": {
          await ready;
          const id = pickSurprise(toViews(games, saved, artUrl), deps.now(), saved.current?.id);
          return { id: id ?? null };
        }
        default:
          throw new import_module.ModuleError((0, import_i18n.tr)(`unknown action "${action}"`, `action inconnue \xAB ${action} \xBB`));
      }
    },
    async http(subPath, req, res) {
      if (!subPath.startsWith("/art/")) return false;
      const m = req.method === "GET" ? ART_ROUTE.exec(subPath) : null;
      const file = m ? art.get(m[1]) : void 0;
      if (!m || !file || !/\.(jpe?g|png)$/i.test(file) || (/\.png$/i.test(file) ? "png" : "jpg") !== m[2]) return art404(res);
      let body;
      try {
        body = await import_node_fs6.default.promises.readFile(file);
      } catch {
        return art404(res);
      }
      res.writeHead(200, {
        "Content-Type": m[2] === "png" ? "image/png" : "image/jpeg",
        "Cache-Control": "max-age=86400",
        "X-Content-Type-Options": "nosniff"
      });
      res.end(body);
      return true;
    }
  };
}
function createEdgePlayModule() {
  return createEdgePlay();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  createEdgePlay
});
