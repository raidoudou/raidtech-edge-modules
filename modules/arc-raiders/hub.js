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

// modules/arc-raiders/hub.ts
var hub_exports = {};
__export(hub_exports, {
  default: () => createArcRaidersModule
});
module.exports = __toCommonJS(hub_exports);
var import_node_fs = __toESM(require("node:fs"), 1);
var import_node_path = __toESM(require("node:path"), 1);
var import_i18n = __toESM(require_i18n(), 1);
var import_module = __toESM(require_module(), 1);

// modules/arc-raiders/types.ts
var ARC_ID = "arc-raiders";
var ARC_REGIONS = ["europe", "north-america", "brazil", "east-asia", "oceania"];

// modules/arc-raiders/hub.ts
var API = "https://metaforge.app/api/arc-raiders/events-schedule";
var ICON_HOST = "static.metaforge.app";
var REFRESH_MS = 30 * 6e4;
var RETRY_MS = 5 * 6e4;
var AHEAD_MS = 26 * 36e5;
var ICON_FILE = /^[a-z0-9][a-z0-9_.-]{0,80}\.(webp|png|jpe?g)$/i;
var isRegion = (v) => typeof v === "string" && ARC_REGIONS.includes(v);
function readJson(file) {
  try {
    return JSON.parse(import_node_fs.default.readFileSync(file, "utf8"));
  } catch {
    return void 0;
  }
}
function writeJson(file, value) {
  import_node_fs.default.mkdirSync(import_node_path.default.dirname(file), { recursive: true });
  const tmp = `${file}.tmp`;
  import_node_fs.default.writeFileSync(tmp, JSON.stringify(value));
  import_node_fs.default.renameSync(tmp, file);
}
function iconFile(url) {
  if (!url) return null;
  try {
    const u = new URL(url);
    const file = import_node_path.default.posix.basename(u.pathname);
    return u.protocol === "https:" && u.hostname === ICON_HOST && ICON_FILE.test(file) ? file : null;
  } catch {
    return null;
  }
}
function parse(raw) {
  const list = raw?.data;
  if (!Array.isArray(list)) throw new Error((0, import_i18n.tr)("unexpected answer from MetaForge", "r\xE9ponse inattendue de MetaForge"));
  const out = [];
  for (const e of list) {
    if (typeof e?.name !== "string" || typeof e.map !== "string") continue;
    const start = Number(e.startTime);
    const end = Number(e.endTime);
    if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) continue;
    out.push({ name: e.name.slice(0, 60), map: e.map.slice(0, 60), start, end, iconUrl: typeof e.icon === "string" ? e.icon : null });
  }
  return out.sort((a, b) => a.start - b.start || a.map.localeCompare(b.map));
}
function createArcRaidersModule() {
  let ctx;
  let settings = { region: "europe", favorites: [] };
  let cache;
  let error = null;
  let timer;
  let inflight;
  const icons = /* @__PURE__ */ new Map();
  const file = (name) => import_node_path.default.join(ctx.dir, name);
  function state() {
    const now = Date.now();
    const all = cache?.region === settings.region ? cache.events : [];
    const events = all.filter((e) => e.end > now && e.start < now + AHEAD_MS).map(({ iconUrl, ...e }) => {
      const f = iconFile(iconUrl);
      return { ...e, icon: f ? `/m/${ARC_ID}/icon/${f}` : null };
    });
    const sorted = (k) => [...new Set(all.map((e) => e[k]))].sort((a, b) => a.localeCompare(b));
    return {
      region: settings.region,
      favorites: settings.favorites,
      events,
      maps: sorted("map"),
      names: sorted("name"),
      fetchedAt: cache?.region === settings.region ? cache.fetchedAt : null,
      error
    };
  }
  const push = () => ctx.broadcast("state", state());
  function remember(c) {
    for (const e of c.events) {
      const f = iconFile(e.iconUrl);
      if (f && e.iconUrl) icons.set(f, e.iconUrl);
    }
  }
  function fetchSchedule() {
    if (inflight) return inflight;
    const region = settings.region;
    inflight = (async () => {
      try {
        const res = await fetch(`${API}?region=${encodeURIComponent(region)}`, {
          headers: { Accept: "application/json", "User-Agent": "RaidtechEdge-ARC/1.0" },
          signal: AbortSignal.timeout(2e4)
        });
        if (!res.ok) throw new Error(`MetaForge: HTTP ${res.status}`);
        const events = parse(await res.json());
        if (!events.length) throw new Error((0, import_i18n.tr)("MetaForge sent an empty schedule", "MetaForge a envoy\xE9 un planning vide"));
        if (region !== settings.region) return;
        cache = { region, fetchedAt: Date.now(), events };
        remember(cache);
        writeJson(file("schedule.json"), cache);
        error = null;
      } catch (err) {
        error = err instanceof Error && err.name === "TimeoutError" ? (0, import_i18n.tr)("MetaForge is not responding", "MetaForge ne r\xE9pond pas") : err instanceof Error ? err.message : String(err);
        ctx.log.warn("schedule download failed:", error);
      } finally {
        inflight = void 0;
        if (region !== settings.region) void fetchSchedule();
        else schedule();
        push();
      }
    })();
    return inflight;
  }
  function schedule() {
    clearTimeout(timer);
    let wait = error ? RETRY_MS : REFRESH_MS;
    if (cache) {
      const last = cache.events.at(-1)?.end ?? 0;
      if (last - Date.now() < 6 * 36e5) wait = Math.min(wait, RETRY_MS);
    }
    timer = setTimeout(() => void fetchSchedule(), wait);
    timer.unref?.();
  }
  function saveSettings() {
    writeJson(file("settings.json"), settings);
  }
  async function serveIcon(name, res) {
    const url = icons.get(name);
    if (!url) return false;
    const type = name.endsWith(".png") ? "image/png" : name.endsWith(".webp") ? "image/webp" : "image/jpeg";
    const local = file(import_node_path.default.join("icons", name));
    let body;
    try {
      body = import_node_fs.default.readFileSync(local);
    } catch {
      const r = await fetch(url, { signal: AbortSignal.timeout(15e3) }).catch(() => void 0);
      if (!r?.ok) return false;
      body = Buffer.from(await r.arrayBuffer());
      if (body.length > 2 * 1024 * 1024) return false;
      import_node_fs.default.mkdirSync(import_node_path.default.dirname(local), { recursive: true });
      import_node_fs.default.writeFileSync(local, body);
    }
    res.writeHead(200, { "Content-Type": type, "Cache-Control": "max-age=604800" });
    res.end(body);
    return true;
  }
  return {
    info: { id: ARC_ID, name: "ARC Raiders", version: "1.0.0" },
    start(context) {
      ctx = context;
      const saved = readJson(file("settings.json"));
      if (saved) {
        if (isRegion(saved.region)) settings.region = saved.region;
        if (Array.isArray(saved.favorites)) settings.favorites = saved.favorites.filter((f) => typeof f === "string").slice(0, 100);
      }
      const c = readJson(file("schedule.json"));
      if (c && isRegion(c.region) && Array.isArray(c.events)) {
        cache = c;
        remember(c);
      }
      const fresh = cache?.region === settings.region && Date.now() - cache.fetchedAt < REFRESH_MS;
      if (fresh) schedule();
      else void fetchSchedule();
    },
    stop() {
      clearTimeout(timer);
    },
    async handle(action, payload) {
      const p = payload ?? {};
      switch (action) {
        case "state":
          return state();
        case "refresh":
          await fetchSchedule();
          return state();
        case "set-region": {
          if (!isRegion(p.region)) throw new import_module.ModuleError((0, import_i18n.tr)("unknown region", "r\xE9gion inconnue"));
          if (p.region !== settings.region) {
            settings.region = p.region;
            saveSettings();
            push();
            void fetchSchedule();
          }
          return state();
        }
        case "favorite": {
          const key = p.key;
          if (typeof key !== "string" || !/^(map|event):.{1,60}$/.test(key))
            throw new import_module.ModuleError((0, import_i18n.tr)("invalid favorite", "favori invalide"));
          const on = typeof p.on === "boolean" ? p.on : !settings.favorites.includes(key);
          settings.favorites = on ? [...settings.favorites.filter((f) => f !== key), key].slice(-100) : settings.favorites.filter((f) => f !== key);
          saveSettings();
          push();
          return state();
        }
        default:
          throw new import_module.ModuleError((0, import_i18n.tr)(`unknown action "${action}"`, `action inconnue \xAB ${action} \xBB`));
      }
    },
    async http(subPath, req, res) {
      const m = /^\/icon\/([^/]+)$/.exec(subPath);
      if (!m || req.method !== "GET") return false;
      return serveIcon(decodeURIComponent(m[1]), res);
    }
  };
}
