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

// modules/arc-raiders/hub.ts
var hub_exports = {};
__export(hub_exports, {
  default: () => createArcRaidersModule,
  squareSvg: () => squareSvg
});
module.exports = __toCommonJS(hub_exports);
var import_node_fs = __toESM(require("node:fs"), 1);
var import_node_path = __toESM(require("node:path"), 1);
var import_i18n = __toESM(require_i18n(), 1);
var import_module = __toESM(require_module(), 1);
var import_runtime = __toESM(require_runtime(), 1);

// modules/arc-raiders/gamelink.ts
var import_node_net = __toESM(require("node:net"), 1);
var PIPE = process.env.RAIDTECH_ARC_PIPE || "\\\\.\\pipe\\arc-raiders";
var T = { ActionEvent: 1, StatQuery: 2, StatStatus: 3, StatStatus16: 4, EmoteEvent: 5, EmoteSlot: 6, DialEvent: 7 };
var DIAL_LENS = 1;
var STATS = {
  1: "health",
  2: "shield",
  3: "flashlight",
  4: "stamina",
  5: "encumbrance",
  6: "facing",
  7: "ammo",
  8: "ammoReserve",
  9: "inMatch",
  10: "flashBlindness",
  11: "playerStatus",
  12: "pingAudience",
  13: "emoteLoudness",
  14: "partyVoice",
  15: "partyOpen",
  16: "proximityVoice",
  17: "proximityOpen",
  18: "cameraActive",
  19: "cameraLens",
  20: "cameraAutoFocus",
  21: "cameraFocal",
  22: "cameraAperture",
  23: "cameraFocus",
  24: "hud"
};
var ACTIONS = {
  flashlight: 2,
  map: 3,
  "ping-audience": 4,
  "emote-loudness": 5,
  "party-talk": 6,
  "proximity-talk": 7,
  inventory: 11,
  hud: 12,
  "camera-next": 8,
  "camera-prev": 9,
  "camera-autofocus": 10
};
var SILENT_MS = 4e3;
var PUSH_MS = 80;
var PRESS_MS = 100;
function emptyRaid() {
  return { link: "closed", stats: {}, emotes: [] };
}
function createGameLink({ onChange, log }) {
  let raid = emptyRaid();
  let sock;
  let buf = Buffer.alloc(0);
  let retry;
  let silent;
  let waitNote;
  let pushTimer;
  let delay = 2e3;
  let stopped = true;
  const held = /* @__PURE__ */ new Set();
  function push(now = false) {
    if (now) {
      clearTimeout(pushTimer);
      pushTimer = void 0;
      onChange(raid);
      return;
    }
    if (pushTimer) return;
    pushTimer = setTimeout(() => {
      pushTimer = void 0;
      onChange(raid);
    }, PUSH_MS);
  }
  function setLink(link) {
    if (raid.link === link) return;
    raid = link === "open" ? { ...raid, link } : { link, stats: {}, emotes: [] };
    push(true);
  }
  function frame(type, p) {
    if (type === T.StatStatus || type === T.StatStatus16) {
      const key = STATS[p[0]];
      if (!key) return;
      const value = type === T.StatStatus16 ? p.length >= 3 ? p.readUInt16LE(1) : void 0 : p[1];
      if (value === void 0 || raid.stats[key] === value) return;
      raid = { ...raid, stats: { ...raid.stats, [key]: value } };
      push(key === "inMatch" || key === "playerStatus" || key === "cameraActive");
    } else if (type === T.EmoteSlot) {
      const i = p[0];
      if (i > 7) return;
      const emotes = raid.emotes.slice();
      while (emotes.length < 8) emotes.push(null);
      emotes[i] = p.length > 1 ? p.subarray(1).toString("utf8").slice(0, 60) : null;
      raid = { ...raid, emotes };
      push();
    }
  }
  function onData(d) {
    clearTimeout(silent);
    if (raid.link !== "open") {
      log.info("connected to the game");
      delay = 2e3;
      setLink("open");
    }
    buf = buf.length ? Buffer.concat([buf, d]) : d;
    while (buf.length >= 2 && buf.length >= 2 + buf[1]) {
      frame(buf[0], buf.subarray(2, 2 + buf[1]));
      buf = buf.subarray(2 + buf[1]);
    }
  }
  function connect() {
    clearTimeout(retry);
    if (stopped || sock) return;
    buf = Buffer.alloc(0);
    const s = import_node_net.default.connect(PIPE);
    sock = s;
    waitNote = setTimeout(() => sock === s && raid.link === "closed" && setLink("busy"), 3e3);
    s.on("connect", () => {
      clearTimeout(waitNote);
      for (const id of Object.keys(STATS)) s.write(Buffer.from([T.StatQuery, 1, Number(id)]));
      silent = setTimeout(() => {
        log.warn("the game sent nothing: reconnecting");
        s.destroy();
      }, SILENT_MS);
    });
    s.on("data", onData);
    s.on("error", () => {
    });
    s.on("close", () => {
      clearTimeout(silent);
      clearTimeout(waitNote);
      if (sock !== s) return;
      sock = void 0;
      held.clear();
      if (raid.link === "open") log.info("game link closed");
      setLink("closed");
      if (stopped) return;
      retry = setTimeout(connect, delay);
      delay = Math.min(delay * 1.5, 8e3);
    });
  }
  function send(bytes) {
    if (!sock || raid.link !== "open") return false;
    sock.write(Buffer.from(bytes));
    return true;
  }
  return {
    get raid() {
      return raid;
    },
    start() {
      if (!stopped) return;
      stopped = false;
      connect();
    },
    stop() {
      stopped = true;
      clearTimeout(retry);
      clearTimeout(pushTimer);
      pushTimer = void 0;
      for (const id of held) send([T.ActionEvent, 2, id, 0]);
      held.clear();
      sock?.destroy();
      sock = void 0;
      raid = emptyRaid();
    },
    /** "press" = down then up (toggles, cycles); "down" / "up" for the talk keys held on the Edge. */
    action(name, phase) {
      const id = ACTIONS[name];
      if (phase === "press") {
        if (!send([T.ActionEvent, 2, id, 1])) return false;
        setTimeout(() => send([T.ActionEvent, 2, id, 0]), PRESS_MS);
        return true;
      }
      if (phase === "down") held.add(id);
      else held.delete(id);
      return send([T.ActionEvent, 2, id, phase === "down" ? 1 : 0]);
    },
    emote(index) {
      return send([T.EmoteEvent, 1, index]);
    },
    /** Turns the camera's dial by `delta` notches (−128 to 127). */
    dial(delta) {
      return send([T.DialEvent, 2, DIAL_LENS, delta & 255]);
    }
  };
}

