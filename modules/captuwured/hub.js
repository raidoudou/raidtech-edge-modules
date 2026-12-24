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

// modules/captuwured/hub.ts
var hub_exports = {};
__export(hub_exports, {
  MAX_PICTURES: () => MAX_PICTURES,
  createCaptuwured: () => createCaptuwured,
  default: () => hub_default
});
module.exports = __toCommonJS(hub_exports);
var import_node_crypto = require("node:crypto");
var import_i18n2 = __toESM(require_i18n(), 1);
var import_module2 = __toESM(require_module(), 1);

// modules/captuwured/link.ts
var import_node_net = __toESM(require("node:net"), 1);
var import_node_string_decoder = require("node:string_decoder");
var import_i18n = __toESM(require_i18n(), 1);
var import_module = __toESM(require_module(), 1);

// modules/captuwured/types.ts
var CAPTUWURED_ID = "captuwured";
var PROTOCOL = 1;

// modules/captuwured/link.ts
var PIPE = "\\\\.\\pipe\\captuwured";
var RETRY_MS = 5e3;
var ANSWER_MS = 15e3;
var MAX_LINE = 16 * 1024 * 1024;
var EVENTS = /* @__PURE__ */ new Set(["status", "saved", "failed", "not_enlarged", "library"]);
var closed = () => new import_module.ModuleError((0, import_i18n.tr)("Captuwured is not running", "Captuwured n'est pas lanc\xE9"));
var tooNew = () => new import_module.ModuleError((0, import_i18n.tr)("Update this Edge to use this version of Captuwured", "Mets cet Edge \xE0 jour pour utiliser cette version de Captuwured"));
function createLink({ pipe, onState, onEvent, log }) {
  let state = "closed";
  let sock;
  let retry;
  let stopped = true;
  let lastId = 0;
  let factors = [];
  const waiting = /* @__PURE__ */ new Map();
  function setState(next) {
    if (state === next) return;
    state = next;
    onState(next);
  }
  function forget(err) {
    for (const w of waiting.values()) {
      clearTimeout(w.timer);
      w.reject(err);
    }
    waiting.clear();
  }
  function onLine(line) {
    let msg;
    try {
      msg = JSON.parse(line);
    } catch {
      return;
    }
    if (!msg || typeof msg !== "object") return;
    if (msg.event === "hello") {
      const known = msg.protocol === PROTOCOL;
      if (known) log.info(`connected to Captuwured ${String(msg.version)}`);
      else log.warn(`Captuwured ${String(msg.version)} speaks version ${String(msg.protocol)} of the link, this Edge ${PROTOCOL}`);
      factors = known && Array.isArray(msg.hotsample) ? msg.hotsample.filter((f) => Number.isSafeInteger(f)) : [];
      setState(known ? "open" : "unsupported");
      return;
    }
    if (state !== "open") return;
    if (typeof msg.event === "string") {
      if (EVENTS.has(msg.event)) onEvent(msg);
      return;
    }
    const w = waiting.get(msg.id);
    if (!w) return;
    waiting.delete(msg.id);
    clearTimeout(w.timer);
    const answer = msg;
    if (answer.ok) w.resolve(answer);
    else w.reject(new import_module.ModuleError(answer.error || (0, import_i18n.tr)("Captuwured refused", "Captuwured a refus\xE9")));
  }
  function connect() {
    if (stopped || sock) return;
    const s = import_node_net.default.connect(pipe);
    sock = s;
    const utf8 = new import_node_string_decoder.StringDecoder("utf8");
    let rest = "";
    s.on("data", (chunk) => {
      if (sock !== s) return;
      const lines = (rest + utf8.write(chunk)).split("\n");
      rest = lines.pop();
      for (const line of lines) if (sock === s) onLine(line);
      if (rest.length > MAX_LINE) s.destroy();
    });
    s.on("error", () => {
    });
    s.on("close", () => {
      if (sock !== s) return;
      sock = void 0;
      if (state !== "closed") log.info("the link with Captuwured is closed");
      forget(closed());
      setState("closed");
      retry = setTimeout(connect, RETRY_MS);
    });
  }
  return {
    get state() {
      return state;
    },
    /** The factors of the enlarged screenshots, as told when the link opened. */
    get factors() {
      return factors;
    },
    start() {
      if (!stopped) return;
      stopped = false;
      connect();
    },
    stop() {
      stopped = true;
      clearTimeout(retry);
      const s = sock;
      sock = void 0;
      s?.destroy();
      forget(closed());
      state = "closed";
    },
    /** Rejects with the reason: refused by Captuwured, no link, no answer in 15 s. */
    request(order) {
      if (state === "unsupported") return Promise.reject(tooNew());
      if (state !== "open" || !sock) return Promise.reject(closed());
      const id = ++lastId;
      const s = sock;
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          waiting.delete(id);
          reject(new import_module.ModuleError((0, import_i18n.tr)("No answer from Captuwured", "Pas de r\xE9ponse de Captuwured")));
        }, ANSWER_MS);
        waiting.set(id, { resolve, reject, timer });
        s.write(JSON.stringify({ id, ...order }) + "\n");
      });
    }
  };
}

