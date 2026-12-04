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
var ARCTRACKER = "https://arctracker.io/api/map-events";
var METAFORGE = "https://metaforge.app/api/arc-raiders/events-schedule";
var ICON_HOSTS = { "cdn.arctracker.io": "at", "static.metaforge.app": "mf" };
var REFRESH_MS = 30 * 6e4;
var RETRY_MS = 5 * 6e4;
var HOUR = 36e5;
var AHEAD_MS = 26 * HOUR;
var ICON_FILE = /^(at|mf)-[a-z0-9][a-z0-9_.-]{0,80}\.(webp|png|jpe?g)$/i;
var UA = "RaidtechEdge-ARC/1.1";
var BASE_LABELS = {
  maps: {
    "dam-battleground": { en: "Dam Battlegrounds", fr: "Champ de bataille du Barrage" },
    "the-spaceport": { en: "Spaceport", fr: "Port spatial" },
    "buried-city": { en: "Buried City", fr: "Ville enfouie" },
    "blue-gate": { en: "Blue Gate", fr: "Portail bleu" },
    "stella-montis": { en: "Stella Montis", fr: "Stella Montis" },
    "riven-tides": { en: "Riven Tides", fr: "Riven Tides" },
    "pendola-pass": { en: "Pendola Pass", fr: "Pendola Pass" }
  },
  events: {
    "Night Raid": { fr: "Raid nocturne", category: "major" },
    "Close Scrutiny": { fr: "Examen minutieux", category: "major" },
    Hurricane: { fr: "Ouragan", category: "major" },
    "ARC Frigate": { fr: "Fr\xE9gate ARC", category: "major" },
    "Electromagnetic Storm": { fr: "Temp\xEAte \xE9lectromagn\xE9tique", category: "major" },
    "Cold Snap": { fr: "Vague de froid", category: "major" },
    "Locked Gate": { fr: "Portail verrouill\xE9", category: "major" },
    "Hidden Bunker": { fr: "Bunker cach\xE9", category: "major" },
    Matriarch: { fr: "Matriarche", category: "minor" },
    Harvester: { fr: "R\xE9colteur", category: "minor" },
    "Husk Graveyard": { fr: "Cimeti\xE8re d'\xE9paves", category: "minor" },
    "Uncovered Caches": { fr: "Caches de raider", category: "minor" },
    "Launch Tower Loot": { fr: "Butin de la tour de lancement", category: "minor" },
    "Bird City": { fr: "Cit\xE9 des Oiseaux", category: "minor" },
    Redirection: { fr: "Redirection", category: "minor" }
  }
};
var METAFORGE_MAPS = { Dam: "dam-battleground", Spaceport: "the-spaceport" };
var slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
var mapIdOf = (name) => METAFORGE_MAPS[name] ?? slug(name);
var isRegion = (v) => typeof v === "string" && ARC_REGIONS.includes(v);
var str = (v, max = 60) => typeof v === "string" && v.trim() ? v.trim().slice(0, max) : void 0;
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
    const prefix = ICON_HOSTS[u.hostname];
    const file = `${prefix}-${import_node_path.default.posix.basename(u.pathname)}`;
    return u.protocol === "https:" && prefix && ICON_FILE.test(file) ? file : null;
  } catch {
    return null;
  }
}
async function getJson(url) {
  const res = await fetch(url, { headers: { Accept: "application/json", "User-Agent": UA }, signal: AbortSignal.timeout(2e4) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}
var reason = (err) => err instanceof Error && err.name === "TimeoutError" ? (0, import_i18n.tr)("not responding", "ne r\xE9pond pas") : err instanceof Error ? err.message : String(err);
function fromArcTracker(raw, labels) {
  const r = raw;
  if (r?.scheduleAvailable === false) return [];
  if (!Array.isArray(r?.fullRotation) || typeof r.currentHour !== "number") throw new Error((0, import_i18n.tr)("unexpected answer", "r\xE9ponse inattendue"));
  const icons = {};
  for (const t of Object.values(r.eventTypes ?? {})) {
    const en = str(t?.displayName);
    if (!en || en === "None") continue;
    const icon = str(t.icon, 300);
    if (icon) icons[en] = icon;
    const category = t.category === "major" || t.category === "minor" ? t.category : void 0;
    labels.events[en] = { ...labels.events[en], fr: str(t.localizations?.fr) ?? labels.events[en]?.fr, category: category ?? labels.events[en]?.category, icon };
  }
  for (const [id, m] of Object.entries(r.maps ?? {})) {
    if (!/^[a-z0-9-]{1,40}$/.test(id)) continue;
    labels.maps[id] = {
      en: str(m?.localizations?.en) ?? str(m?.displayName) ?? labels.maps[id]?.en,
      fr: str(m?.localizations?.fr) ?? labels.maps[id]?.fr
    };
  }
  const now = Date.now();
  let base = Math.floor(now / HOUR) * HOUR;
  const drift = ((r.currentHour - new Date(base).getUTCHours()) % 24 + 24) % 24;
  if (drift === 1) base += HOUR;
  else if (drift === 23) base -= HOUR;
  const out = [];
  for (const h of r.fullRotation) {
    if (typeof h?.hour !== "number" || h.hour < 0 || h.hour > 23 || !h.maps) continue;
    const start = base + (h.hour - r.currentHour + 24) % 24 * HOUR;
    for (const [mapId, m] of Object.entries(h.maps)) {
      if (!/^[a-z0-9-]{1,40}$/.test(mapId)) continue;
      for (const kind of ["major", "minor"]) {
        const name = str(m?.[kind]);
        if (!name || name === "None") continue;
        out.push({ name, mapId, start, end: start + HOUR, iconUrl: icons[name] ?? null });
      }
    }
  }
  return out;
}
function fromMetaForge(raw) {
  const list = raw?.data;
  if (!Array.isArray(list)) throw new Error((0, import_i18n.tr)("unexpected answer", "r\xE9ponse inattendue"));
  const out = [];
  for (const e of list) {
    const name = str(e?.name);
    const map = str(e?.map);
    const start = Number(e?.startTime);
    const end = Number(e?.endTime);
    if (!name || !map || !Number.isFinite(start) || !Number.isFinite(end) || end <= start) continue;
    out.push({ name, mapId: mapIdOf(map), start, end, iconUrl: str(e.icon, 300) ?? null });
  }
  return out;
}
var sortSlots = (s) => s.sort((a, b) => a.start - b.start || a.mapId.localeCompare(b.mapId) || a.name.localeCompare(b.name));
function createArcRaidersModule() {
  let ctx;
  let settings = { region: "europe", favorites: [] };
  let cache;
  let labels = structuredClone(BASE_LABELS);
  let error = null;
  let timer;
  let inflight;
  let offLang;
  const icons = /* @__PURE__ */ new Map();
  const file = (name) => import_node_path.default.join(ctx.dir, name);
  const eventLabel = (name) => (0, import_i18n.getLang)() === "fr" && labels.events[name]?.fr || name;
  const mapLabel = (id) => {
    const m = labels.maps[id];
    return ((0, import_i18n.getLang)() === "fr" ? m?.fr : void 0) || m?.en || id.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  };
  function state() {
    const now = Date.now();
    const mine = cache?.region === settings.region ? cache : void 0;
    const all = mine?.events ?? [];
    const events = all.filter((e) => e.end > now && e.start < now + AHEAD_MS).map((e) => {
      const f = iconFile(e.iconUrl ?? labels.events[e.name]?.icon);
      return {
        name: e.name,
        label: eventLabel(e.name),
        mapId: e.mapId,
        map: mapLabel(e.mapId),
        category: labels.events[e.name]?.category ?? null,
        icon: f ? `/m/${ARC_ID}/icon/${f}` : null,
        start: e.start,
        end: e.end
      };
    });
    const choices = (ids, label) => [...new Set(ids)].map((id) => ({ id, label: label(id) })).sort((a, b) => a.label.localeCompare(b.label));
    return {
      region: settings.region,
      favorites: settings.favorites,
      events,
      maps: choices([...Object.keys(labels.maps), ...all.map((e) => e.mapId)], mapLabel),
      // Conditions in the schedule, and the favorite ones even if they are not in it right now.
      names: choices(
        [...all.map((e) => e.name), ...settings.favorites.filter((f) => f.startsWith("event:")).map((f) => f.slice(6))],
        eventLabel
      ),
      source: mine?.source ?? null,
      fetchedAt: mine?.fetchedAt ?? null,
      error
    };
  }
  const push = () => ctx.broadcast("state", state());
  function remember(slots) {
    for (const url of [...slots.map((e) => e.iconUrl), ...Object.values(labels.events).map((e) => e.icon)]) {
      const f = iconFile(url);
      if (f && url) icons.set(f, url);
    }
  }
  async function download(region) {
    const q = `?region=${encodeURIComponent(region)}`;
    let first;
    try {
      const learnt = structuredClone(labels);
      const events = fromArcTracker(await getJson(ARCTRACKER + q), learnt);
      labels = learnt;
      writeJson(file("labels.json"), labels);
      if (events.length) return { source: "arctracker", events };
      first = (0, import_i18n.tr)("no schedule", "pas de planning");
    } catch (err) {
      first = reason(err);
    }
    ctx.log.warn(`ARC Tracker: ${first}; trying MetaForge`);
    try {
      const events = fromMetaForge(await getJson(METAFORGE + q));
      if (events.length) return { source: "metaforge", events };
      throw new Error((0, import_i18n.tr)("no schedule", "pas de planning"));
    } catch (err) {
      throw new Error(`ARC Tracker: ${first} \xB7 MetaForge: ${reason(err)}`);
    }
  }
  function fetchSchedule() {
    if (inflight) return inflight;
    const region = settings.region;
    inflight = (async () => {
      try {
        const { source, events } = await download(region);
        if (region !== settings.region) return;
        cache = { region, source, fetchedAt: Date.now(), events: sortSlots(events) };
        remember(cache.events);
        writeJson(file("schedule.json"), cache);
        error = null;
      } catch (err) {
        error = err instanceof Error ? err.message : String(err);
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
      if (last - Date.now() < 6 * HOUR) wait = Math.min(wait, RETRY_MS);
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
      const r = await fetch(url, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(15e3) }).catch(() => void 0);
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
    info: { id: ARC_ID, name: "ARC Raiders", version: "1.1.0" },
    start(context) {
      ctx = context;
      const saved = readJson(file("settings.json"));
      if (saved) {
        if (isRegion(saved.region)) settings.region = saved.region;
        if (Array.isArray(saved.favorites)) {
          const favs = saved.favorites.filter((f) => typeof f === "string").map((f) => f.startsWith("map:") && !/^map:[a-z0-9-]+$/.test(f) ? `map:${mapIdOf(f.slice(4))}` : f);
          settings.favorites = [...new Set(favs)].slice(0, 100);
          if (favs.join() !== saved.favorites.join()) saveSettings();
        }
      }
      const l = readJson(file("labels.json"));
      if (l?.events && l.maps) labels = { events: { ...labels.events, ...l.events }, maps: { ...labels.maps, ...l.maps } };
      const c = readJson(file("schedule.json"));
      if (c && isRegion(c.region) && Array.isArray(c.events) && c.source && c.events.every((e) => typeof e.mapId === "string")) {
        cache = c;
        remember(c.events);
      }
      const fresh = cache?.region === settings.region && Date.now() - cache.fetchedAt < REFRESH_MS;
      if (fresh) schedule();
      else void fetchSchedule();
      offLang = (0, import_i18n.onLangChange)(push);
    },
    stop() {
      clearTimeout(timer);
      offLang?.();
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
          if (typeof key !== "string" || !/^(map:[a-z0-9-]{1,40}|event:.{1,60})$/.test(key))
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