// modules/arc-raiders/types.ts
var ARC_ID = "arc-raiders";
var ARC_REGIONS = ["europe", "north-america", "brazil", "east-asia", "oceania"];
var RAID_KEYS = ["flashlight", "map", "inventory", "party-talk", "proximity-talk", "hud", "ping-audience", "emote-loudness", "emotes"];

// modules/arc-raiders/hub.ts
var EMBARK = "https://arcraiders.com/external-api/map-conditions";
var METAFORGE = "https://metaforge.app/api/arc-raiders/events-schedule";
var ICON_HOSTS = { "arcraiders.com": "ek", "static.metaforge.app": "mf" };
var REFRESH_MS = 30 * 6e4;
var RETRY_MS = 5 * 6e4;
var HOUR = 36e5;
var AHEAD_MS = 26 * HOUR;
var ICON_FILE = /^(ek|mf)-[a-z0-9][a-z0-9_.-]{0,80}\.(svg|webp|png|jpe?g)$/i;
var UA = "RaidtechEdge-ARC/1.2";
var isRaidKey = (v) => typeof v === "string" && RAID_KEYS.includes(v);
var BASE_LABELS = {
  maps: {
    "dam-battleground": { en: "Dam Battlegrounds", fr: "Champ de bataille du Barrage" },
    "the-spaceport": { en: "Spaceport", fr: "Port spatial" },
    "buried-city": { en: "Buried City", fr: "Ville enfouie" },
    "blue-gate": { en: "Blue Gate", fr: "Portail bleu" },
    "stella-montis": { en: "Stella Montis", fr: "Stella Montis" },
    "riven-tides": { en: "Riven Tides", fr: "Riven Tides" },
    "pendola-pass": { en: "Pendola Pass", fr: "Col de Pendola" }
  },
  events: {
    "Night Raid": { fr: "Raid nocturne", category: "major" },
    "Close Scrutiny": { fr: "Observation accrue", category: "major" },
    "ARC Operation: Close Scrutiny": { fr: "Op\xE9ration de l'ARC : Observation accrue", category: "major" },
    Hurricane: { fr: "Ouragan", category: "major" },
    "ARC Frigate": { fr: "Fr\xE9gate ARC", category: "major" },
    Frigate: { fr: "Fr\xE9gate", category: "major" },
    "Electromagnetic Storm": { fr: "Temp\xEAte \xE9lectromagn\xE9tique", category: "major" },
    "Cold Snap": { fr: "Vague de froid", category: "major" },
    "Locked Gate": { fr: "Portail verrouill\xE9", category: "major" },
    "Hidden Bunker": { fr: "Bunker secret", category: "major" },
    Matriarch: { fr: "Matriarche", category: "minor" },
    "The Queens": { fr: "Les Reines" },
    "Show of Force": { fr: "D\xE9monstration de force" },
    Harvester: { fr: "R\xE9colteur", category: "minor" },
    "Husk Graveyard": { fr: "Cimeti\xE8re d'\xE9paves", category: "minor" },
    "Uncovered Caches": { fr: "Caches d\xE9couvertes", category: "minor" },
    "Launch Tower Loot": { fr: "Butin de la tour de lancement", category: "minor" },
    "Bird City": { fr: "Ville des oiseaux", category: "minor" },
    Redirection: { fr: "Redirection", category: "minor" },
    Beachcombing: { fr: "Chasse aux tr\xE9sors de plage", category: "minor" },
    "Lush Blooms": { fr: "Saison des r\xE9coltes", category: "minor" },
    "Acid Rain": { fr: "Pluie acide" },
    "Heat Wave": { fr: "Vague de chaleur" },
    "Toxic Swamp": { fr: "Mar\xE9cage toxique" },
    "Toxic Swamp - Clean Air": { fr: "Mar\xE9cage toxique - Purification d'air" },
    "Toxic Swamp - Rock Collector": { fr: "Mar\xE9cage toxique - Collection de pierres" },
    "Some Assembly Required": { fr: "R\xE9parations requises" },
    "Delayed Departure": { fr: "D\xE9part retard\xE9" },
    "Tube Disruptions": { fr: "Perturbations des tubes" },
    "Prospecting Probes": { fr: "Sondes de prospection", category: "minor" },
    Sandcombing: { fr: "Chasse aux tr\xE9sors dans le sable", category: "minor" },
    "Sifting for Trinkets": { fr: "\xC0 la recherche de petits tr\xE9sors", category: "minor" },
    Derecho: { fr: "Derecho", category: "major" },
    "High Winds": { fr: "Grand vent", category: "major" },
    Windswept: { fr: "Battu par le vent", category: "major" },
    "Lost in Transit": { fr: "Perdu en transit", category: "major" },
    "Special Delivery": { fr: "Livraison sp\xE9ciale", category: "major" }
  }
};
var MAP_IDS = {
  Dam: "dam-battleground",
  "Dam Battlegrounds": "dam-battleground",
  Spaceport: "the-spaceport",
  "The Blue Gate": "blue-gate"
};
var slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
var mapIdOf = (name) => MAP_IDS[name] ?? slug(name);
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
function squareSvg(svg) {
  const root = /<svg\b[^>]*>/i.exec(svg);
  const vb = root && /\sviewBox\s*=\s*["']([^"']+)["']/i.exec(root[0]);
  const n = vb?.[1].trim().split(/[\s,]+/).map(Number);
  if (!root || !vb || n?.length !== 4 || !n.every(Number.isFinite) || n[2] <= 0 || n[3] <= 0) return svg;
  const [x, y, w, h] = n;
  const side = Math.max(w, h) / 0.72;
  const box = [x - (side - w) / 2, y - (side - h) / 2, side, side].map((v) => +v.toFixed(3)).join(" ");
  const tag = root[0].replace(vb[0], ` viewBox="${box}"`).replace(/\s(?:width|height)\s*=\s*["'][^"']*["']/gi, "");
  return svg.slice(0, root.index) + tag + svg.slice(root.index + root[0].length);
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
function fromEmbark(raw, region, labels) {
  const list = raw?.conditions;
  if (!Array.isArray(list)) throw new Error((0, import_i18n.tr)("unexpected answer", "r\xE9ponse inattendue"));
  const out = [];
  for (const c of list) {
    const name = str(c?.conditionName);
    const map = str(c?.mapDisplayName);
    const w = c?.regions?.[region];
    if (!name || !map || !w) continue;
    const start = Date.parse(String(w.start));
    const end = Date.parse(String(w.end));
    if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) continue;
    const iconUrl = str(c.iconUrl, 300) ?? null;
    if (c.type === "major" || c.type === "minor") labels.events[name] = { ...labels.events[name], category: c.type };
    out.push({ name, mapId: mapIdOf(map), start, end, iconUrl });
  }
  return out;
}
var sortSlots = (s) => s.sort((a, b) => a.start - b.start || a.mapId.localeCompare(b.mapId) || a.name.localeCompare(b.name));
function createArcRaidersModule() {
  let ctx;
  let settings = { region: "europe", favorites: [], autoOpen: true, hidden: [], animations: true, radar: true };
  let cache;
  let labels = structuredClone(BASE_LABELS);
  let error = null;
  let timer;
  let inflight;
  let stopped = true;
  let offLang;
  let game;
  const untranslated = /* @__PURE__ */ new Set();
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
      raid: { autoOpen: settings.autoOpen, hidden: settings.hidden, animations: settings.animations, radar: settings.radar },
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
    const failed = [];
    const empty = (0, import_i18n.tr)("no schedule", "pas de planning");
    const sources = [
      ["embark", "Embark", async () => {
        const learnt = structuredClone(labels);
        const events = fromEmbark(await getJson(EMBARK), region, learnt);
        labels = learnt;
        return events;
      }],
      ["metaforge", "MetaForge", async () => fromMetaForge(await getJson(METAFORGE + q))]
    ];
    for (const [source, label, get] of sources) {
      try {
        const events = await get();
        if (events.some((e) => e.end > Date.now() + 6 * HOUR)) return { source, events };
        failed.push(`${label}: ${empty}`);
      } catch (err) {
        failed.push(`${label}: ${reason(err)}`);
      }
      ctx.log.warn(failed.at(-1));
    }
    throw new Error(failed.join(" \xB7 "));
  }
  function fetchSchedule() {
    if (inflight) return inflight;
    if (stopped) return Promise.resolve();
    const region = settings.region;
    inflight = (async () => {
      try {
        const { source, events } = await download(region);
        if (region !== settings.region) return;
        cache = { region, source, fetchedAt: Date.now(), events: sortSlots(events) };
        remember(cache.events);
        writeJson(file("schedule.json"), cache);
        for (const name of new Set(events.map((e) => e.name)))
          if (!labels.events[name]?.fr && !untranslated.has(name)) {
            untranslated.add(name);
            ctx.log.info(`no French name for the condition "${name}": shown in English`);
          }
        error = null;
      } catch (err) {
        error = err instanceof Error ? err.message : String(err);
        ctx.log.warn("schedule download failed:", error);
      } finally {
        inflight = void 0;
        if (!stopped) {
          if (region !== settings.region) void fetchSchedule();
          else schedule();
          push();
        }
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
  async function serveIcon(name, res, square = false) {
    const url = icons.get(name);
    if (!url) return false;
    const type = name.endsWith(".svg") ? "image/svg+xml" : name.endsWith(".png") ? "image/png" : name.endsWith(".webp") ? "image/webp" : "image/jpeg";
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
    res.writeHead(200, { "Content-Type": type, "Cache-Control": "max-age=604800", "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'", "X-Content-Type-Options": "nosniff" });
    res.end(square && type === "image/svg+xml" ? squareSvg(body.toString("utf8")) : body);
    return true;
  }
  return {
    info: { id: ARC_ID, name: "RaiderFlare", version: "1.13.4" },
    start(context) {
      ctx = context;
      stopped = false;
      const saved = readJson(file("settings.json"));
      if (saved) {
        if (isRegion(saved.region)) settings.region = saved.region;
        if (typeof saved.autoOpen === "boolean") settings.autoOpen = saved.autoOpen;
        if (typeof saved.animations === "boolean") settings.animations = saved.animations;
        if (typeof saved.radar === "boolean") settings.radar = saved.radar;
        if (Array.isArray(saved.hidden)) settings.hidden = [...new Set(saved.hidden.filter(isRaidKey))];
        if (Array.isArray(saved.favorites)) {
          const favs = saved.favorites.filter((f) => typeof f === "string").map((f) => f.startsWith("map:") && !/^map:[a-z0-9-]+$/.test(f) ? `map:${mapIdOf(f.slice(4))}` : f);
          settings.favorites = [...new Set(favs)].slice(0, 100);
          if (favs.join() !== saved.favorites.join()) saveSettings();
        }
      }
      const l = readJson(file("labels.json"));
      const over = (saved2, base) => Object.fromEntries([.../* @__PURE__ */ new Set([...Object.keys(saved2), ...Object.keys(base)])].map((k) => [k, { ...saved2[k], ...base[k] }]));
      if (l?.events && l.maps) labels = { events: over(l.events, labels.events), maps: over(l.maps, labels.maps) };
      const c = readJson(file("schedule.json"));
      if (c && isRegion(c.region) && Array.isArray(c.events) && (c.source === "embark" || c.source === "metaforge") && c.events.every((e) => typeof e.mapId === "string")) {
        cache = c;
        remember(c.events);
      }
      const fresh = cache?.region === settings.region && Date.now() - cache.fetchedAt < REFRESH_MS;
      if (fresh) schedule();
      else void fetchSchedule();
      offLang = (0, import_i18n.onLangChange)(push);
      game = createGameLink({ log: ctx.log, onChange: (raid) => ctx.broadcast("raid", raid) });
      game.start();
    },
    stop() {
      stopped = true;
      clearTimeout(timer);
      offLang?.();
      game?.stop();
    },
    async handle(action, payload) {
      const p = payload ?? {};
      switch (action) {
        case "state":
          return state();
        case "raid":
          return game?.raid;
        case "raid-action": {
          const name = p.action;
          const phase = p.phase;
          if (typeof name !== "string" || !Object.hasOwn(ACTIONS, name) || phase !== "press" && phase !== "down" && phase !== "up")
            throw new import_module.ModuleError((0, import_i18n.tr)("unknown game action", "action de jeu inconnue"));
          if (!game?.action(name, phase)) throw new import_module.ModuleError((0, import_i18n.tr)("The game is not connected", "Le jeu n'est pas connect\xE9"));
          return true;
        }
        case "raid-emote": {
          const i = p.index;
          if (typeof i !== "number" || !Number.isInteger(i) || i < 0 || i > 7) throw new import_module.ModuleError((0, import_i18n.tr)("unknown emote", "emote inconnue"));
          if (!game?.emote(i)) throw new import_module.ModuleError((0, import_i18n.tr)("The game is not connected", "Le jeu n'est pas connect\xE9"));
          return true;
        }
        case "raid-dial": {
          const d = p.delta;
          if (typeof d !== "number" || !Number.isInteger(d) || d < -20 || d > 20 || d === 0) throw new import_module.ModuleError((0, import_i18n.tr)("invalid dial turn", "rotation invalide"));
          if (!game?.dial(d)) throw new import_module.ModuleError((0, import_i18n.tr)("The game is not connected", "Le jeu n'est pas connect\xE9"));
          return true;
        }
        case "raid-options": {
          if (typeof p.autoOpen === "boolean") settings.autoOpen = p.autoOpen;
          if (typeof p.animations === "boolean") settings.animations = p.animations;
          if (typeof p.radar === "boolean") settings.radar = p.radar;
          if (Array.isArray(p.hidden)) settings.hidden = [...new Set(p.hidden.filter(isRaidKey))];
          saveSettings();
          push();
          return state();
        }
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
      if (req.method !== "GET") return false;
      const shipped = /^\/(emotes\.png|art\/(?:arc|ping|map|cond|full)\/[a-z0-9-]{1,40}\.(?:jpg|png))$/.exec(subPath);
      if (shipped) {
        let body;
        try {
          body = import_node_fs.default.readFileSync((0, import_runtime.resourcePath)(shipped[1]));
        } catch {
          return false;
        }
        res.writeHead(200, { "Content-Type": shipped[1].endsWith(".png") ? "image/png" : "image/jpeg", "Cache-Control": "max-age=86400", "X-Content-Type-Options": "nosniff" });
        res.end(body);
        return true;
      }
      const m = /^\/icon\/(sq\/)?([^/]+)$/.exec(subPath);
      if (!m) return false;
      return serveIcon(decodeURIComponent(m[2]), res, !!m[1]);
    }
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  squareSvg
});
