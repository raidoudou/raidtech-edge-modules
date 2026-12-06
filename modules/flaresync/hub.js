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
    for (let key2 of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key2) && key2 !== except)
        __defProp(to, key2, { get: () => from[key2], enumerable: !(desc = __getOwnPropDesc(from, key2)) || desc.enumerable });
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

// modules/flaresync/hub.ts
var hub_exports = {};
__export(hub_exports, {
  SCOPES: () => SCOPES,
  default: () => createFlareSyncModule,
  mergeRounds: () => mergeRounds
});
module.exports = __toCommonJS(hub_exports);
var import_node_child_process = require("node:child_process");
var import_node_fs2 = __toESM(require("node:fs"), 1);
var import_node_path2 = __toESM(require("node:path"), 1);
var import_i18n2 = __toESM(require_i18n(), 1);
var import_module = __toESM(require_module(), 1);
var import_runtime = __toESM(require_runtime(), 1);

// modules/flaresync/api.ts
var import_i18n = __toESM(require_i18n(), 1);
var API_BASE = "https://arctracker.io";
var UA = "RaidtechEdge-FlareSync/1.0";
var HOUR = 36e5;
var APP_PREFIX = "arc_k1_";
var USER_PREFIX = "arc_u1_";
function cleanKey(v) {
  if (typeof v !== "string") return "";
  let s = v.trim();
  for (let prev = ""; prev !== s; ) {
    prev = s;
    s = s.replace(/^["'`“”‘’\s]+|["'`“”‘’\s]+$/g, "");
  }
  return s;
}
function parseKeys(raw) {
  const text2 = raw.replace(/^﻿/, "").trim();
  if (!text2) return { setup: "keys-missing" };
  let v;
  try {
    v = JSON.parse(text2);
  } catch {
    return { setup: "keys-invalid", detail: { en: "keys.json is not valid JSON: keep the quotes and commas of the template.", fr: "keys.json n'est pas du JSON valide : garde les guillemets et les virgules du mod\xE8le." } };
  }
  if (!v || typeof v !== "object" || Array.isArray(v))
    return { setup: "keys-invalid", detail: { en: 'keys.json must look like { "appKey": "\u2026", "userKey": "\u2026" }.', fr: 'keys.json doit ressembler \xE0 { "appKey": "\u2026", "userKey": "\u2026" }.' } };
  const o = v;
  const appKey = cleanKey(o.appKey);
  const userKey = cleanKey(o.userKey);
  if (!appKey && !userKey) return { setup: "keys-missing" };
  if (!appKey) return { setup: "keys-missing", detail: { en: `The app key (${APP_PREFIX}\u2026) is missing.`, fr: `La cl\xE9 d'application (${APP_PREFIX}\u2026) manque.` } };
  if (!userKey) return { setup: "keys-missing", detail: { en: `Your personal key (${USER_PREFIX}\u2026) is missing.`, fr: `Ta cl\xE9 personnelle (${USER_PREFIX}\u2026) manque.` } };
  if (appKey.startsWith(USER_PREFIX) && userKey.startsWith(APP_PREFIX))
    return { setup: "keys-invalid", detail: { en: "The two keys are swapped: appKey takes arc_k1_\u2026, userKey takes arc_u1_\u2026.", fr: "Les deux cl\xE9s sont invers\xE9es : appKey prend arc_k1_\u2026, userKey prend arc_u1_\u2026." } };
  if (!appKey.startsWith(APP_PREFIX))
    return { setup: "keys-invalid", detail: { en: `appKey must start with ${APP_PREFIX} (your app's key from the Developer Dashboard).`, fr: `appKey doit commencer par ${APP_PREFIX} (la cl\xE9 de ton app, Developer Dashboard).` } };
  if (!userKey.startsWith(USER_PREFIX))
    return { setup: "keys-invalid", detail: { en: `userKey must start with ${USER_PREFIX} (Settings \u2192 Developer access).`, fr: `userKey doit commencer par ${USER_PREFIX} (Settings \u2192 Developer access).` } };
  if (/\s/.test(appKey) || /\s/.test(userKey))
    return { setup: "keys-invalid", detail: { en: "A key contains spaces: copy it again.", fr: "Une cl\xE9 contient des espaces : copie-la de nouveau." } };
  return { keys: { appKey, userKey }, setup: "ok" };
}
var ApiError = class extends Error {
  kind;
  status;
  /** Scopes named by a 403. */
  scopes;
  /** Rate limited until then (ms). */
  retryAt;
  constructor(kind, message, extra = {}) {
    super(message);
    this.name = "ApiError";
    this.kind = kind;
    this.status = extra.status;
    this.scopes = extra.scopes ?? [];
    this.retryAt = extra.retryAt;
  }
};
function resetAt(h, now) {
  const reset = Number(h.get("x-ratelimit-reset") ?? NaN);
  let at;
  if (Number.isFinite(reset) && reset > 0) at = reset > 1e12 ? reset : reset > 1e9 ? reset * 1e3 : now + reset * 1e3;
  else {
    const ra = h.get("retry-after");
    if (ra) {
      const s = Number(ra);
      at = Number.isFinite(s) ? now + s * 1e3 : Date.parse(ra);
    }
  }
  if (at === void 0 || !Number.isFinite(at)) return void 0;
  return Math.min(Math.max(at, now), now + 2 * HOUR);
}
var unreachable = (err) => new ApiError("unreachable", err instanceof Error && err.name === "TimeoutError" ? (0, import_i18n.tr)("ArcTracker is not responding", "ArcTracker ne r\xE9pond pas") : (0, import_i18n.tr)("ArcTracker is unreachable", "ArcTracker est injoignable"));
async function errorOf(res) {
  try {
    const b = await res.json();
    return { code: typeof b?.error?.code === "string" ? b.error.code : "", message: typeof b?.error?.message === "string" ? b.error.message : "" };
  } catch {
    return { code: "", message: "" };
  }
}
function createApi(opts) {
  const base = opts.base ?? API_BASE;
  const timeout = opts.timeoutMs ?? 2e4;
  let limitedUntil;
  const sent = [];
  const get = (path3, headers) => opts.fetch(base + path3, { headers: { Accept: "application/json", "User-Agent": UA, ...headers }, signal: AbortSignal.timeout(timeout) });
  const prune = () => {
    const from = opts.now() - HOUR;
    while (sent.length && sent[0] <= from) sent.shift();
  };
  return {
    async getPublic(path3) {
      let res;
      try {
        res = await get(path3, {});
      } catch (err) {
        throw unreachable(err);
      }
      if (!res.ok) throw new ApiError("http", (0, import_i18n.tr)(`ArcTracker answered ${res.status}`, `ArcTracker a r\xE9pondu ${res.status}`), { status: res.status });
      try {
        return await res.json();
      } catch {
        throw new ApiError("http", (0, import_i18n.tr)("ArcTracker: unexpected answer", "ArcTracker : r\xE9ponse inattendue"), { status: res.status });
      }
    },
    async getUser(path3) {
      const keys = opts.keys();
      if (!keys) throw new ApiError("user-key-rejected", (0, import_i18n.tr)("No keys", "Pas de cl\xE9s"));
      const now = opts.now();
      if (limitedUntil !== void 0 && limitedUntil > now)
        throw new ApiError("rate-limited", (0, import_i18n.tr)("ArcTracker rate limit reached", "Limite de requ\xEAtes ArcTracker atteinte"), { retryAt: limitedUntil });
      sent.push(now);
      let res;
      try {
        res = await get(path3, { "X-App-Key": keys.appKey, Authorization: `Bearer ${keys.userKey}` });
      } catch (err) {
        throw unreachable(err);
      }
      const after = opts.now();
      if (res.status === 429) {
        limitedUntil = resetAt(res.headers, after) ?? after + 15 * 6e4;
        throw new ApiError("rate-limited", (0, import_i18n.tr)("ArcTracker rate limit reached", "Limite de requ\xEAtes ArcTracker atteinte"), { status: 429, retryAt: limitedUntil });
      }
      if (res.headers.get("x-ratelimit-remaining") === "0") limitedUntil = resetAt(res.headers, after) ?? after + 15 * 6e4;
      if (res.status === 404) return null;
      if (res.status === 401) {
        const e = await errorOf(res);
        const said = `${e.code} ${e.message}`;
        const kind = /user|personal|bearer/i.test(said) ? "user-key-rejected" : /app/i.test(said) ? "app-key-rejected" : "user-key-rejected";
        throw new ApiError(kind, e.message || `HTTP 401`, { status: 401 });
      }
      if (res.status === 403) {
        const e = await errorOf(res);
        const scopes = [...new Set(e.message.match(/\b[a-z_]+:(?:read|write)\b/g) ?? [])];
        if (!scopes.length && /suspend|app key|app_key|INVALID_APP/i.test(`${e.code} ${e.message}`))
          throw new ApiError("app-key-rejected", e.message || "HTTP 403", { status: 403 });
        throw new ApiError("scope-missing", e.message || "HTTP 403", { status: 403, scopes });
      }
      if (!res.ok) throw new ApiError("http", (0, import_i18n.tr)(`ArcTracker answered ${res.status}`, `ArcTracker a r\xE9pondu ${res.status}`), { status: res.status });
      let body;
      try {
        body = await res.json();
      } catch {
        throw new ApiError("http", (0, import_i18n.tr)("ArcTracker: unexpected answer", "ArcTracker : r\xE9ponse inattendue"), { status: res.status });
      }
      const b = body && typeof body === "object" && !Array.isArray(body) ? body : void 0;
      return b && "data" in b ? { data: b.data, meta: b.meta } : { data: body, meta: void 0 };
    },
    retryAt() {
      return limitedUntil !== void 0 && limitedUntil > opts.now() ? limitedUntil : void 0;
    },
    budgetFreeAt(budget, need) {
      prune();
      const over = sent.length + need - budget;
      return over > 0 ? sent[over - 1] + HOUR : void 0;
    }
  };
}

// modules/arc-raiders/arcs.ts
var MARKED = { en: "The game marks a weak point on it.", fr: "Le jeu indique un point faible sur elle." };
var FRAME_HP = {
  "arc-turbine": 4e3,
  vaporizer: 1500,
  rocketeer: 1100,
  firefly: 200,
  hornet: 200,
  snitch: 158,
  wasp: 110,
  spotter: 80,
  bully: 3e3,
  bombardier: 2670,
  bastion: 2050,
  leaper: 1100,
  shredder: 385,
  "arc-surveyor": 257,
  skulker: 230,
  comet: 150,
  fireball: 20,
  pop: 20,
  tick: 10,
  hydra: 1050,
  sentinel: 300,
  turret: 80,
  matriarch: 23100,
  queen: 23100
};
var ARCS = [
  // ---- flying ----
  {
    id: "arc-turbine",
    name: { en: "ARC Turbine", fr: "Turbine ARC" },
    move: "flying",
    tough: "heavy",
    rank: 3,
    spot: 75,
    weakness: { en: "Its armor opens when it lands to start its turbine: hit the machinery then.", fr: "Son blindage s'ouvre quand elle se pose pour lancer sa turbine : vise la m\xE9canique \xE0 ce moment-l\xE0." },
    spawns: [{ map: "the-spaceport", sites: 12 }, { map: "blue-gate", sites: 11 }, { map: "dam-battleground", sites: 11 }, { map: "riven-tides", sites: 9 }, { map: "buried-city", sites: 8 }, { map: "pendola-pass", sites: 6 }],
    codes: ["Monolith"],
    drops: ["turbine_compressor", "advanced_arc_powercell", "arc_coolant", "arc_flex_rubber", "arc_motion_core", "arc_performance_steel", "arc_synthetic_resin", "arc_thermo_lining", "launcher_ammo", "medium_gun_parts", "arc_alloy", "arc_powercell"]
  },
  {
    id: "vaporizer",
    name: { en: "Vaporizer", fr: "Vaporisateur" },
    move: "flying",
    tough: "heavy",
    rank: 7,
    spot: 150,
    weakness: MARKED,
    spawns: [
      { map: "the-spaceport", sites: 8, escort: 6, more: ["Hurricane"] },
      { map: "blue-gate", sites: 7, escort: 7, more: ["Night Raid", "Hurricane"] },
      { map: "riven-tides", sites: 6, escort: 1, more: ["Night Raid"] },
      { map: "dam-battleground", sites: 5, escort: 6 },
      { map: "buried-city", sites: 2, escort: 6, more: ["Night Raid"] },
      { map: "stella-montis", sites: 1 }
    ],
    codes: ["LaserRocketeer"],
    drops: ["vaporizer_regulator", "advanced_arc_powercell", "arc_circuitry", "arc_flex_rubber", "energy_clip", "heavy_gun_parts", "arc_alloy", "electrical_components", "arc_powercell"]
  },
  {
    id: "rocketeer",
    name: { en: "Rocketeer", fr: "Artificier" },
    move: "flying",
    tough: "heavy",
    rank: 8,
    spot: 150,
    weakness: { en: "Destroy two thrusters, or shoot its core underneath.", fr: "D\xE9truis deux propulseurs, ou vise son noyau, en dessous." },
    destroyXp: 500,
    lootXp: 500,
    spawns: [
      { map: "dam-battleground", sites: 22, more: ["Night Raid", "Hurricane"] },
      { map: "the-spaceport", sites: 19, more: ["Hurricane"] },
      { map: "blue-gate", sites: 12, more: ["Night Raid", "Hurricane"] },
      { map: "riven-tides", sites: 8, more: ["Night Raid"] },
      { map: "buried-city", sites: 6, more: ["Night Raid"] }
    ],
    codes: ["Rocketeer"],
    drops: ["rocketeer_driver", "advanced_arc_powercell", "arc_circuitry", "arc_motion_core", "heavy_gun_parts", "launcher_ammo", "arc_alloy", "electrical_components", "arc_powercell"]
  },
  {
    id: "firefly",
    name: { en: "Firefly", fr: "Luciole" },
    move: "flying",
    tough: "light",
    rank: 15,
    spot: 65,
    weakness: { en: "Its flamethrower's fuel tank: one good shot makes it blow up.", fr: "Le r\xE9servoir de son lance-flammes : un tir bien plac\xE9 la fait exploser." },
    spawns: [
      { map: "the-spaceport", sites: 55, escort: 22, more: ["Hurricane", "Night Raid"] },
      { map: "blue-gate", sites: 46, escort: 24, more: ["Hurricane", "Night Raid"] },
      { map: "dam-battleground", sites: 31, escort: 25, more: ["Hurricane"] },
      { map: "buried-city", sites: 22, escort: 14, more: ["Hurricane", "Night Raid"] },
      { map: "riven-tides", sites: 13, escort: 14 },
      { map: "pendola-pass", sites: 8, escort: 1 },
      { map: "stella-montis", sites: 5, escort: 2, more: ["Night Raid"] }
    ],
    codes: [],
    drops: ["arc_synthetic_resin", "firefly_burner", "synthesized_fuel", "arc_alloy", "simple_gun_parts", "arc_powercell", "chemicals"]
  },
  {
    id: "hornet",
    name: { en: "Hornet", fr: "Frelon" },
    move: "flying",
    tough: "light",
    rank: 15,
    spot: 65,
    weakness: { en: "Unarmored rear thrusters.", fr: "Propulseurs arri\xE8re sans blindage." },
    destroyXp: 150,
    lootXp: 250,
    spawns: [
      { map: "the-spaceport", sites: 62, escort: 32, more: ["Hurricane", "Night Raid"] },
      { map: "dam-battleground", sites: 42, escort: 37, more: ["Hurricane"] },
      { map: "blue-gate", sites: 27, escort: 45, more: ["Hurricane", "Night Raid"] },
      { map: "buried-city", sites: 20, escort: 22, more: ["Night Raid", "Hurricane"] },
      { map: "riven-tides", sites: 17, escort: 13 },
      { map: "pendola-pass", sites: 16, escort: 13, more: ["Night Raid"] },
      { map: "stella-montis", sites: 2, escort: 4, more: ["Night Raid"] }
    ],
    codes: ["Hornet"],
    drops: ["arc_performance_steel", "arc_synthetic_resin", "hornet_driver", "arc_alloy", "simple_gun_parts", "arc_powercell", "damaged_hornet_driver", "medium_ammo"]
  },
  {
    id: "snitch",
    name: { en: "Snitch", fr: "Mouchard" },
    move: "flying",
    tough: "light",
    rank: 17,
    spot: 100,
    weakness: { en: "Thrusters, or the plating underneath.", fr: "Les propulseurs, ou le blindage du dessous." },
    destroyXp: 100,
    lootXp: 200,
    spawns: [
      { map: "dam-battleground", sites: 14, more: ["Hurricane", "Night Raid"] },
      { map: "the-spaceport", sites: 12, more: ["Hurricane"] },
      { map: "blue-gate", sites: 10, more: ["Hurricane"] },
      { map: "buried-city", sites: 9, more: ["Hurricane"] },
      { map: "pendola-pass", sites: 6, more: ["Night Raid"] },
      { map: "riven-tides", sites: 3 }
    ],
    codes: [],
    drops: ["arc_synthetic_resin", "arc_thermo_lining", "sensors", "arc_alloy", "snitch_scanner", "arc_powercell"]
  },
  {
    id: "wasp",
    name: { en: "Wasp", fr: "Gu\xEApe" },
    move: "flying",
    tough: "light",
    rank: 19,
    spot: 65,
    weakness: { en: "Unarmored thrusters.", fr: "Propulseurs sans blindage." },
    destroyXp: 100,
    lootXp: 200,
    spawns: [
      { map: "dam-battleground", sites: 20, escort: 62, more: ["Hurricane", "Night Raid"] },
      { map: "pendola-pass", sites: 12, escort: 21 },
      { map: "riven-tides", sites: 8, escort: 23 },
      { map: "the-spaceport", sites: 6, escort: 58, more: ["Hurricane"] },
      { map: "buried-city", sites: 4, escort: 30 },
      { map: "blue-gate", sites: 3, escort: 48 },
      { map: "stella-montis", sites: 1, escort: 5 }
    ],
    codes: ["Wasp"],
    drops: ["arc_synthetic_resin", "arc_thermo_lining", "wasp_driver", "arc_alloy", "simple_gun_parts", "arc_powercell", "damaged_wasp_driver", "light_ammo"]
  },
  {
    id: "spotter",
    name: { en: "Spotter", fr: "Observateur" },
    move: "flying",
    tough: "light",
    rank: 20,
    spot: 80,
    weakness: { en: "Unarmored thrusters.", fr: "Propulseurs sans blindage." },
    destroyXp: 100,
    lootXp: 200,
    spawns: [],
    // no fixed spawn: it comes with other ARC
    codes: ["Pinger"],
    drops: ["arc_synthetic_resin", "arc_thermo_lining", "sensors", "arc_alloy", "spotter_relay", "arc_powercell"]
  },
  // ---- ground ----
  {
    id: "bully",
    name: { en: "Bully", fr: "Brute" },
    move: "ground",
    tough: "heavy",
    rank: 4,
    spot: 150,
    weakness: { en: "It charges: tight passages and uneven ground slow it down.", fr: "Elle charge : les passages \xE9troits et le terrain accident\xE9 la freinent." },
    spawns: [{ map: "pendola-pass", sites: 8 }],
    codes: ["Tarragon"],
    drops: ["bully_fragmenter", "arc_alloy", "arc_powercell"]
  },
  {
    id: "bombardier",
    name: { en: "Bombardier", fr: "Bombardier" },
    move: "ground",
    tough: "heavy",
    rank: 5,
    spot: 60,
    weakness: { en: "Shooting the yellow canister on its back hits its core directly.", fr: "Tirer sur la cartouche jaune \xE0 l'arri\xE8re touche directement son noyau." },
    destroyXp: 500,
    lootXp: 300,
    spawns: [
      { map: "blue-gate", sites: 8, more: ["Hurricane"] },
      { map: "the-spaceport", sites: 8, more: ["Hurricane", "Night Raid"] },
      { map: "dam-battleground", sites: 5, more: ["Hurricane"] },
      { map: "riven-tides", sites: 5, more: ["Night Raid"] },
      { map: "pendola-pass", sites: 4 },
      { map: "buried-city", sites: 3 }
    ],
    codes: ["Monk"],
    drops: ["bombardier_cell", "advanced_arc_powercell", "arc_flex_rubber", "arc_motion_core", "arc_performance_steel", "heavy_gun_parts", "launcher_ammo", "arc_alloy", "mechanical_components", "arc_powercell"]
  },
  {
    id: "bastion",
    name: { en: "Bastion", fr: "Bastion" },
    move: "ground",
    tough: "heavy",
    rank: 6,
    spot: 60,
    weakness: { en: "Destroy the canister on its back to expose its weak point.", fr: "D\xE9truis la cartouche sur son dos pour exposer son point faible." },
    destroyXp: 500,
    lootXp: 250,
    spawns: [
      { map: "dam-battleground", sites: 9, more: ["Hurricane"] },
      { map: "the-spaceport", sites: 9, more: ["Hurricane"] },
      { map: "buried-city", sites: 6, more: ["Night Raid"] },
      { map: "blue-gate", sites: 5, more: ["Hurricane"] },
      { map: "riven-tides", sites: 5, more: ["Night Raid"] },
      { map: "pendola-pass", sites: 4 },
      { map: "stella-montis", sites: 1 }
    ],
    codes: ["Chonk"],
    drops: ["bastion_cell", "advanced_arc_powercell", "arc_circuitry", "arc_flex_rubber", "arc_motion_core", "arc_performance_steel", "medium_gun_parts", "arc_alloy", "mechanical_components", "arc_powercell", "medium_ammo"]
  },
  {
    id: "leaper",
    name: { en: "Leaper", fr: "Bondisseur" },
    move: "ground",
    tough: "heavy",
    rank: 8,
    spot: 100,
    weakness: { en: "Fire works best; you can also shoot its eye.", fr: "Le feu est le plus efficace ; tu peux aussi viser son \u0153il." },
    destroyXp: 500,
    lootXp: 500,
    spawns: [
      { map: "blue-gate", sites: 12, more: ["Hurricane"] },
      { map: "dam-battleground", sites: 12, more: ["Hurricane", "Night Raid"] },
      { map: "buried-city", sites: 6 },
      { map: "the-spaceport", sites: 6, more: ["Hurricane"] },
      { map: "pendola-pass", sites: 5 },
      { map: "riven-tides", sites: 3 }
    ],
    codes: [],
    drops: ["leaper_pulse_unit", "advanced_arc_powercell", "arc_flex_rubber", "arc_motion_core", "arc_performance_steel", "explosive_compound", "arc_alloy", "mechanical_components", "arc_powercell"]
  },
  {
    id: "shredder",
    name: { en: "Shredder", fr: "D\xE9chiqueteuse" },
    move: "ground",
    tough: "sturdy",
    rank: 11,
    spot: 45,
    weakness: { en: "The bar of eyes on its head; the orange core between its plates too.", fr: "La barre d'yeux sur sa t\xEAte ; le noyau orange entre ses plaques aussi." },
    destroyXp: 200,
    lootXp: 250,
    spawns: [
      { map: "stella-montis", sites: 20 },
      { map: "buried-city", sites: 12 },
      { map: "the-spaceport", sites: 12 },
      { map: "dam-battleground", sites: 9 },
      { map: "blue-gate", sites: 8 },
      { map: "pendola-pass", sites: 7 },
      { map: "riven-tides", sites: 7 }
    ],
    codes: [],
    drops: ["arc_synthetic_resin", "arc_thermo_lining", "shredder_gyro", "arc_alloy", "mechanical_components", "simple_gun_parts", "arc_powercell", "shotgun_ammo"]
  },
  {
    id: "arc-surveyor",
    name: { en: "ARC Surveyor", fr: "Guetteur ARC" },
    move: "ground",
    tough: "sturdy",
    rank: 13,
    spot: 45,
    weakness: { en: "Its energy core shows while it beams blue into the sky.", fr: "Son noyau d'\xE9nergie est expos\xE9 quand il projette son rayon bleu dans le ciel." },
    destroyXp: 200,
    lootXp: 300,
    spawns: [
      { map: "blue-gate", sites: 24, more: ["Close Scrutiny"] },
      { map: "dam-battleground", sites: 24, more: ["Close Scrutiny"] },
      { map: "buried-city", sites: 18, more: ["Close Scrutiny"] },
      { map: "the-spaceport", sites: 17, more: ["Close Scrutiny"] },
      { map: "riven-tides", sites: 10 }
    ],
    codes: ["Rollbot"],
    drops: ["advanced_arc_powercell", "arc_circuitry", "arc_coolant", "arc_motion_core", "arc_performance_steel", "sensors", "surveyor_vault", "arc_alloy", "mechanical_components", "arc_powercell", "tactical_mk3_defensive_blueprint", "vita_shot_blueprint", "vita_spray_blueprint"]
  },
  {
    id: "skulker",
    name: { en: "Skulker", fr: "R\xF4deur" },
    move: "ground",
    tough: "light",
    rank: 14,
    spot: 45,
    weakness: { en: "It waits in ambush, strikes with its tail and glides away: keep it in sight.", fr: "Il attend en embuscade, frappe avec sa queue puis s'\xE9loigne : garde-le en vue." },
    spawns: [{ map: "pendola-pass", sites: 14 }],
    codes: ["Meerkat"],
    drops: ["skulker_driver", "skulker_targeter", "arc_alloy", "arc_powercell"]
  },
  {
    id: "comet",
    name: { en: "Comet", fr: "Com\xE8te" },
    move: "ground",
    tough: "light",
    rank: 18,
    spot: 40,
    weakness: { en: "Its core opens while it charges: drop it before it reaches you, and spread out.", fr: "Son noyau s'ouvre quand elle charge : abats-la avant qu'elle t'atteigne, et ne restez pas group\xE9s." },
    spawns: [
      { map: "the-spaceport", sites: 40, escort: 15, more: ["Hurricane"] },
      { map: "blue-gate", sites: 30, escort: 18 },
      { map: "buried-city", sites: 25, escort: 12, more: ["Hurricane"] },
      { map: "dam-battleground", sites: 23, escort: 21 },
      { map: "riven-tides", sites: 7, escort: 9 },
      { map: "pendola-pass", sites: 6, escort: 1 },
      { map: "stella-montis", escort: 1 }
    ],
    codes: [],
    drops: ["advanced_arc_powercell", "arc_coolant", "arc_thermo_lining", "comet_igniter", "explosive_compound", "arc_alloy", "crude_explosives", "arc_powercell"]
  },
  {
    id: "fireball",
    name: { en: "Fireball", fr: "Bolide" },
    move: "ground",
    tough: "fragile",
    rank: 22,
    spot: 40,
    weakness: { en: "Its core shows while it uses the flamethrower.", fr: "Son noyau est expos\xE9 quand il utilise le lance-flammes." },
    destroyXp: 100,
    lootXp: 100,
    spawns: [
      { map: "the-spaceport", sites: 33, escort: 19, more: ["Night Raid"] },
      { map: "buried-city", sites: 23, escort: 22 },
      { map: "dam-battleground", sites: 23, escort: 12, more: ["Night Raid"] },
      { map: "pendola-pass", sites: 18, escort: 10 },
      { map: "stella-montis", sites: 17, escort: 14, more: ["Night Raid"] },
      { map: "blue-gate", sites: 16, escort: 11, more: ["Night Raid"] },
      { map: "riven-tides", sites: 12, escort: 2 }
    ],
    codes: ["Fireball"],
    drops: ["arc_coolant", "arc_thermo_lining", "arc_alloy", "crude_explosives", "fireball_burner", "arc_powercell", "damaged_fireball_burner"]
  },
  {
    id: "pop",
    name: { en: "Pop", fr: "Pop" },
    move: "ground",
    tough: "fragile",
    rank: 22,
    weakness: { en: "Just shoot it.", fr: "Il suffit de tirer dessus." },
    destroyXp: 50,
    lootXp: 100,
    spawns: [
      { map: "the-spaceport", sites: 34, escort: 11 },
      { map: "buried-city", sites: 32, escort: 13 },
      { map: "dam-battleground", sites: 22, escort: 8, more: ["Night Raid"] },
      { map: "pendola-pass", sites: 20, escort: 8 },
      { map: "blue-gate", sites: 17, escort: 7 },
      { map: "stella-montis", sites: 14, escort: 17, more: ["Night Raid"] },
      { map: "riven-tides", sites: 2, escort: 12 }
    ],
    codes: ["Pop"],
    drops: ["arc_coolant", "arc_thermo_lining", "arc_alloy", "crude_explosives", "pop_trigger", "arc_powercell"]
  },
  {
    id: "tick",
    name: { en: "Tick", fr: "Tique" },
    move: "ground",
    tough: "fragile",
    rank: 24,
    spot: 45,
    weakness: { en: "Just shoot it; one melee hit kills it too.", fr: "Il suffit de tirer dessus ; un coup de m\xEAl\xE9e l'ach\xE8ve aussi." },
    destroyXp: 50,
    lootXp: 100,
    spawns: [
      { map: "pendola-pass", sites: 62 },
      { map: "the-spaceport", sites: 42 },
      { map: "buried-city", sites: 36, more: ["Night Raid"] },
      { map: "dam-battleground", sites: 32, more: ["Night Raid"] },
      { map: "blue-gate", sites: 28, more: ["Night Raid"] },
      { map: "stella-montis", sites: 17, more: ["Night Raid"] },
      { map: "riven-tides", sites: 15 }
    ],
    codes: ["Tick"],
    drops: ["arc_flex_rubber", "arc_thermo_lining", "arc_alloy", "tick_pod", "arc_powercell", "damaged_tick_pod"]
  },
  // ---- stationary ----
  {
    id: "hydra",
    name: { en: "Hydra", fr: "Hydre" },
    move: "stationary",
    tough: "heavy",
    rank: 10,
    spot: 65,
    weakness: { en: "Thinner plating on its back; it can aim at several Raiders at once.", fr: "Blindage plus mince dans le dos ; elle peut viser plusieurs Raiders \xE0 la fois." },
    spawns: [
      { map: "pendola-pass", sites: 8 },
      { map: "blue-gate", sites: 1, only: ["ARC Frigate"] },
      { map: "buried-city", sites: 1, only: ["ARC Frigate"] },
      { map: "dam-battleground", sites: 1, only: ["ARC Frigate"] },
      { map: "the-spaceport", sites: 1, only: ["ARC Frigate"] }
    ],
    codes: [],
    drops: ["arc_alloy", "arc_powercell"]
  },
  {
    id: "sentinel",
    name: { en: "Sentinel", fr: "Sentinelle" },
    move: "stationary",
    tough: "sturdy",
    rank: 12,
    spot: 150,
    weakness: { en: "Its yellow unarmored canister is the target.", fr: "Sa cartouche jaune sans blindage est la cible." },
    destroyXp: 200,
    lootXp: 300,
    spawns: [
      { map: "the-spaceport", sites: 14, more: ["ARC Frigate"] },
      { map: "blue-gate", sites: 13, more: ["ARC Frigate", "Night Raid"] },
      { map: "buried-city", sites: 12, more: ["ARC Frigate"] },
      { map: "dam-battleground", sites: 12, more: ["ARC Frigate"] },
      { map: "riven-tides", sites: 5 },
      { map: "pendola-pass", sites: 3 },
      { map: "stella-montis", sites: 1 }
    ],
    codes: ["Sniper"],
    drops: ["advanced_arc_powercell", "arc_coolant", "arc_flex_rubber", "arc_motion_core", "arc_synthetic_resin", "arc_thermo_lining", "medium_gun_parts", "sentinel_firing_core", "arc_alloy", "simple_gun_parts", "arc_powercell", "heavy_ammo"]
  },
  {
    id: "turret",
    name: { en: "Turret", fr: "Tourelle" },
    move: "stationary",
    tough: "light",
    rank: 20,
    spot: 45,
    weakness: { en: "Unarmored: shooting it is enough.", fr: "Sans blindage : il suffit de tirer dessus." },
    destroyXp: 100,
    lootXp: 200,
    spawns: [
      { map: "stella-montis", sites: 23 },
      { map: "the-spaceport", sites: 23, more: ["ARC Frigate"] },
      { map: "buried-city", sites: 21, more: ["ARC Frigate", "Night Raid"] },
      { map: "dam-battleground", sites: 19, more: ["Night Raid", "ARC Frigate"] },
      { map: "pendola-pass", sites: 16 },
      { map: "blue-gate", sites: 15, more: ["ARC Frigate", "Night Raid"] },
      { map: "riven-tides", sites: 8 }
    ],
    codes: [],
    drops: ["arc_synthetic_resin", "arc_thermo_lining", "arc_alloy", "simple_gun_parts", "arc_powercell", "light_ammo"]
  },
  // ---- bosses: only while their map condition is on ----
  {
    id: "matriarch",
    name: { en: "Matriarch", fr: "Matriarche" },
    move: "boss",
    tough: "boss",
    rank: 1,
    spot: 60,
    weakness: {
      en: "Its glowing core, open while it attacks; the leg joints and the red areas on its crown too.",
      fr: "Son noyau lumineux, expos\xE9 quand elle attaque ; les articulations des pattes et les zones rouges de sa couronne aussi."
    },
    destroyXp: 1e3,
    lootXp: 500,
    spawns: [
      { map: "the-spaceport", sites: 5, only: ["Matriarch", "Harvester"] },
      { map: "riven-tides", sites: 4, only: ["The Queens"] },
      { map: "pendola-pass", sites: 3, only: ["Harvester", "Matriarch"] },
      { map: "blue-gate", sites: 2, only: ["Harvester", "Matriarch"] },
      { map: "dam-battleground", sites: 1, only: ["Matriarch"] }
    ],
    codes: ["Spearmint"],
    drops: ["matriarch_reactor", "complex_gun_parts", "magnetic_accelerator", "advanced_arc_powercell", "advanced_electrical_components", "advanced_mechanical_components", "arc_circuitry", "arc_coolant", "arc_flex_rubber", "arc_motion_core", "arc_performance_steel", "arc_synthetic_resin", "arc_thermo_lining", "arc_alloy", "arc_powercell"]
  },
  {
    id: "queen",
    name: { en: "Queen", fr: "Reine" },
    move: "boss",
    tough: "boss",
    rank: 1,
    spot: 60,
    weakness: { en: "The yellow joints of her legs; her core opens while she fires the laser.", fr: "Les articulations jaunes de ses pattes ; son noyau s'ouvre quand elle tire au laser." },
    destroyXp: 1e3,
    lootXp: 1e3,
    spawns: [
      { map: "blue-gate", sites: 4, only: ["Harvester", "Matriarch"] },
      { map: "riven-tides", sites: 4, only: ["The Queens"] },
      { map: "the-spaceport", sites: 4, only: ["Harvester", "Matriarch"] },
      { map: "pendola-pass", sites: 3, only: ["Harvester", "Matriarch"] },
      { map: "dam-battleground", sites: 1, only: ["Harvester"] }
    ],
    codes: ["Peppermint"],
    drops: ["queen_reactor", "complex_gun_parts", "magnetic_accelerator", "advanced_arc_powercell", "advanced_electrical_components", "advanced_mechanical_components", "arc_circuitry", "arc_coolant", "arc_flex_rubber", "arc_motion_core", "arc_performance_steel", "arc_synthetic_resin", "arc_thermo_lining", "arc_alloy", "arc_powercell"]
  }
].map((a) => ({ ...a, hp: FRAME_HP[a.id] }));
var arcByCode = (code) => ARCS.find((a) => a.codes.includes(code));
var arcsDropping = (itemId) => {
  const sites = (a) => a.spawns.reduce((n, s) => n + (s.only ? 0 : (s.sites ?? 0) + (s.escort ?? 0)), 0);
  return ARCS.filter((a) => a.drops.includes(itemId)).sort((a, b) => b.rank - a.rank || sites(b) - sites(a));
};

// modules/flaresync/types.ts
var FLARE_ID = "flaresync";
var SCOPES = ["profile:read", "stash:read", "loadout:read", "quests:read", "hideout:read", "projects:read", "rounds:read", "blueprints:read"];
var OPTIONAL_SCOPES = ["blueprints:read"];

// modules/flaresync/compute.ts
function itemRef(pub, id) {
  const it = pub.items.get(id);
  if (!it) return { id, name: { en: id } };
  const r = { id, name: it.name };
  if (it.rarity !== void 0) r.rarity = it.rarity;
  if (it.image) r.img = `/m/${FLARE_ID}/img/${encodeURIComponent(id)}`;
  return r;
}
var ref = itemRef;
function haveMap(user) {
  const have = /* @__PURE__ */ new Map();
  for (const e of [...user.stash, ...user.overflow ?? [], ...user.loadout]) have.set(e.itemId, (have.get(e.itemId) ?? 0) + e.qty);
  return have;
}
function neededItems(pub, user) {
  const have = haveMap(user);
  const byId = /* @__PURE__ */ new Map();
  const add = (req, reason) => {
    if (req.qty <= 0) return;
    let n = byId.get(req.itemId);
    if (!n) {
      n = { ...ref(pub, req.itemId), need: 0, have: have.get(req.itemId) ?? 0, reasons: [] };
      byId.set(req.itemId, n);
    }
    n.need += req.qty;
    n.reasons.push({ ...reason, qty: req.qty });
  };
  for (const q of pub.quests) {
    if (user.questsDone.has(q.id) || !questOpen(pub, user, q)) continue;
    for (const r of q.requiredItemIds) add(r, { kind: "quest", label: q.name, step: 1 });
  }
  for (const it of pub.items.values()) {
    if (researchKind(it) !== "perk" || isResearched(user, have, it.id)) continue;
    const task = it.research.quest;
    let step = 1;
    if (task && !user.questsDone.has(task)) {
      const q = pub.quests.find((x) => x.id === task || x.slug === task);
      if (!q || !questOpen(pub, user, q)) continue;
      step = 2;
    }
    for (const r of it.research.cost) add(r, { kind: "research", label: it.name, step });
  }
  const trackedLabel = { en: "in ARC Tracker", fr: "dans ARC Tracker" };
  for (const t of user.tracked ?? []) add({ itemId: t.itemId, qty: t.amount ?? 1 }, { kind: "tracked", label: trackedLabel, step: 1 });
  for (const st of pub.hideout) {
    const cur = user.stations.get(st.id) ?? 0;
    for (const lv of st.levels) {
      if (lv.level <= cur) continue;
      const label = { en: `${st.name.en} ${lv.level}`, ...st.name.fr !== void 0 ? { fr: `${st.name.fr} ${lv.level}` } : {} };
      for (const r of lv.requirements) add(r, { kind: "workshop", label, step: lv.level - cur });
    }
  }
  for (const pr of pub.projects) {
    const done = user.projectPhasesDone.get(pr.id) ?? 0;
    const sub = user.projectSubmitted?.get(pr.id);
    for (const ph of pr.phases) {
      if (ph.phase <= done) continue;
      const label = { en: `${pr.name.en} ${ph.phase}`, ...pr.name.fr !== void 0 ? { fr: `${pr.name.fr} ${ph.phase}` } : {} };
      const given = sub?.phase === ph.phase ? sub.items : void 0;
      for (const r of ph.requirements) add({ itemId: r.itemId, qty: r.qty - (given?.get(r.itemId) ?? 0) }, { kind: "project", label, step: ph.phase - done });
    }
  }
  const enemies = enemyNames(pub);
  for (const n of byId.values()) {
    n.reasons.sort((a, b) => a.step - b.step || KIND_RANK[a.kind] - KIND_RANK[b.kind]);
    const where = whereOf(pub, n.id, enemies, user, have);
    if (where) n.where = where;
    const it = pub.items.get(n.id);
    const left = Math.max(0, n.need - n.have);
    if (it && left > 0) {
      if (it.stack) n.slots = Math.ceil(left / it.stack);
      if (it.weight) n.weight = Math.round(left * it.weight * 10) / 10;
    }
  }
  const needed = [];
  const owned = [];
  for (const n of byId.values()) (n.need <= n.have ? owned : needed).push(n);
  return { needed, owned };
}
function questOpen(pub, user, q) {
  if (user.questsOpen) return user.questsOpen.has(q.id) || !!q.slug && user.questsOpen.has(q.slug);
  return (q.previous ?? []).every((p) => user.questsDone.has(p) || !pub.quests.some((x) => x.id === p));
}
var isResearched = (user, have, id) => user.researched?.has(id) ?? have.has(id);
function withLocal(user, local) {
  if (!local) return user;
  const u = { ...user, questsDone: new Set(user.questsDone), questProgress: new Map(user.questProgress) };
  if (local.quests.size) {
    u.questsOpen = /* @__PURE__ */ new Set();
    for (const [id, q] of local.quests) {
      if (q.state === "completed") u.questsDone.add(id);
      else u.questsDone.delete(id);
      if (q.state === "in_progress") {
        u.questsOpen.add(id);
        if (q.done !== void 0) u.questProgress.set(id, q.done);
      }
    }
  }
  if (local.research.size) u.researched = new Set([...local.research].filter(([, v]) => v > 0).map(([k]) => k));
  if (!u.blueprintsLearned && local.blueprints.size) u.blueprintsLearned = new Set([...local.blueprints].filter(([, v]) => v).map(([k]) => k));
  u.tracked = local.tracked;
  return u;
}
function researchKind(it) {
  if (!it.research) return void 0;
  if (it.research.quest || /^research$/i.test(it.type ?? "")) return "perk";
  if (/blueprint/i.test(it.type ?? "") || it.id.endsWith("_blueprint")) return "blueprint";
  return "design";
}
var firstWord = (s) => s.trim().split(/\s+/)[0] ?? s;
function frEnemy(s) {
  const t = s.replace(/\s+endommagée?s?$/i, "").trim();
  const m = /(?:\s(?:de|du|des)\s|\sd['’])([^]*)$/i.exec(t);
  return (m ? m[1] : t).trim();
}
function enemyNames(pub) {
  const out = /* @__PURE__ */ new Map();
  for (const it of pub.items.values()) {
    const a = it.dropEnemy ? arcByCode(it.dropEnemy) : void 0;
    if (a && !out.has(it.dropEnemy)) out.set(it.dropEnemy, a.name);
  }
  for (const it of pub.items.values()) {
    if (!it.dropEnemy || /^damaged\s/i.test(it.name.en)) continue;
    if (out.has(it.dropEnemy)) continue;
    const name = { en: firstWord(it.name.en) };
    if (it.name.fr) name.fr = frEnemy(it.name.fr);
    out.set(it.dropEnemy, name);
  }
  for (const it of pub.items.values())
    if (it.dropEnemy && !out.has(it.dropEnemy)) out.set(it.dropEnemy, { en: it.name.en.replace(/^damaged\s+/i, "").split(/\s+/)[0], ...it.name.fr ? { fr: frEnemy(it.name.fr) } : {} });
  return out;
}
var MAX_ARCS = 3;
function whereOf(pub, id, enemies = enemyNames(pub), user, have = user ? haveMap(user) : /* @__PURE__ */ new Map()) {
  const it = pub.items.get(id);
  if (!it) return void 0;
  const w = {};
  if (it.dropEnemy) {
    const e = enemies.get(it.dropEnemy);
    if (e) w.enemy = e;
    const a = arcByCode(it.dropEnemy);
    if (a) w.arc = { tough: a.tough, ...a.weakness ? { weakness: a.weakness } : {}, maps: a.spawns.map((s) => s.map) };
  }
  if (!w.enemy) {
    const by = arcsDropping(id);
    if (by.length) w.arcs = by.slice(0, MAX_ARCS).map((a) => a.name);
  }
  const zones = (it.foundIn ?? "").split(/\s*,\s*/).filter((z) => z && !((w.enemy || w.arcs) && /^arc$/i.test(z)));
  if (zones.length) w.zones = zones;
  if (it.vendors?.length)
    w.vendors = it.vendors.map((v) => {
      const o = { trader: v.trader, cost: v.cost.map((c) => ({ ...ref(pub, c.itemId), qty: c.qty })) };
      if (v.limit !== void 0) o.limit = v.limit;
      if (v.refreshS !== void 0) o.refreshS = v.refreshS;
      if (v.level !== void 0) o.level = v.level;
      return o;
    });
  const craft = user ? craftOf(pub, user, have, id) : void 0;
  if (craft) w.craft = craft;
  return w.enemy || w.arcs || w.zones || w.vendors || w.craft ? w : void 0;
}
var BENCHES = {
  workbench: { en: "Workbench", fr: "\xC9tabli" },
  in_raid: { en: "In raid", fr: "En raid" }
};
function craftOf(pub, user, have, id) {
  const c = pub.items.get(id)?.craft;
  if (!c) return void 0;
  const station = pub.hideout.find((s) => s.id === c.bench);
  const benchName = station?.name ?? BENCHES[c.bench] ?? { en: c.bench };
  const cost = c.cost.map((r) => ({ ...ref(pub, r.itemId), qty: r.qty, have: have.get(r.itemId) ?? 0 }));
  const info = { bench: c.bench, benchName, level: c.level, qty: c.qty, cost, can: 0 };
  const levelled = !!station && station.levels.length > 0;
  if (levelled && (user.stations.get(c.bench) ?? 0) < c.level) info.blocked = "bench";
  else if (c.blueprint && user.blueprintsLearned && !user.blueprintsLearned.has(id)) info.blocked = "blueprint";
  else {
    const n = Math.min(...cost.map((r) => Math.floor(r.have / r.qty)));
    if (n > 0) info.can = n * c.qty;
    else info.blocked = "items";
  }
  return info;
}
function upgradeRows(pub, user) {
  const have = haveMap(user);
  const out = [];
  for (const [id, owned] of have) {
    for (const u of pub.items.get(id)?.upgrades ?? []) {
      const cost = u.cost.map((r) => ({ ...ref(pub, r.itemId), qty: r.qty, have: have.get(r.itemId) ?? 0 }));
      const requires = u.requires?.map((r) => ref(pub, r));
      const row = {
        from: ref(pub, id),
        to: ref(pub, u.to),
        owned,
        cost,
        ready: cost.every((r) => r.have >= r.qty) && (u.requires ?? []).every((r) => have.has(r))
      };
      if (requires?.length) row.requires = requires;
      out.push(row);
    }
  }
  const share = (r) => r.cost.length ? r.cost.reduce((n, c) => n + Math.min(1, c.have / c.qty), 0) / r.cost.length : 1;
  return out.sort((a, b) => Number(b.ready) - Number(a.ready) || share(b) - share(a) || a.from.name.en.localeCompare(b.from.name.en));
}
function researchRows(pub, user) {
  const have = haveMap(user);
  const quests = new Map(pub.quests.map((q) => [q.id, q]));
  const out = [];
  for (const it of pub.items.values()) {
    const kind = researchKind(it);
    if (!kind) continue;
    const rs = it.research;
    let state;
    if (kind === "perk") state = isResearched(user, have, it.id) ? "done" : rs.quest && !user.questsDone.has(rs.quest) ? "task" : "available";
    else if (kind === "blueprint") state = !user.blueprintsLearned ? "unknown" : user.blueprintsLearned.has(it.id) ? "done" : "available";
    else state = !user.researched ? "unknown" : user.researched.has(it.id) ? "done" : "available";
    const row = {
      ...ref(pub, it.id),
      kind,
      level: rs.level,
      points: rs.points,
      state,
      cost: rs.cost.map((c) => ({ ...ref(pub, c.itemId), qty: c.qty, have: have.get(c.itemId) ?? 0 }))
    };
    const task = rs.quest ? quests.get(rs.quest) : void 0;
    if (task) {
      row.task = task.name;
      if (task.objectives[0]) row.taskGoal = task.objectives[0];
    }
    out.push(row);
  }
  return out.sort((a, b) => STATE_RANK[a.state] - STATE_RANK[b.state] || a.level - b.level || a.name.en.localeCompare(b.name.en));
}
var STATE_RANK = { available: 0, task: 1, unknown: 2, done: 3 };
function projectRows(pub, user) {
  const have = haveMap(user);
  return pub.projects.map((pr) => {
    const done = user.projectPhasesDone.get(pr.id) ?? 0;
    const sub = user.projectSubmitted?.get(pr.id);
    return {
      id: pr.id,
      name: pr.name,
      phases: pr.phases.map((ph) => {
        const given = sub?.phase === ph.phase ? sub.items : void 0;
        const p = {
          phase: ph.phase,
          done: ph.phase <= done,
          items: ph.requirements.map((r) => ({
            ...ref(pub, r.itemId),
            need: r.qty,
            given: ph.phase <= done ? r.qty : Math.min(r.qty, given?.get(r.itemId) ?? 0),
            have: have.get(r.itemId) ?? 0
          })),
          rewards: (ph.rewards ?? []).map((r) => ({ ...ref(pub, r.itemId), qty: r.qty }))
        };
        if (ph.name) p.name = ph.name;
        return p;
      })
    };
  });
}
function stashState(pub, user) {
  const info = user.stashInfo;
  const qty = /* @__PURE__ */ new Map();
  for (const e of [...user.stash, ...user.overflow ?? []]) qty.set(e.itemId, (qty.get(e.itemId) ?? 0) + e.qty);
  const items = [...qty].map(([id, q]) => ({ ...ref(pub, id), qty: q, cat: info?.catOf[id] ?? "misc", value: q * (pub.items.get(id)?.value ?? 0) }));
  const s = {
    categories: info?.categories ?? [],
    items: items.sort((a, b) => b.value - a.value || a.name.en.localeCompare(b.name.en)),
    loadout: (user.loadoutSlots ?? []).map((l) => ({ slot: l.slot, items: l.items.map((i) => ({ ...ref(pub, i.itemId), qty: i.qty })) }))
  };
  if (info?.used !== void 0) s.used = info.used;
  if (info?.max !== void 0) s.max = info.max;
  if (info?.value !== void 0) s.value = info.value;
  return s;
}
function raidSummary(rounds, total, seriesLen = 40) {
  const withProfit = rounds.filter((r) => r.profit !== void 0);
  const withValue = rounds.filter((r) => r.value !== void 0);
  const profit = withProfit.reduce((n, r) => n + r.profit, 0);
  const value = withValue.reduce((n, r) => n + r.value, 0);
  const perMap = {};
  for (const r of rounds) perMap[r.map] = (perMap[r.map] ?? 0) + 1;
  const last = [...rounds].sort((a, b) => b.at - a.at).slice(0, seriesLen).reverse();
  const s = {
    count: rounds.length,
    profit,
    avgProfit: withProfit.length ? Math.round(profit / withProfit.length) : 0,
    withProfit: withProfit.length,
    value,
    avgValue: withValue.length ? Math.round(value / withValue.length) : 0,
    withValue: withValue.length,
    perMap,
    series: { profit: last.map((r) => r.profit ?? 0), value: last.map((r) => r.value ?? 0), xp: last.map((r) => r.xp ?? 0) }
  };
  if (total !== void 0) s.total = total;
  return s;
}
function withLocalRaids(s, l) {
  if (!l || l.count <= 0) return s;
  const out = { ...s, count: l.count, total: l.count, perMap: Object.keys(l.perMap).length ? l.perMap : s.perMap };
  if (l.profit !== void 0 && l.profitRaids) {
    out.profit = l.profit;
    out.withProfit = l.profitRaids;
    out.avgProfit = Math.round(l.profit / l.profitRaids);
  }
  if (l.value !== void 0 && l.valueRaids) {
    out.value = l.value;
    out.withValue = l.valueRaids;
    out.avgValue = Math.round(l.value / l.valueRaids);
  }
  return out;
}
var KIND_RANK = { tracked: 0, quest: 1, workshop: 2, project: 3, research: 4 };
function newestRaid(raids) {
  let best;
  for (const r of raids) if (!best || r.at > best.at) best = r;
  return best;
}
function popupsBetween(prev, next) {
  if (!prev) return [];
  const out = [];
  const before = new Map(prev.quests.map((q) => [q.id, q]));
  for (const q of next.quests) {
    const p = before.get(q.id);
    if (!p) continue;
    if (q.done > p.done) {
      out.push({
        key: `quest-step:${q.id}:${q.done}`,
        kind: "quest-step",
        text: { en: `${q.name.en}: ${q.done}/${q.total}`, fr: `${q.name.fr ?? q.name.en} : ${q.done}/${q.total}` }
      });
    }
    if (q.ready && !p.ready) {
      out.push({
        key: `quest-ready:${q.id}`,
        kind: "quest-ready",
        text: { en: `${q.name.en}: ready to turn in`, fr: `${q.name.fr ?? q.name.en} : pr\xEAte \xE0 rendre` }
      });
    }
  }
  const lv = new Map(prev.stations.map((s) => [s.id, s.level]));
  for (const s of next.stations) {
    const p = lv.get(s.id);
    if (p !== void 0 && s.level > p) {
      out.push({
        key: `station:${s.id}:${s.level}`,
        kind: "station",
        text: { en: `${s.name.en} level ${s.level}`, fr: `${s.name.fr ?? s.name.en} niveau ${s.level}` }
      });
    }
  }
  const was = newestRaid(prev.raids);
  const now = newestRaid(next.raids);
  if (now && now.id !== was?.id) {
    const where = now.mapLabel ?? now.map;
    out.push({
      key: `raid:${now.id}`,
      kind: "raid",
      map: now.map,
      ...now.mapLabel ? { mapLabel: now.mapLabel } : {},
      text: { en: `New raid on ${where}`, fr: `Nouveau raid sur ${where}` }
    });
  }
  return out;
}

// modules/flaresync/local.ts
var import_node_fs = __toESM(require("node:fs"), 1);
var import_node_path = __toESM(require("node:path"), 1);
var defaultLocalDb = () => process.env.APPDATA ? import_node_path.default.join(process.env.APPDATA, "ARC Tracker", "arctracker-local.sqlite") : void 0;
function localStamp(file) {
  let best;
  for (const f of [file, `${file}-wal`]) {
    try {
      const t = import_node_fs.default.statSync(f).mtimeMs;
      if (best === void 0 || t > best) best = t;
    } catch {
    }
  }
  return best;
}
var num = (v) => typeof v === "number" && Number.isFinite(v) ? v : typeof v === "bigint" ? Number(v) : void 0;
var json = (v) => {
  if (typeof v !== "string") return void 0;
  try {
    return JSON.parse(v);
  } catch {
    return void 0;
  }
};
var obj = (v) => v && typeof v === "object" && !Array.isArray(v) ? v : void 0;
function readLocal(file, warn = () => {
}) {
  if (!file) return void 0;
  const at = localStamp(file);
  if (at === void 0 || !import_node_fs.default.existsSync(file)) return void 0;
  const sqlite = process.getBuiltinModule?.("node:sqlite");
  if (!sqlite?.DatabaseSync) {
    warn("ARC Tracker's local data: this Node has no SQLite");
    return void 0;
  }
  let db;
  try {
    db = new sqlite.DatabaseSync(file, { readOnly: true, timeout: 2e3 });
  } catch (err) {
    warn(`ARC Tracker's local data not opened: ${err instanceof Error ? err.message : String(err)}`);
    return void 0;
  }
  const rows = (name, sql, ...args) => {
    try {
      return db.prepare(sql).all(...args);
    } catch (err) {
      warn(`ARC Tracker's local data, ${name}: ${err instanceof Error ? err.message : String(err)}`);
      return [];
    }
  };
  const out = { at, tracked: [], quests: /* @__PURE__ */ new Map(), research: /* @__PURE__ */ new Map(), blueprints: /* @__PURE__ */ new Map() };
  try {
    for (const r of rows("account", "select kind, key, record from account_records where kind in ('player', 'quest', 'research', 'blueprint')")) {
      const key2 = typeof r.key === "string" ? r.key : void 0;
      const value = obj(json(r.record))?.value;
      if (!key2) continue;
      switch (r.kind) {
        case "player": {
          const level = num(obj(value)?.level);
          if (level !== void 0 && level > 0) out.level = level;
          break;
        }
        case "quest": {
          const v = obj(value);
          if (typeof v?.state !== "string") break;
          const q = { state: v.state };
          const done = num(v.done);
          const total = num(v.total);
          if (done !== void 0) q.done = done;
          if (total !== void 0) q.total = total;
          out.quests.set(key2, q);
          break;
        }
        case "research": {
          const n = num(value);
          if (n !== void 0) out.research.set(key2, n);
          break;
        }
        case "blueprint":
          if (typeof value === "boolean") out.blueprints.set(key2, value);
          break;
      }
    }
    if (out.level === void 0) {
      const p = rows("player", "select level from player where id = 1")[0];
      const level = num(p?.level);
      if (level !== void 0 && level > 0) out.level = level;
    }
    for (const r of rows("tracking", "select json from tracking_items where removed_at is null")) {
      const t = obj(json(r.json));
      const target = obj(t?.target);
      if (target?.kind !== "item" || typeof target.id !== "string" || t?.removedAt || t?.pausedAt) continue;
      const amount = num(t?.amount);
      out.tracked.push(amount !== void 0 && amount > 0 ? { itemId: target.id, amount } : { itemId: target.id });
    }
    const stats = obj(json(rows("raids", "select json from companion_cache where key = 'raids_stats'")[0]?.json));
    const totals = obj(stats?.totals);
    const count2 = num(totals?.raids);
    if (totals && count2 !== void 0) {
      const raids = { count: count2, perMap: {} };
      const set = (k, v) => {
        const n = num(v);
        if (n !== void 0) raids[k] = n;
      };
      set("profit", totals.profit);
      set("profitRaids", totals.profitRaids);
      set("value", totals.valueOut);
      set("valueRaids", totals.valueRaids);
      set("xp", totals.xp);
      for (const m of Array.isArray(stats?.maps) ? stats.maps : []) {
        const o = obj(m);
        const n = num(o?.raids);
        if (o && n !== void 0) raids.perMap[typeof o.mapId === "string" && o.mapId ? o.mapId : "unknown"] = n;
      }
      out.raids = raids;
    }
  } finally {
    db.close();
  }
  const any = out.level !== void 0 || out.tracked.length || out.quests.size || out.research.size || out.raids;
  return any ? out : void 0;
}

// modules/flaresync/normalize.ts
var isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
var str = (v, max = 200) => typeof v === "string" && v.trim() ? v.trim().slice(0, max) : typeof v === "number" && Number.isFinite(v) ? String(v) : void 0;
var num2 = (v) => {
  const n = typeof v === "string" && v.trim() ? Number(v) : v;
  return typeof n === "number" && Number.isFinite(n) ? n : void 0;
};
function pick(o, keys) {
  for (const k of keys) if (o[k] !== void 0 && o[k] !== null) return o[k];
  return void 0;
}
function text(v) {
  if (typeof v === "string") return v.trim() ? { en: v.trim() } : void 0;
  if (!isObj(v)) return void 0;
  const en = str(v.en) ?? Object.values(v).map((x) => str(x)).find(Boolean);
  if (!en) return void 0;
  const fr = str(v.fr);
  return fr ? { en, fr } : { en };
}
function entries(v) {
  if (Array.isArray(v)) return v.map((x) => [void 0, x]);
  if (isObj(v)) return Object.entries(v);
  return [];
}
var values = (v) => entries(v).map(([, x]) => x);
function section(v, keys) {
  if (Array.isArray(v)) return v;
  if (!isObj(v)) return void 0;
  for (const k of keys) if (v[k] !== void 0 && v[k] !== null) return v[k];
  if (v.data !== void 0) return section(v.data, keys);
  return void 0;
}
var key = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
function reqs(v) {
  const out = [];
  for (const r of values(v)) {
    if (!isObj(r)) continue;
    const itemId = str(pick(r, ["itemId", "item_id", "id"]));
    const qty = num2(pick(r, ["quantity", "qty", "amount", "count"])) ?? 1;
    if (itemId && qty > 0) out.push({ itemId, qty });
  }
  return out;
}
function dictReqs(v) {
  if (!isObj(v)) return reqs(v);
  const out = [];
  for (const [itemId, q] of Object.entries(v)) {
    const qty = num2(q);
    if (qty !== void 0 && qty > 0) out.push({ itemId, qty });
  }
  return out;
}
var IMAGE_HOST = "cdn.arctracker.io";
function imageUrl(v) {
  const s = str(v, 500);
  if (!s) return void 0;
  try {
    const u = new URL(s);
    return u.protocol === "https:" && u.hostname === IMAGE_HOST ? u.href : void 0;
  } catch {
    return void 0;
  }
}
function time(v) {
  const n = num2(v);
  if (n !== void 0) return n > 1e12 ? n : n > 0 ? n * 1e3 : void 0;
  if (typeof v === "string") {
    const t = Date.parse(v);
    return Number.isFinite(t) ? t : void 0;
  }
  return void 0;
}
function toPublicData(raw) {
  const items = /* @__PURE__ */ new Map();
  for (const v of values(section(raw.items, ["items"]))) {
    if (!isObj(v)) continue;
    const id = str(v.id);
    const name = text(v.name);
    if (!id || !name) continue;
    const it = { id, name, value: Math.max(0, num2(v.value) ?? 0) };
    const rarity = str(v.rarity, 40);
    if (rarity) it.rarity = rarity;
    if (isObj(v.recyclesInto)) {
      const rec = {};
      for (const [m, q] of Object.entries(v.recyclesInto)) {
        const n = num2(q);
        if (n !== void 0 && n > 0) rec[m] = n;
      }
      if (Object.keys(rec).length) it.recyclesInto = rec;
    }
    const image = imageUrl(pick(v, ["imageFilename", "image", "imageUrl"]));
    if (image) it.image = image;
    const type = str(v.type, 40);
    if (type) it.type = type;
    const rs = values(v.research).find((r) => isObj(r) && (r.station === void 0 || r.station === "research_station"));
    if (isObj(rs)) {
      const level = num2(rs.level);
      if (level !== void 0) {
        const research = { level, points: Math.max(0, num2(rs.points) ?? 0), cost: dictReqs(rs.cost) };
        const quest = values(rs.requires).map((x) => isObj(x) ? str(x.questId) : void 0).find(Boolean);
        if (quest) research.quest = quest;
        it.research = research;
      }
    }
    const foundIn = str(v.foundIn, 120);
    if (foundIn) it.foundIn = foundIn;
    const cls = isObj(v.mechanics) && isObj(v.mechanics.classification) ? v.mechanics.classification : void 0;
    const enemy = cls && Array.isArray(cls.dropEnemy) ? str(cls.dropEnemy[0], 60) : void 0;
    if (enemy) it.dropEnemy = enemy;
    const vendors = [];
    for (const s of values(v.vendors)) {
      if (!isObj(s)) continue;
      const trader = str(s.trader, 60);
      if (!trader) continue;
      const vd = { trader, cost: dictReqs(s.cost) };
      const limit = num2(s.limit);
      const refreshS = num2(s.refreshSeconds);
      const level = num2(s.requiredLevel);
      if (limit !== void 0 && limit > 0) vd.limit = limit;
      if (refreshS !== void 0 && refreshS > 0) vd.refreshS = refreshS;
      if (level !== void 0 && level > 0) vd.level = level;
      vendors.push(vd);
    }
    if (vendors.length) it.vendors = vendors;
    const stack = num2(v.stackSize);
    if (stack !== void 0 && stack >= 1) it.stack = stack;
    const weight = num2(v.weightKg);
    if (weight !== void 0 && weight >= 0) it.weight = weight;
    const recipe = dictReqs(v.recipe);
    const bench = str(v.craftBench, 40);
    if (recipe.length && bench) {
      const craft = { bench, level: Math.max(0, num2(v.stationLevelRequired) ?? 0), cost: recipe, qty: Math.max(1, num2(v.craftQuantity) ?? 1) };
      if (v.blueprintLocked === true) craft.blueprint = true;
      it.craft = craft;
    }
    const ups = [];
    for (const u of Array.isArray(v.upgrades) ? v.upgrades : [v.upgrades]) {
      if (!isObj(u)) continue;
      const to = str(u.to, 80);
      if (!to) continue;
      const up = { to, cost: dictReqs(u.cost) };
      const requires = values(u.requires).map((r) => isObj(r) ? str(r.itemId) : str(r)).filter((x) => !!x);
      if (requires.length) up.requires = requires;
      ups.push(up);
    }
    if (ups.length) it.upgrades = ups;
    items.set(id, it);
  }
  const quests = [];
  for (const v of values(section(raw.quests, ["quests"]))) {
    if (!isObj(v)) continue;
    const id = str(v.id);
    const name = text(v.name);
    if (!id || !name) continue;
    const map = Array.isArray(v.map) ? str(v.map[0]) : str(v.map);
    const q = {
      id,
      name,
      trader: str(v.trader, 60) ?? "",
      xp: num2(v.xp) ?? 0,
      objectives: values(v.objectives).map(text).filter((t) => !!t),
      requiredItemIds: reqs(v.requiredItemIds),
      rewards: reqs(v.rewardItemIds ?? v.rewards)
    };
    if (map) q.map = map;
    if (v.kind === "research" || /^research station$/i.test(q.trader)) q.research = true;
    const slug = str(v.slug);
    if (slug) q.slug = slug;
    if (Array.isArray(v.previousQuestIds)) q.previous = v.previousQuestIds.map((x) => str(x)).filter((x) => !!x);
    quests.push(q);
  }
  const hideout = [];
  for (const v of values(section(raw.hideout, ["hideoutModules", "modules", "hideout"]))) {
    if (!isObj(v)) continue;
    const id = str(v.id);
    const name = text(v.name);
    if (!id || !name) continue;
    const levels = [];
    for (const l of values(v.levels)) {
      if (!isObj(l)) continue;
      const level = num2(l.level);
      if (level !== void 0 && level >= 1) levels.push({ level, requirements: reqs(l.requirementItemIds ?? l.requirements) });
    }
    if (levels.length) hideout.push({ id, name, levels: levels.sort((a, b) => a.level - b.level) });
  }
  const projects = [];
  for (const v of values(section(raw.projects, ["projects"]))) {
    if (!isObj(v) || v.disabled === true) continue;
    const id = str(v.id);
    const name = text(v.name);
    if (!id || !name) continue;
    const phases = [];
    for (const p of values(v.phases)) {
      if (!isObj(p)) continue;
      const phase = num2(p.phase);
      if (phase === void 0 || phase < 1) continue;
      const ph = { phase, requirements: reqs(p.requirementItemIds ?? p.requirements) };
      const pname = text(p.name);
      if (pname) ph.name = pname;
      const rewards = reqs(p.rewards ?? p.rewardItemIds);
      if (rewards.length) ph.rewards = rewards;
      phases.push(ph);
    }
    const pr = { id, name, phases: phases.sort((a, b) => a.phase - b.phase) };
    const s = time(v.startDate);
    const e = time(v.endDate);
    if (s !== void 0) pr.startsAt = s;
    if (e !== void 0) pr.endsAt = e;
    projects.push(pr);
  }
  return { items, quests, hideout, projects };
}
var CACHE_V = 2;
var toCache = (p, fetchedAt) => ({ v: CACHE_V, fetchedAt, items: [...p.items.values()], quests: p.quests, hideout: p.hideout, projects: p.projects });
function fromCache(c) {
  if (!isObj(c) || c.v !== CACHE_V || !Array.isArray(c.items) || !Array.isArray(c.quests) || !Array.isArray(c.hideout) || !Array.isArray(c.projects)) return void 0;
  const fetchedAt = num2(c.fetchedAt);
  if (fetchedAt === void 0) return void 0;
  const items = /* @__PURE__ */ new Map();
  for (const i of c.items) if (isObj(i) && typeof i.id === "string") items.set(i.id, i);
  return { pub: { items, quests: c.quests, hideout: c.hideout, projects: c.projects }, fetchedAt };
}
function resolver(ids) {
  const m = /* @__PURE__ */ new Map();
  for (const [id, alt] of ids) {
    for (const s of [id, alt]) if (s) {
      m.set(s, id);
      m.set(key(s), id);
    }
  }
  return (v) => m.get(v) ?? m.get(key(v)) ?? v;
}
var hasContent = (v) => Array.isArray(v) ? v.some(hasContent) : isObj(v) ? Object.values(v).some(hasContent) : v !== void 0 && v !== null;
var outline = (v) => isObj(v) ? `{${Object.keys(v).slice(0, 12).join(", ")}}` : Array.isArray(v) ? `[${v.length}]` : typeof v;
var ITEM_ID_KEYS = ["itemId", "item_id", "gameId", "game_id"];
var QTY_KEYS = ["quantity", "qty", "amount", "count", "stack", "stackCount"];
function stashOf(v, itemOf, known) {
  const out = [];
  for (const e of values(section(v, ["items", "stash", "slots", "inventory"]))) {
    if (!isObj(e)) continue;
    let id = str(pick(e, ITEM_ID_KEYS)) ?? (isObj(e.item) ? str(pick(e.item, ["id", ...ITEM_ID_KEYS])) : void 0);
    if (!id) {
      const plain = str(e.id);
      if (plain && known(itemOf(plain))) id = plain;
    }
    if (!id) continue;
    const qty = num2(pick(e, QTY_KEYS)) ?? 1;
    if (qty > 0) out.push({ itemId: itemOf(id), qty });
  }
  return out;
}
var ITEM_INFO_KEYS = /* @__PURE__ */ new Set(["item", "name", "description", "recipe", "recyclesInto", "salvagesInto", "repairCost", "upgradeCost", "craftCost", "effects", "mechanics", "research", "vendors", "foundIn", "compatibleWith", "upgrades", "upgradesTo", "repairMaterials"]);
function loadoutOf(v, itemOf, known) {
  const out = [];
  const walk = (x, depth) => {
    if (depth > 6) return;
    if (Array.isArray(x)) {
      for (const y of x) walk(y, depth + 1);
      return;
    }
    if (!isObj(x)) return;
    let id = str(pick(x, ITEM_ID_KEYS)) ?? (isObj(x.item) ? str(pick(x.item, ["id", ...ITEM_ID_KEYS])) : void 0);
    if (!id) {
      const plain = str(x.id);
      if (plain && known(itemOf(plain))) id = plain;
    }
    if (id) {
      const qty = num2(pick(x, QTY_KEYS)) ?? 1;
      if (qty > 0) out.push({ itemId: itemOf(id), qty });
    }
    for (const [k, y] of Object.entries(x)) if (!ITEM_INFO_KEYS.has(k) && typeof y === "object") walk(y, depth + 1);
  };
  walk(v, 0);
  return out;
}
var DONE_RE = /^(complete|completed|done|finished|turned.?in|handed.?in)$/i;
function count(v) {
  if (Array.isArray(v)) return v.length;
  return num2(v);
}
function questsOf(v, questOf) {
  const done = /* @__PURE__ */ new Set();
  const progress = /* @__PURE__ */ new Map();
  const d = isObj(v) && isObj(v.data) ? v.data : v;
  if (isObj(d)) for (const k of ["completed", "completedQuests", "completedQuestIds", "done"]) {
    if (Array.isArray(d[k])) for (const x of d[k]) {
      const id = str(x) ?? (isObj(x) ? str(pick(x, ["questId", "quest_id", "id", "slug"])) : void 0);
      if (id) done.add(questOf(id));
    }
  }
  const list = section(d, ["quests", "progress", "items", "inProgress"]);
  for (const [k, e] of entries(list)) {
    if (e === true && k) {
      done.add(questOf(k));
      continue;
    }
    if (!isObj(e)) continue;
    const raw = str(pick(e, ["questId", "quest_id", "id", "slug"])) ?? k;
    if (!raw) continue;
    const id = questOf(raw);
    const status = str(pick(e, ["status", "state"]));
    if (e.completed === true || e.isCompleted === true || e.done === true || status && DONE_RE.test(status)) {
      done.add(id);
      continue;
    }
    let n = count(pick(e, ["completedObjectives", "objectivesCompleted", "completedSteps", "stepsCompleted", "objectivesDone", "progress"]));
    if (n === void 0 && Array.isArray(e.objectives))
      n = e.objectives.filter((o) => isObj(o) && (o.completed === true || o.done === true || o.isCompleted === true)).length;
    if (n !== void 0 && n >= 0) progress.set(id, n);
  }
  return { done, progress };
}
function levelsOf(v, listKeys, idKeys, valueKeys, idOf, current = false) {
  const out = /* @__PURE__ */ new Map();
  for (const [k, e] of entries(section(v, listKeys))) {
    if (typeof e === "number" && k) {
      out.set(idOf(k), e);
      continue;
    }
    if (!isObj(e)) continue;
    const raw = str(pick(e, idKeys)) ?? k;
    if (!raw) continue;
    let n = count(pick(e, valueKeys));
    if (n === void 0 && current) {
      const cur = num2(pick(e, ["currentPhase", "current_phase"]));
      if (cur !== void 0) n = Math.max(0, cur - 1);
    }
    if (n === void 0 && Array.isArray(e.phases))
      n = e.phases.filter((p) => isObj(p) && (p.completed === true || p.done === true || p.isCompleted === true)).length;
    if (n !== void 0 && n >= 0) out.set(idOf(raw), n);
  }
  return out;
}
function submittedOf(v, projectOf, itemOf) {
  const out = /* @__PURE__ */ new Map();
  for (const [k, e] of entries(section(v, ["projects", "progress"]))) {
    if (!isObj(e) || !Array.isArray(e.phases)) continue;
    const raw = str(pick(e, ["projectId", "project_id", "id", "slug"])) ?? k;
    if (!raw) continue;
    const open = e.phases.filter((p) => isObj(p) && num2(p.phase) !== void 0 && p.completed !== true && p.done !== true && p.isCompleted !== true).sort((a, b) => num2(a.phase) - num2(b.phase))[0];
    if (!open) continue;
    const items = /* @__PURE__ */ new Map();
    for (const r of values(open.requirements)) {
      if (!isObj(r)) continue;
      const itemId = str(pick(r, ["itemId", "item_id", "id"]));
      const n = num2(pick(r, ["submitted", "delivered", "handedIn", "contributed"]));
      if (itemId && n !== void 0 && n > 0) items.set(itemOf(itemId), (items.get(itemOf(itemId)) ?? 0) + n);
    }
    if (items.size) out.set(projectOf(raw), { phase: num2(open.phase), items });
  }
  return out;
}
function syncedOf(raw) {
  let best;
  const see = (v) => {
    const t = typeof v === "string" ? time(v) : void 0;
    if (t !== void 0 && (best === void 0 || t > best)) best = t;
  };
  for (const s of [raw.stash, raw.loadout, raw.rounds]) {
    if (!isObj(s)) continue;
    see(s.syncedAt);
    if (isObj(s.data)) see(s.data.syncedAt);
  }
  for (const r of values(section(raw.rounds, ["rounds"]))) if (isObj(r)) see(r.syncedAt);
  return best;
}
function outcomeOf(v) {
  const s = (str(v) ?? "").toLowerCase();
  if (/extract|surviv|success|escaped/.test(s)) return "extracted";
  if (/die|dead|death|kill|knock|fail|lost|downed/.test(s)) return "died";
  return "unknown";
}
function sumOf(v) {
  if (isObj(v)) {
    let n = 0;
    let any = false;
    for (const x of Object.values(v)) {
      const y = num2(x);
      if (y !== void 0) {
        n += y;
        any = true;
      }
    }
    return any ? n : void 0;
  }
  return num2(v);
}
function toRounds(v, pub) {
  const itemOf = resolver([...pub.items.keys()].map((id) => [id, void 0]));
  const out = [];
  for (const e of values(section(v, ["rounds", "items", "history", "raids"]))) {
    if (!isObj(e)) continue;
    const id = str(pick(e, ["id", "roundId", "round_id", "matchId", "match_id"]));
    if (!id) continue;
    const m = e.map;
    const map = (isObj(m) ? str(pick(m, ["slug", "id"])) ?? text(m.name)?.en : str(pick(e, ["map", "mapSlug", "map_slug", "mapId", "mapName"]))) ?? "unknown";
    const at = time(pick(e, ["roundEndedAt", "endedAt", "ended_at", "finishedAt", "startedAt", "started_at", "createdAt", "created_at", "date", "timestamp", "playedAt"])) ?? 0;
    const row = { id, map, at, outcome: outcomeOf(pick(e, ["outcome", "result", "status"])), loot: [] };
    const mapLabel = str(e.mapName, 60) ?? (isObj(m) ? text(m.name)?.en : void 0);
    if (mapLabel && mapLabel !== map) row.mapLabel = mapLabel;
    const killer = pick(e, ["killedBy", "killed_by", "killer"]);
    const killedBy = isObj(killer) ? str(pick(killer, ["name", "displayName", "type"])) ?? text(killer.name)?.en : str(killer);
    if (killedBy) row.killedBy = killedBy;
    const ms = num2(pick(e, ["durationMs", "duration_ms"]));
    const nums = [
      ["durationS", ms !== void 0 ? ms / 1e3 : pick(e, ["durationS", "durationSeconds", "duration_s", "duration"])],
      // Profit: what the raid earned net of what was brought in; value: what was brought back out.
      ["profit", pick(e, ["netValue", "profit", "netProfit", "net_profit", "net"])],
      ["value", pick(e, ["valueExtracted", "value", "lootValue", "loot_value", "totalValue", "extractedValue"])],
      ["xp", pick(e, ["xp", "xpGained", "xp_gained", "experience", "score"])],
      ["kills", sumOf(pick(e, ["kills", "killCount", "kill_count"]))],
      ["arcKills", pick(e, ["arcKills", "arc_kills"])],
      ["playerKills", pick(e, ["playerKills", "player_kills"])],
      ["damage", sumOf(pick(e, ["damage", "damageDealt", "damage_dealt", "totalDamage"]))]
    ];
    for (const [k, x] of nums) {
      const n = num2(x);
      if (n !== void 0) row[k] = n;
    }
    const lootRaw = pick(e, ["loot", "lootedItems", "looted_items", "items"]);
    const lootList = isObj(lootRaw) && lootRaw.items !== void 0 ? lootRaw.items : lootRaw;
    for (const l of values(lootList)) {
      if (!isObj(l)) continue;
      const lid = str(pick(l, [...ITEM_ID_KEYS, "id"])) ?? (isObj(l.item) ? str(pick(l.item, ["id", ...ITEM_ID_KEYS])) : void 0);
      const qty = num2(pick(l, QTY_KEYS)) ?? 1;
      if (lid && qty > 0) row.loot.push({ ...itemRef(pub, itemOf(lid)), qty });
    }
    out.push(row);
  }
  return out;
}
var dataOf = (v) => isObj(v) ? isObj(v.data) ? v.data : v : void 0;
function stashInfoOf(v, itemOf) {
  const d = dataOf(v);
  if (!d) return void 0;
  const keyOf = /* @__PURE__ */ new Map();
  const categories = [];
  for (const c of values(d.categories)) {
    if (!isObj(c)) continue;
    const k = str(c.key, 40);
    if (!k) continue;
    const n = num2(c.category);
    if (n !== void 0) keyOf.set(n, k);
    categories.push({ key: k, stacks: Math.max(0, num2(c.stacks) ?? 0), value: Math.max(0, num2(c.value) ?? 0) });
  }
  const catOf = {};
  for (const e of values(d.items)) {
    if (!isObj(e)) continue;
    const id = str(pick(e, ITEM_ID_KEYS));
    const c = num2(e.category);
    const k = c !== void 0 ? keyOf.get(c) : str(e.category, 40);
    if (id && k) catOf[itemOf(id)] = k;
  }
  const info = { categories, catOf };
  const value = num2(d.value);
  if (value !== void 0) info.value = value;
  if (isObj(d.slots)) {
    const used = num2(d.slots.used);
    const max = num2(d.slots.max);
    if (used !== void 0) info.used = used;
    if (max !== void 0) info.max = max;
  }
  return value === void 0 && !categories.length && info.used === void 0 ? void 0 : info;
}
var SLOT_KEYS = [
  ["equipment", ["augment", "shield"]],
  ["weapons", ["weapon1", "weapon2"]],
  ["backpack", ["backpack"]],
  ["quick", ["quickItems", "quickUse"]],
  ["safe", ["safePocket"]]
];
function loadoutSlotsOf(v, itemOf) {
  const d = dataOf(v);
  const l = d && isObj(d.loadout) ? d.loadout : d;
  if (!l) return void 0;
  const out = [];
  for (const [slot, keys] of SLOT_KEYS) {
    const items = [];
    for (const k of keys) {
      const x = l[k];
      for (const e of Array.isArray(x) ? x : [x]) {
        if (!isObj(e)) continue;
        const id = str(pick(e, ITEM_ID_KEYS)) ?? (isObj(e.item) ? str(pick(e.item, ["id", ...ITEM_ID_KEYS])) : void 0);
        const qty = num2(pick(e, QTY_KEYS)) ?? 1;
        if (id && qty > 0) items.push({ itemId: itemOf(id), qty });
      }
    }
    if (items.length) out.push({ slot, items });
  }
  return out.length ? out : void 0;
}
function blueprintsOf(v, itemOf) {
  const list = section(v, ["blueprints"]);
  if (!Array.isArray(list)) return void 0;
  const out = /* @__PURE__ */ new Set();
  for (const b of list) {
    if (!isObj(b) || b.learned !== true) continue;
    const id = str(pick(b, ["id", "itemId", "targetItemId"]));
    if (id) out.add(itemOf(id));
  }
  return out;
}
function roundsTotalOf(v) {
  const d = dataOf(v);
  const p = d && isObj(d.pagination) ? d.pagination : void 0;
  return p ? num2(p.total) : void 0;
}
function profileOf(v) {
  if (!isObj(v)) return void 0;
  const p = isObj(v.user) ? v.user : isObj(v.profile) ? v.profile : v;
  const name = str(pick(p, ["username", "displayName", "display_name", "name", "embarkName", "embark_name"]), 60);
  const level = num2(pick(p, ["level", "playerLevel", "player_level"]));
  if (!name && level === void 0) return void 0;
  return level !== void 0 && level > 1 ? { name: name ?? "", level } : { name: name ?? "" };
}
function toUserData(raw, pub, warn = () => {
}) {
  const itemOf = resolver([...pub.items.keys()].map((id) => [id, void 0]));
  const known = (id) => pub.items.has(id);
  const questOf = resolver(pub.quests.map((q2) => [q2.id, q2.slug]));
  const stationOf = resolver(pub.hideout.map((s) => [s.id, void 0]));
  const projectOf = resolver(pub.projects.map((p) => [p.id, void 0]));
  const guard = (name, v, read, empty) => {
    let t;
    try {
      t = read();
    } catch (err) {
      warn(`${name}: could not read it (${err instanceof Error ? err.message : String(err)})`);
      return void 0;
    }
    if (empty(t) && hasContent(v)) warn(`${name}: unexpected shape ${outline(isObj(v) && v.data !== void 0 ? v.data : v)}, nothing read`);
    return t;
  };
  const stash = guard("stash", raw.stash, () => stashOf(raw.stash, itemOf, known), (t) => t.length === 0) ?? [];
  const overflowRaw = isObj(raw.stash) ? raw.stash.overflow ?? (isObj(raw.stash.data) ? raw.stash.data.overflow : void 0) : void 0;
  const overflow = Array.isArray(overflowRaw) ? guard("stash overflow", void 0, () => stashOf(overflowRaw, itemOf, known), () => false) ?? [] : [];
  const loadout = guard("loadout", raw.loadout, () => loadoutOf(raw.loadout, itemOf, known), (t) => t.length === 0) ?? [];
  const q = guard("quests", raw.quests, () => questsOf(raw.quests, questOf), (t) => t.done.size === 0 && t.progress.size === 0) ?? { done: /* @__PURE__ */ new Set(), progress: /* @__PURE__ */ new Map() };
  const stations = guard("hideout", raw.hideout, () => levelsOf(raw.hideout, ["modules", "hideoutModules", "hideout", "stations", "levels"], ["moduleId", "module_id", "stationId", "station_id", "id", "slug"], ["level", "currentLevel", "current_level", "upgradeLevel"], stationOf), (t) => t.size === 0) ?? /* @__PURE__ */ new Map();
  const projectPhasesDone = guard("projects", raw.projects, () => levelsOf(raw.projects, ["projects", "progress"], ["projectId", "project_id", "id", "slug"], ["completedPhases", "phasesCompleted", "phases_completed", "completed_phases", "phasesDone"], projectOf, true), (t) => t.size === 0) ?? /* @__PURE__ */ new Map();
  const projectSubmitted = guard("project submissions", void 0, () => submittedOf(raw.projects, projectOf, itemOf), () => false) ?? /* @__PURE__ */ new Map();
  const rounds = guard("rounds", raw.rounds, () => toRounds(raw.rounds, pub), (t) => t.length === 0) ?? [];
  const profile = guard("profile", raw.profile, () => profileOf(raw.profile), (t) => t === void 0);
  const syncedAt = guard("syncedAt", void 0, () => syncedOf(raw), () => false);
  const stashInfo = guard("stash info", void 0, () => stashInfoOf(raw.stash, itemOf), () => false);
  const loadoutSlots = guard("loadout slots", void 0, () => loadoutSlotsOf(raw.loadout, itemOf), () => false);
  const blueprintsLearned = raw.blueprints === void 0 ? void 0 : guard("blueprints", raw.blueprints, () => blueprintsOf(raw.blueprints, itemOf), (t) => t === void 0);
  const roundsTotal = guard("rounds total", void 0, () => roundsTotalOf(raw.rounds), () => false);
  const user = { stash, loadout, questsDone: q.done, questProgress: q.progress, stations, projectPhasesDone, rounds };
  if (stashInfo) user.stashInfo = stashInfo;
  if (loadoutSlots) user.loadoutSlots = loadoutSlots;
  if (blueprintsLearned) user.blueprintsLearned = blueprintsLearned;
  if (roundsTotal !== void 0) user.roundsTotal = roundsTotal;
  if (overflow.length) user.overflow = overflow;
  if (projectSubmitted.size) user.projectSubmitted = projectSubmitted;
  if (syncedAt !== void 0) user.syncedAt = syncedAt;
  return profile ? { user, profile } : { user };
}

// modules/flaresync/hub.ts
var MIN = 6e4;
var HOUR2 = 60 * MIN;
var REFRESH_MS = 10 * MIN;
var STALE_MS = 2 * MIN;
var ERROR_RETRY_MS = 5 * MIN;
var PUBLIC_MS = 24 * HOUR2;
var MATCH_RETRIES = [15e3, 3e4, ...[1, 2, 3, 5].map((m) => m * MIN)];
var HOURLY_BUDGET = 50;
var FULL_REFRESH = 9;
var MAX_RAIDS = 50;
var HISTORY_PAGE = 200;
var HISTORY_PAGES_PER_REFRESH = 3;
var IMG_MAX = 2 * 1024 * 1024;
var UA2 = "RaidtechEdge-FlareSync/1.0";
var USER_CALLS = [
  ["profile", "/api/v2/user/profile", "profile:read"],
  ["stash", "/api/v2/user/stash?page=1&per_page=500", "stash:read"],
  ["loadout", "/api/v2/user/loadout", "loadout:read"],
  ["quests", "/api/v2/user/quests", "quests:read"],
  ["hideout", "/api/v2/user/hideout", "hideout:read"],
  ["projects", "/api/v2/user/projects", "projects:read"],
  ["rounds", `/api/v2/user/rounds?limit=${MAX_RAIDS}`, "rounds:read"],
  ["blueprints", "/api/v2/user/blueprints", "blueprints:read"]
];
var PUBLIC_CALLS = { items: "/api/items", quests: "/api/quests", hideout: "/api/hideout", projects: "/api/projects" };
var LOCAL_CHECK_MS = 3e4;
var emptyState = (setup) => ({
  setup,
  needed: [],
  owned: [],
  quests: [],
  completedQuests: 0,
  raids: [],
  stations: [],
  popups: []
});
function mergeRounds(history, fresh) {
  const byId = new Map(history.map((r) => [r.id, r]));
  for (const r of fresh) byId.set(r.id, r);
  return [...byId.values()].sort((a, b) => b.at - a.at).map((r, i) => i < MAX_RAIDS || !r.loot.length ? r : { ...r, loot: [] });
}
var defaultTimers = {
  set(fn, ms) {
    const t = setTimeout(fn, ms);
    t.unref?.();
    return t;
  },
  clear: (h) => clearTimeout(h)
};
var openInNotepad = (file) => {
  (0, import_node_child_process.spawn)("notepad.exe", [file], { detached: true, stdio: "ignore" }).unref();
};
var hhmm = (t) => {
  const d = new Date(t);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};
var errText = (err) => err instanceof Error ? err.message : String(err);
var shownError = (err) => err instanceof ApiError && (err.kind === "http" || err.kind === "unreachable" || err.kind === "rate-limited") ? err.message : (0, import_i18n2.tr)("unexpected error, see the hub log", "erreur inattendue, voir le journal du hub");
function keysTemplate() {
  return JSON.stringify({
    appKey: "",
    userKey: "",
    _help: (0, import_i18n2.tr)(
      `appKey: on arctracker.io, Developer apps \u2192 "Register app", then copy the app key (arc_k1_\u2026). userKey: Settings \u2192 Developer access \u2192 "Create an API key" with the scopes ${SCOPES.join(" ")}, then copy it (arc_u1_\u2026). Paste each between the quotes and save: FlareSync reads this file at once.`,
      `appKey : sur arctracker.io, Developer apps \u2192 \xAB Register app \xBB, puis copie la cl\xE9 de l'app (arc_k1_\u2026). userKey : Settings \u2192 Developer access \u2192 \xAB Create an API key \xBB avec les droits ${SCOPES.join(" ")}, puis copie-la (arc_u1_\u2026). Colle chacune entre les guillemets et enregistre : FlareSync relit ce fichier tout de suite.`
    )
  }, null, 2) + "\n";
}
function setupText(kind, scopes = []) {
  switch (kind) {
    case "app-key-rejected":
      return { en: "ArcTracker refused the app key (appKey, arc_k1_\u2026): check it on the Developer Dashboard.", fr: "ArcTracker a refus\xE9 la cl\xE9 de l'app (appKey, arc_k1_\u2026) : v\xE9rifie-la sur le Developer Dashboard." };
    case "user-key-rejected":
      return { en: "ArcTracker refused your personal key (userKey, arc_u1_\u2026): create a new one in Settings \u2192 Developer access.", fr: "ArcTracker a refus\xE9 ta cl\xE9 personnelle (userKey, arc_u1_\u2026) : cr\xE9es-en une dans Settings \u2192 Developer access." };
    case "scope-missing":
      return { en: `Your personal key lacks: ${scopes.join(", ")}. Create a key with every scope.`, fr: `Il manque \xE0 ta cl\xE9 personnelle : ${scopes.join(", ")}. Cr\xE9e une cl\xE9 avec tous les droits.` };
    default:
      return void 0;
  }
}
function readText(file) {
  try {
    return import_node_fs2.default.readFileSync(file, "utf8");
  } catch {
    return void 0;
  }
}
function writeJson(file, value) {
  import_node_fs2.default.mkdirSync(import_node_path2.default.dirname(file), { recursive: true });
  const tmp = `${file}.tmp`;
  import_node_fs2.default.writeFileSync(tmp, JSON.stringify(value));
  import_node_fs2.default.renameSync(tmp, file);
}
var newest = (s) => s.raids.reduce((b, r) => !b || r.at > b.at ? r : b, void 0);
function buildState(pub, raw, now, warn, history, local) {
  const read = toUserData(raw, pub, warn);
  const user = withLocal(read.user, local);
  const profile = read.profile && local?.level ? { ...read.profile, level: local.level } : read.profile;
  const live = { ...pub, projects: pub.projects.filter((p) => (p.startsAt ?? -Infinity) <= now && now < (p.endsAt ?? Infinity)) };
  const { needed, owned } = neededItems(live, user);
  const quests = [];
  for (const q of pub.quests) {
    if (user.questsDone.has(q.id)) continue;
    const progress = user.questProgress.get(q.id);
    if (!questOpen(pub, user, q) && (user.questsOpen || !progress)) continue;
    const total = q.objectives.length;
    const done = Math.min(progress ?? 0, total);
    const row = {
      id: q.id,
      name: q.name,
      trader: q.trader,
      done,
      total,
      xp: q.xp,
      ready: total > 0 && done >= total,
      steps: q.objectives.map((text2, i) => ({ text: text2, done: i < done })),
      rewards: q.rewards.map((r) => ({ ...itemRef(pub, r.itemId), qty: r.qty }))
    };
    if (q.map) row.map = q.map;
    if (q.research) row.research = true;
    quests.push(row);
  }
  quests.sort((a, b) => Number(b.ready) - Number(a.ready) || Number(!!a.research) - Number(!!b.research) || b.done / (b.total || 1) - a.done / (a.total || 1));
  const stations = pub.hideout.map((s) => ({
    id: s.id,
    name: s.name,
    level: user.stations.get(s.id) ?? 0,
    max: Math.max(...s.levels.map((l) => l.level))
  }));
  const all = mergeRounds(history ?? [], user.rounds);
  const raids = all.slice(0, MAX_RAIDS);
  const stash = stashState(pub, user);
  const quick = [...user.stash, ...user.overflow ?? []].reduce((n, e) => n + e.qty * (pub.items.get(e.itemId)?.value ?? 0), 0);
  const counters = {
    ready: quests.filter((q) => q.ready).length,
    quests: quests.filter((q) => !q.research).length,
    tasks: quests.filter((q) => q.research).length,
    toFind: needed.reduce((n, x) => n + Math.max(0, x.need - x.have), 0),
    toFindItems: needed.length,
    stash: stash.used ?? user.stash.length,
    stashValue: stash.value ?? quick
  };
  if (stash.max !== void 0) counters.stashMax = stash.max;
  const state = {
    setup: "ok",
    fetchedAt: now,
    counters,
    needed,
    owned,
    quests,
    completedQuests: user.questsDone.size,
    raids,
    raidSummary: withLocalRaids(raidSummary(all, user.roundsTotal), local?.raids),
    stations,
    popups: [],
    research: researchRows(pub, user),
    projects: projectRows(live, user),
    stash,
    upgrades: upgradeRows(pub, user)
  };
  if (profile) state.profile = profile;
  if (user.syncedAt !== void 0) state.syncedAt = user.syncedAt;
  if (local) state.localAt = local.at;
  return state;
}
function createFlareSyncModule(opts = {}) {
  const doFetch = opts.fetch ?? ((...a) => fetch(...a));
  const now = opts.now ?? Date.now;
  const timers = opts.timers ?? defaultTimers;
  const openFile = opts.openFile ?? openInNotepad;
  let ctx;
  let keys;
  let keysText = null;
  let setup = { setup: "keys-missing" };
  let pub;
  let pubAt = 0;
  let state = emptyState("keys-missing");
  let history = [];
  let cursor = 0;
  let lastOk;
  let triedAt = 0;
  let inflight;
  let timer;
  let matchTimers = [];
  let matchRound;
  let watcher;
  let reloadTimer;
  let stopped = false;
  const localFile = opts.localDb === void 0 ? defaultLocalDb() : opts.localDb ?? void 0;
  let localSeen;
  let lastRaw;
  let localTimer;
  const imgFailed = /* @__PURE__ */ new Map();
  let imgWrites = 0;
  const api = createApi({ fetch: doFetch, keys: () => keys, now });
  const file = (name) => import_node_path2.default.join(ctx.dir, name);
  const push = () => ctx.broadcast("state", state);
  const warned = /* @__PURE__ */ new Set();
  const warn = (m) => {
    if (warned.has(m)) return;
    warned.add(m);
    ctx.log.warn(m);
  };
  const pending = /* @__PURE__ */ new Set();
  function reloadKeys() {
    const text2 = readText(file("keys.json"));
    if (text2 === keysText) return false;
    keysText = text2;
    const before = keys;
    const p = text2 === void 0 ? { setup: "keys-missing" } : parseKeys(text2);
    keys = p.keys;
    setup = { setup: p.setup, ...p.detail ? { detail: p.detail } : {} };
    if (before?.appKey !== keys?.appKey || before?.userKey !== keys?.userKey) lastOk = void 0;
    if (before && keys && before.userKey !== keys.userKey) {
      history = [];
      cursor = 0;
      import_node_fs2.default.rmSync(file("rounds.json"), { force: true });
    }
    if (p.setup !== "ok") ctx.log.info(`keys.json: ${p.setup}${p.detail ? ` (${p.detail.en})` : ""}`);
    applySetup(setup.setup, setup.detail);
    return true;
  }
  function applySetup(kind, detail, scopes) {
    const next = { ...state, setup: kind };
    delete next.setupDetail;
    delete next.missingScopes;
    if (detail) next.setupDetail = detail;
    if (scopes?.length) next.missingScopes = scopes;
    state = next;
  }
  const blockedUntil = (need = FULL_REFRESH) => api.retryAt() ?? api.budgetFreeAt(HOURLY_BUDGET, need);
  async function ensurePublic() {
    if (pub && now() - pubAt < PUBLIC_MS) return;
    try {
      const [items, quests, hideout, projects] = await Promise.all(Object.values(PUBLIC_CALLS).map((p) => api.getPublic(p)));
      const next = toPublicData({ items, quests, hideout, projects });
      if (!next.items.size) throw new ApiError("http", (0, import_i18n2.tr)("ArcTracker: no items in its answer", "ArcTracker : aucun objet dans sa r\xE9ponse"));
      pub = next;
      pubAt = now();
      try {
        writeJson(file("public.json"), toCache(pub, pubAt));
      } catch (err) {
        warn(`public.json not saved: ${errText(err)}`);
      }
    } catch (err) {
      if (!pub) throw err;
      warn(`public data not refreshed, keeping the cached one: ${errText(err)}`);
    }
  }
  async function doRefresh() {
    reloadKeys();
    if (!keys) return;
    const blocked = blockedUntil();
    if (blocked) {
      if (state.retryAt !== blocked) state = { ...state, retryAt: blocked };
      return;
    }
    triedAt = now();
    try {
      await ensurePublic();
    } catch (err) {
      state = { ...state, error: shownError(err) };
      ctx.log.warn("public data:", errText(err));
      return;
    }
    const raw = {};
    const missing = [];
    for (const [name, url, scope] of USER_CALLS) {
      try {
        const r = await api.getUser(url);
        raw[name] = r?.data ?? null;
        if (name === "stash" && r && morePages(r.meta, r.data)) {
          const r2 = await api.getUser(url.replace("page=1", "page=2"));
          raw.stash = joinPages(r.data, r2?.data);
        }
      } catch (err) {
        if (err instanceof ApiError && err.kind === "scope-missing") {
          if (OPTIONAL_SCOPES.includes(scope)) {
            warn(`${name}: the personal key lacks ${scope}`);
            continue;
          }
          missing.push(...err.scopes.length ? err.scopes : [scope]);
          raw[name] = null;
          continue;
        }
        if (err instanceof ApiError && (err.kind === "app-key-rejected" || err.kind === "user-key-rejected")) {
          ctx.log.warn(`ArcTracker refused the keys (${err.kind}): ${err.message}`);
          applySetup(err.kind, setupText(err.kind));
          state = { ...state };
          delete state.error;
          return;
        }
        if (err instanceof ApiError && err.kind === "rate-limited") {
          ctx.log.warn(`rate limited until ${hhmm(err.retryAt ?? now())}`);
          state = { ...state, error: (0, import_i18n2.tr)(`ArcTracker asks to wait until ${hhmm(err.retryAt ?? now())}`, `ArcTracker demande d'attendre ${hhmm(err.retryAt ?? now())}`) };
          if (err.retryAt) state.retryAt = err.retryAt;
          return;
        }
        ctx.log.warn(`${name}: ${errText(err)}`);
        state = { ...state, error: shownError(err) };
        return;
      }
    }
    if (missing.length) {
      const scopes = [...new Set(missing)];
      applySetup("scope-missing", setupText("scope-missing", scopes), scopes);
      delete state.error;
      return;
    }
    history = mergeRounds(history, toRounds(raw.rounds, pub));
    await backfill(roundsTotalOf(raw.rounds));
    try {
      writeJson(file("rounds.json"), { rounds: history, cursor });
    } catch (err) {
      warn(`rounds.json not saved: ${errText(err)}`);
    }
    lastRaw = raw;
    localSeen = localFile ? localStamp(localFile) : void 0;
    publish(buildState(pub, raw, now(), warn, history, readLocal(localFile, warn)));
  }
  function publish(next) {
    next.popups = popupsBetween(lastOk, next);
    lastOk = next;
    state = next;
    try {
      writeJson(file("state.json"), { ...next, popups: [] });
    } catch (err) {
      warn(`state.json not saved: ${errText(err)}`);
    }
  }
  function checkLocal() {
    localTimer = void 0;
    if (stopped || !localFile) return;
    try {
      const stamp = localStamp(localFile);
      if (stamp !== localSeen && lastRaw && pub && !inflight && state.setup === "ok") {
        localSeen = stamp;
        const next = buildState(pub, lastRaw, now(), warn, history, readLocal(localFile, warn));
        if (state.fetchedAt !== void 0) next.fetchedAt = state.fetchedAt;
        publish(next);
        push();
      }
    } catch (err) {
      warn(`ARC Tracker's local data: ${errText(err)}`);
    }
    localTimer = timers.set(checkLocal, LOCAL_CHECK_MS);
  }
  async function backfill(total) {
    if (total === void 0 || !pub) return;
    for (let i = 0; i < HISTORY_PAGES_PER_REFRESH && history.length < total; i++) {
      if (api.retryAt() || api.budgetFreeAt(HOURLY_BUDGET, FULL_REFRESH + 1)) return;
      if (cursor >= total) cursor = 0;
      if (cursor === 0) cursor = Math.max(0, MAX_RAIDS - 10);
      try {
        const r = await api.getUser(`/api/v2/user/rounds?limit=${HISTORY_PAGE}&offset=${cursor}`);
        const page = toRounds(r?.data ?? null, pub);
        if (!page.length) {
          cursor = total;
          continue;
        }
        history = mergeRounds(history, page);
      } catch (err) {
        warn(`older raids: ${errText(err)}`);
        return;
      }
      cursor += HISTORY_PAGE - 10;
    }
  }
  function refresh() {
    if (inflight) return inflight;
    const before = state;
    inflight = (async () => {
      try {
        await doRefresh();
      } catch (err) {
        ctx.log.error("refresh failed:", err);
        state = { ...state, error: shownError(err) };
      } finally {
        inflight = void 0;
        if (!stopped) {
          schedule();
          if (state !== before) push();
        }
      }
    })();
    return inflight;
  }
  function schedule() {
    if (timer !== void 0) timers.clear(timer);
    const interval = state.error && !state.retryAt ? ERROR_RETRY_MS : REFRESH_MS;
    const t = now();
    let due = (triedAt || t) + interval;
    const blocked = blockedUntil();
    if (blocked) due = Math.max(due, blocked + 1e3);
    timer = timers.set(() => void refresh(), Math.max(1e3, due - t));
  }
  function cancelMatch() {
    for (const t of matchTimers) timers.clear(t);
    matchTimers = [];
  }
  async function checkRound() {
    if (stopped || !keys || inflight || blockedUntil(1)) return;
    let ids;
    let synced;
    try {
      const r = await api.getUser("/api/v2/user/rounds?limit=1");
      const rounds = toRounds(r?.data ?? null, pub ?? { items: /* @__PURE__ */ new Map(), quests: [], hideout: [], projects: [] });
      ids = rounds.map((x) => x.id);
      synced = syncedOf({ rounds: r?.data ?? null });
    } catch (err) {
      ctx.log.warn(`after the match: ${errText(err)}`);
      if (err instanceof ApiError && err.kind !== "unreachable" && err.kind !== "http") cancelMatch();
      return;
    }
    if (ids.length && !ids.includes(matchRound ?? "\0")) {
      cancelMatch();
      ctx.log.info(`after the match: new raid ${ids[0]}, full refresh`);
      await refresh();
      return;
    }
    if (synced !== void 0 && state.setup === "ok" && !inflight && synced > (state.syncedAt ?? -Infinity)) {
      state = { ...state, syncedAt: synced, popups: [] };
      push();
    }
  }
  async function serveImage(id, res) {
    const url = imageUrl(pub?.items.get(id)?.image);
    if (!url) return false;
    const ext = /\.(png|webp|jpe?g)$/i.exec(new URL(url).pathname)?.[1]?.toLowerCase();
    if (!ext) return false;
    const type = ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg";
    const local = file(import_node_path2.default.join("img", `${id}.${ext}`));
    let body;
    try {
      body = import_node_fs2.default.readFileSync(local);
    } catch {
      const failed = imgFailed.get(id);
      if (failed && now() - failed < HOUR2) return false;
      try {
        const r = await doFetch(url, { headers: { "User-Agent": UA2 }, redirect: "error", signal: AbortSignal.timeout(15e3) });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        body = Buffer.from(await r.arrayBuffer());
        if (!body.length || body.length > IMG_MAX) throw new Error(`size ${body.length}`);
        import_node_fs2.default.mkdirSync(import_node_path2.default.dirname(local), { recursive: true });
        const tmp = `${local}.${process.pid}.${++imgWrites}.tmp`;
        try {
          import_node_fs2.default.writeFileSync(tmp, body);
          import_node_fs2.default.renameSync(tmp, local);
        } catch (err) {
          import_node_fs2.default.rmSync(tmp, { force: true });
          throw err;
        }
      } catch (err) {
        imgFailed.set(id, now());
        ctx.log.warn(`picture of ${id}: ${errText(err)}`);
        return false;
      }
    }
    res.writeHead(200, { "Content-Type": type, "Cache-Control": "max-age=604800", "Content-Security-Policy": "default-src 'none'", "X-Content-Type-Options": "nosniff" });
    res.end(body);
    return true;
  }
  return {
    info: { id: FLARE_ID, name: "FlareSync", version: "1.8.1" },
    start(context) {
      ctx = context;
      stopped = false;
      import_node_fs2.default.mkdirSync(ctx.dir, { recursive: true });
      const cached = fromCache(safeJson(readText(file("public.json"))));
      if (cached) {
        pub = cached.pub;
        pubAt = cached.fetchedAt;
      }
      const rounds = safeJson(readText(file("rounds.json")));
      if (rounds && typeof rounds === "object" && Array.isArray(rounds.rounds)) {
        history = rounds.rounds.filter((r) => r && typeof r.id === "string" && typeof r.at === "number" && Array.isArray(r.loot));
        const c = rounds.cursor;
        cursor = typeof c === "number" && c >= 0 ? c : 0;
      }
      const saved = safeJson(readText(file("state.json")));
      if (isSavedState(saved)) state = { ...emptyState("ok"), ...saved, popups: [] };
      delete state.retryAt;
      delete state.error;
      reloadKeys();
      if (opts.watch !== false) {
        try {
          watcher = import_node_fs2.default.watch(ctx.dir, (_e, name) => {
            if (name !== "keys.json") return;
            if (reloadTimer !== void 0) timers.clear(reloadTimer);
            reloadTimer = timers.set(() => {
              if (reloadKeys()) {
                ctx.log.info("keys.json changed");
                push();
                void refresh();
              }
            }, 300);
          });
        } catch (err) {
          warn(`keys.json not watched: ${errText(err)}`);
        }
      }
      if (keys && (!state.fetchedAt || now() - state.fetchedAt > STALE_MS)) void refresh();
      else schedule();
      if (localFile) localTimer = timers.set(checkLocal, LOCAL_CHECK_MS);
    },
    stop() {
      stopped = true;
      watcher?.close();
      if (timer !== void 0) timers.clear(timer);
      if (localTimer !== void 0) timers.clear(localTimer);
      if (reloadTimer !== void 0) timers.clear(reloadTimer);
      cancelMatch();
    },
    async idle() {
      while (inflight || pending.size) await Promise.all([inflight, ...pending]);
    },
    async handle(action) {
      switch (action) {
        case "state": {
          if (reloadKeys()) push();
          if (keys && !inflight && !blockedUntil() && (!state.fetchedAt || now() - state.fetchedAt > STALE_MS) && now() - triedAt > STALE_MS)
            void refresh();
          return state;
        }
        case "refresh": {
          reloadKeys();
          if (!keys) return state;
          const blocked = blockedUntil();
          if (blocked) {
            if (state.retryAt !== blocked) {
              state = { ...state, retryAt: blocked };
              push();
            }
            const at = hhmm(blocked);
            throw new import_module.ModuleError((0, import_i18n2.tr)(`Next refresh possible at ${at}`, `Prochaine actualisation possible \xE0 ${at}`));
          }
          await refresh();
          return state;
        }
        case "match-ended": {
          cancelMatch();
          matchRound = newest(state)?.id;
          ctx.log.info(keys ? "match ended: checking ArcTracker for the new raid" : "match ended (no keys: nothing to check)");
          const last = MATCH_RETRIES[MATCH_RETRIES.length - 1];
          for (const ms of MATCH_RETRIES)
            matchTimers.push(timers.set(() => {
              const p = checkRound().then(() => {
                if (ms === last && matchTimers.length) {
                  matchTimers = [];
                  ctx.log.info("after the match: no new raid on ArcTracker yet, back to the 10-minute refresh");
                }
              }).finally(() => pending.delete(p));
              pending.add(p);
            }, ms));
          return null;
        }
        case "open-keys": {
          const f = file("keys.json");
          if (!import_node_fs2.default.existsSync(f)) {
            import_node_fs2.default.writeFileSync(f, keysTemplate(), "utf8");
            ctx.log.info(`created ${f}`);
          }
          openFile(f);
          return null;
        }
        default:
          throw new import_module.ModuleError((0, import_i18n2.tr)(`unknown action "${action}"`, `action inconnue \xAB ${action} \xBB`));
      }
    },
    async http(subPath, req, res) {
      if (req.method !== "GET") return false;
      const art = /^\/(art\/trader\/[a-z]{1,30}\.png)$/.exec(subPath);
      if (art) {
        let body;
        try {
          body = import_node_fs2.default.readFileSync((0, import_runtime.resourcePath)(art[1]));
        } catch {
          return false;
        }
        res.writeHead(200, { "Content-Type": "image/png", "Cache-Control": "max-age=86400", "X-Content-Type-Options": "nosniff" });
        res.end(body);
        return true;
      }
      const m = /^\/img\/([A-Za-z0-9_-]{1,100})$/.exec(subPath);
      if (!m) return false;
      return serveImage(m[1], res);
    }
  };
}
function safeJson(text2) {
  if (text2 === void 0) return void 0;
  try {
    return JSON.parse(text2);
  } catch {
    return void 0;
  }
}
function isSavedState(v) {
  if (!v || typeof v !== "object") return false;
  const s = v;
  return ["needed", "owned", "quests", "raids", "stations"].every((k) => Array.isArray(s[k])) && typeof s.fetchedAt === "number";
}
function morePages(meta, data) {
  const obj2 = (v) => v && typeof v === "object" && !Array.isArray(v) ? v : void 0;
  const m = obj2(meta) ?? {};
  const p = obj2(m.pagination) ?? obj2(obj2(data)?.pagination) ?? m;
  const pages = Number(p.totalPages ?? p.total_pages ?? p.pages ?? p.lastPage ?? p.last_page);
  if (Number.isFinite(pages)) return pages > 1;
  if (p.hasMore === true || p.has_more === true || p.hasNextPage === true) return true;
  const list = data && typeof data === "object" ? Array.isArray(data) ? data : data.items : void 0;
  return Array.isArray(list) && list.length >= 500;
}
function joinPages(a, b) {
  const listOf = (v) => Array.isArray(v) ? v : v && typeof v === "object" && Array.isArray(v.items) ? v.items : [];
  const items = [...listOf(a), ...listOf(b)];
  return Array.isArray(a) ? items : { ...a, items };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  SCOPES,
  mergeRounds
});