// modules/captuwured/hub.ts
var RECENT = 12;
var RECENT_DELAY_MS = 150;
var MAX_PICTURES = 48;
var PICTURE = /^\/([0-9a-f]{32})\/(thumb|large)\/(\d{1,15})\/(\d{1,20})$/;
var invalid = () => new import_module2.ModuleError((0, import_i18n2.tr)("Invalid request", "Requ\xEAte invalide"));
var secret = () => (0, import_node_crypto.randomBytes)(16).toString("hex");
function createCaptuwured({ pipe = process.env.CAPTUWURED_REMOTE_PIPE || PIPE } = {}) {
  let ctx;
  let link;
  let token = secret();
  let state = { link: "closed", status: null, factors: [], recent: [] };
  let recentTimer;
  const pictures = /* @__PURE__ */ new Map();
  const snapshot = () => ({ ...state, pictures: `/m/${CAPTUWURED_ID}/${token}` });
  function set(change) {
    state = { ...state, ...change };
    ctx.broadcast("changed", snapshot());
  }
  function readRecent(delay = RECENT_DELAY_MS) {
    clearTimeout(recentTimer);
    recentTimer = setTimeout(() => {
      link.request({ do: "recent", count: RECENT }).then(
        (answer) => set({ recent: Array.isArray(answer.recent) ? answer.recent : [] }),
        (err) => ctx.log.warn("latest captures not read:", String(err))
      );
    }, delay);
  }
  function onState(next) {
    clearTimeout(recentTimer);
    pictures.clear();
    token = secret();
    set({ link: next, status: null, factors: next === "open" ? link.factors : [], recent: [] });
    if (next === "open") readRecent(0);
  }
  function onEvent(e) {
    if (e.event === "status") {
      const { running, error, game, recording, seconds } = e;
      set({ status: { running, error, game, recording, seconds } });
    } else if (e.event === "saved") {
      const { media, kind, game, taken_at, duration_ms, favourite } = e;
      ctx.broadcast("saved", { media, kind, game, taken_at, duration_ms, favourite });
      readRecent();
    } else if (e.event === "failed") ctx.broadcast("failed", { message: e.message });
    else if (e.event === "not_enlarged") ctx.broadcast("not-enlarged", null);
    else readRecent();
  }
  function picture(size, media, taken) {
    const key = `${size}/${media}/${taken}`;
    const known = pictures.get(key);
    if (known) {
      pictures.delete(key);
      pictures.set(key, known);
      return known;
    }
    const asked = link.request({ do: "thumb", media, large: size === "large" }).then((answer) => {
      if (typeof answer.jpeg !== "string") throw new Error("no picture in the answer");
      return Buffer.from(answer.jpeg, "base64");
    });
    pictures.set(key, asked);
    asked.catch(() => {
      if (pictures.get(key) === asked) pictures.delete(key);
    });
    if (pictures.size > MAX_PICTURES) pictures.delete(pictures.keys().next().value);
    return asked;
  }
  return {
    info: { id: CAPTUWURED_ID, name: "Captuwured", version: "1.1.0" },
    start(context) {
      ctx = context;
      link = createLink({ pipe, onState, onEvent, log: ctx.log });
      link.start();
    },
    stop() {
      clearTimeout(recentTimer);
      link?.stop();
      pictures.clear();
    },
    async handle(action, payload) {
      const p = payload ?? {};
      switch (action) {
        case "state":
          return snapshot();
        case "clip":
        case "screenshot":
          await link.request({ do: action });
          return null;
        case "hotsample":
          if (!state.factors.includes(p.factor)) throw invalid();
          await link.request({ do: "hotsample", factor: p.factor });
          return null;
        case "recording":
          if (typeof p.on !== "boolean") throw invalid();
          await link.request({ do: "recording", on: p.on });
          return null;
        case "open":
          if (!Number.isSafeInteger(p.media)) throw invalid();
          await link.request({ do: "open", media: p.media });
          return null;
        default:
          throw new import_module2.ModuleError((0, import_i18n2.tr)(`unknown action "${action}"`, `action inconnue \xAB ${action} \xBB`));
      }
    },
    async http(subPath, _req, res) {
      const m = PICTURE.exec(subPath);
      if (!m || m[1] !== token) return false;
      let jpeg;
      try {
        jpeg = await picture(m[2], Number(m[3]), m[4]);
      } catch {
        return false;
      }
      res.writeHead(200, { "content-type": "image/jpeg", "content-length": jpeg.length, "cache-control": "private, max-age=3600" });
      res.end(jpeg);
      return true;
    }
  };
}
var hub_default = createCaptuwured;
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  MAX_PICTURES,
  createCaptuwured
});
