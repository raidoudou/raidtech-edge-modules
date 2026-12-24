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

// hub-lib:x:\dev\raidtech edge\.claude\worktrees\edgecord\apps\hub\src\module.ts
var require_module = __commonJS({
  "hub-lib:x:\\dev\\raidtech edge\\.claude\\worktrees\\edgecord\\apps\\hub\\src\\module.ts"(exports2, module2) {
    module2.exports = globalThis.RaidtechEdgeHub.module;
  }
});

// hub-lib:x:\dev\raidtech edge\.claude\worktrees\edgecord\apps\hub\src\i18n.ts
var require_i18n = __commonJS({
  "hub-lib:x:\\dev\\raidtech edge\\.claude\\worktrees\\edgecord\\apps\\hub\\src\\i18n.ts"(exports2, module2) {
    module2.exports = globalThis.RaidtechEdgeHub.i18n;
  }
});

// hub-lib:x:\dev\raidtech edge\.claude\worktrees\edgecord\apps\hub\src\runtime.ts
var require_runtime = __commonJS({
  "hub-lib:x:\\dev\\raidtech edge\\.claude\\worktrees\\edgecord\\apps\\hub\\src\\runtime.ts"(exports2, module2) {
    module2.exports = { ...globalThis.RaidtechEdgeHub.runtime, resourcePath: (name) => require("node:path").join(__dirname, name) };
  }
});

// modules/discord/hub.ts
var hub_exports = {};
__export(hub_exports, {
  default: () => createDiscordModule
});
module.exports = __toCommonJS(hub_exports);

// apps/hub/src/modules/discord/index.ts
var import_node_child_process2 = require("node:child_process");
var import_node_crypto4 = require("node:crypto");
var import_node_fs = __toESM(require("node:fs"), 1);
var import_promises2 = __toESM(require("node:fs/promises"), 1);
var import_node_path2 = __toESM(require("node:path"), 1);

// packages/protocol/src/index.ts
var DISCORD_ID = "discord";

// apps/hub/src/modules/discord/index.ts
var import_module = __toESM(require_module(), 1);
var import_i18n3 = __toESM(require_i18n(), 1);

// apps/hub/src/modules/discord/ipc.ts
var import_node_crypto = require("node:crypto");
var import_node_events = require("node:events");
var import_node_net = __toESM(require("node:net"), 1);
var import_node_path = __toESM(require("node:path"), 1);
var OP = { HANDSHAKE: 0, FRAME: 1, CLOSE: 2, PING: 3, PONG: 4 };
function encodeFrame(op, data) {
  const json = Buffer.from(JSON.stringify(data), "utf8");
  const header = Buffer.alloc(8);
  header.writeInt32LE(op, 0);
  header.writeInt32LE(json.length, 4);
  return Buffer.concat([header, json]);
}
var FrameDecoder = class {
  buf = Buffer.alloc(0);
  push(chunk) {
    this.buf = this.buf.length ? Buffer.concat([this.buf, chunk]) : chunk;
    const frames = [];
    while (this.buf.length >= 8) {
      const op = this.buf.readInt32LE(0);
      const len = this.buf.readInt32LE(4);
      if (len < 0 || len > 16 * 1024 * 1024) throw new Error(`invalid frame length ${len}`);
      if (this.buf.length < 8 + len) break;
      const body = this.buf.subarray(8, 8 + len).toString("utf8");
      this.buf = this.buf.subarray(8 + len);
      frames.push({ op, data: body ? JSON.parse(body) : null });
    }
    return frames;
  }
};
function pipePath(index) {
  if (process.platform === "win32") return `\\\\?\\pipe\\discord-ipc-${index}`;
  const base = process.env.XDG_RUNTIME_DIR ?? process.env.TMPDIR ?? process.env.TMP ?? process.env.TEMP ?? "/tmp";
  return import_node_path.default.join(base, `discord-ipc-${index}`);
}
var RpcError = class extends Error {
  code;
  constructor(code, message) {
    super(message);
    this.code = code;
  }
};
function openSocket(file) {
  return new Promise((resolve, reject) => {
    const socket = import_node_net.default.connect(file);
    socket.once("connect", () => {
      socket.off("error", reject);
      resolve(socket);
    });
    socket.once("error", reject);
  });
}
var DiscordIpc = class _DiscordIpc extends import_node_events.EventEmitter {
  decoder = new FrameDecoder();
  pending = /* @__PURE__ */ new Map();
  closed = false;
  socket;
  /** Number of the pipe we are on: tells which Discord (stable, PTB, Canary) answered. */
  pipe;
  constructor(socket, pipe) {
    super();
    this.socket = socket;
    this.pipe = pipe;
  }
  /** Finds a running Discord client (pipes 0..9), performs the handshake and waits for READY. */
  static async connect(clientId, timeoutMs = 5e3) {
    let socket;
    let pipe = 0;
    for (let i = 0; i < 10 && !socket; i++) {
      try {
        socket = await openSocket(pipePath(i));
        pipe = i;
      } catch {
      }
    }
    if (!socket) throw new RpcError(-1, "Discord is not running");
    const ipc = new _DiscordIpc(socket, pipe);
    return ipc.handshake(clientId, timeoutMs);
  }
  handshake(clientId, timeoutMs) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => fail(new RpcError(-1, "Discord handshake timed out")), timeoutMs);
      const fail = (err) => {
        clearTimeout(timer);
        this.off("dispatch", onDispatch);
        this.close();
        reject(err);
      };
      const onDispatch = (evt) => {
        if (evt !== "READY") return;
        clearTimeout(timer);
        this.off("close", onClose);
        resolve(this);
      };
      const onClose = (reason, code) => fail(new RpcError(code, reason));
      this.on("dispatch", onDispatch);
      this.once("close", onClose);
      this.socket.on("data", (chunk) => this.onData(chunk));
      this.socket.on("error", () => this.shutdown("pipe error", -1));
      this.socket.on("close", () => this.shutdown("Discord closed the connection", -1));
      this.socket.write(encodeFrame(OP.HANDSHAKE, { v: 1, client_id: clientId }));
    });
  }
  /** Sends a command and resolves with its `data` (rejects with RpcError on evt "ERROR"). */
  request(cmd, args, opts = {}) {
    if (this.closed) return Promise.reject(new RpcError(-1, "not connected"));
    const nonce = (0, import_node_crypto.randomUUID)();
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(nonce);
        reject(new RpcError(-1, `${cmd} timed out`));
      }, opts.timeoutMs ?? 1e4);
      this.pending.set(nonce, { resolve, reject, timer });
      const msg = { cmd, args: args ?? {}, nonce };
      if (opts.evt) msg.evt = opts.evt;
      this.socket.write(encodeFrame(OP.FRAME, msg));
    });
  }
  subscribe(evt, args) {
    return this.request("SUBSCRIBE", args, { evt });
  }
  unsubscribe(evt, args) {
    return this.request("UNSUBSCRIBE", args, { evt });
  }
  close() {
    if (this.closed) return;
    try {
      this.socket.write(encodeFrame(OP.CLOSE, {}));
    } catch {
    }
    this.socket.end();
    this.shutdown("closed", 0);
  }
  get isClosed() {
    return this.closed;
  }
  onData(chunk) {
    let frames;
    try {
      frames = this.decoder.push(chunk);
    } catch (err) {
      this.socket.destroy();
      this.shutdown(err.message, -1);
      return;
    }
    for (const frame of frames) {
      if (frame.op === OP.PING) {
        this.socket.write(encodeFrame(OP.PONG, frame.data));
      } else if (frame.op === OP.CLOSE) {
        const d = frame.data ?? {};
        this.socket.end();
        this.shutdown(d.message ?? "closed by Discord", d.code ?? -1);
      } else if (frame.op === OP.FRAME) {
        this.onMessage(frame.data);
      }
    }
  }
  onMessage(msg) {
    if (msg.cmd === "DISPATCH") {
      this.emit("dispatch", msg.evt ?? "", msg.data);
      return;
    }
    const p = msg.nonce ? this.pending.get(msg.nonce) : void 0;
    if (!p) return;
    this.pending.delete(msg.nonce);
    clearTimeout(p.timer);
    if (msg.evt === "ERROR") {
      const d = msg.data ?? {};
      p.reject(new RpcError(d.code ?? -1, d.message ?? `${msg.cmd} failed`));
    } else {
      p.resolve(msg.data);
    }
  }
  shutdown(reason, code) {
    if (this.closed) return;
    this.closed = true;
    for (const p of this.pending.values()) {
      clearTimeout(p.timer);
      p.reject(new RpcError(code, reason));
    }
    this.pending.clear();
    this.emit("close", reason, code);
  }
};

// apps/hub/src/modules/discord/keys.ts
var import_node_child_process = require("node:child_process");
var import_node_readline = __toESM(require("node:readline"), 1);
var import_i18n = __toESM(require_i18n(), 1);
var import_runtime = __toESM(require_runtime(), 1);
var DiscordKeyboard = class {
  child;
  seq = 0;
  pending = /* @__PURE__ */ new Map();
  /** Pipe EdgeCord is connected to: its owner is the Discord to act on, when several are installed or running. */
  pipe = 0;
  /** Pastes `text` + Enter into Discord, then gives the focus back to the app the user was in. */
  send(text, timeoutMs = 1e4) {
    return this.run({ text }, timeoutMs);
  }
  /** Notes the app the user is in now (not iCUE, which a touch on the Edge focuses): the next `send` gives it back. */
  remember(timeoutMs = 5e3) {
    return this.run({ remember: true }, timeoutMs);
  }
  /** Brings the Discord window to the front. */
  focus(timeoutMs = 5e3) {
    return this.run({ focus: true }, timeoutMs);
  }
  /** Opens a discord:// link in the Discord we are connected to (Windows may give those links to another one). */
  open(url, timeoutMs = 5e3) {
    return this.run({ open: url }, timeoutMs);
  }
  /** Declines Discord's incoming call (Esc in its window), then gives the focus back. */
  decline(timeoutMs = 6e3) {
    return this.run({ decline: true }, timeoutMs);
  }
  run(cmd, timeoutMs) {
    if (process.platform !== "win32") return Promise.reject(new Error((0, import_i18n.tr)("only available on Windows", "disponible uniquement sous Windows")));
    const child = this.ensure();
    const id = ++this.seq;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error((0, import_i18n.tr)("Discord did not answer in time", "Discord n'a pas r\xE9pondu \xE0 temps")));
      }, timeoutMs);
      this.pending.set(id, { resolve, reject, timer });
      child.stdin.write(JSON.stringify({ id, pipe: this.pipe, ...cmd }) + "\n");
    });
  }
  close() {
    const c = this.child;
    this.child = void 0;
    c?.stdin?.end();
    setTimeout(() => c?.kill(), 1e3).unref();
  }
  ensure() {
    if (this.child) return this.child;
    const script = (0, import_runtime.resourcePath)("keys.ps1");
    const child = (0, import_node_child_process.spawn)(
      "powershell.exe",
      ["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-STA", "-WindowStyle", "Hidden", "-File", script],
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
    child.on("error", (err) => {
      if (this.child === child) this.child = void 0;
      failAll(err);
    });
    child.stdin.on("error", () => {
    });
    child.on("exit", () => {
      if (this.child === child) this.child = void 0;
      failAll(new Error((0, import_i18n.tr)("keyboard helper stopped", "assistant clavier arr\xEAt\xE9")));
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
      if (msg.ok) p.resolve();
      else p.reject(new Error(friendly(msg.error)));
    });
    return child;
  }
};
function friendly(error = "") {
  if (/draft/i.test(error)) return (0, import_i18n.tr)("Your unfinished message in Discord could not be put back: it is in the clipboard, paste it (Ctrl+V)", "Ton message en cours dans Discord n'a pas pu \xEAtre remis : il est dans le presse-papiers, colle-le (Ctrl+V)");
  if (/not found/i.test(error)) return (0, import_i18n.tr)("Discord window not found: open Discord on the PC", "Fen\xEAtre Discord introuvable : ouvre Discord sur le PC");
  if (/front|focus/i.test(error)) return (0, import_i18n.tr)("Cannot bring Discord to the front (game running as administrator?)", "Impossible de passer Discord au premier plan (jeu en administrateur ?)");
  return error || (0, import_i18n.tr)("cannot send", "envoi impossible");
}

// apps/hub/src/modules/discord/files.ts
var import_node_crypto2 = require("node:crypto");
var import_promises = __toESM(require("node:fs/promises"), 1);
async function writeWhole(file, text) {
  const tmp = `${file}.${(0, import_node_crypto2.randomUUID)().slice(0, 8)}.tmp`;
  try {
    await import_promises.default.writeFile(tmp, text, "utf8");
    await import_promises.default.rename(tmp, file);
  } catch (err) {
    await import_promises.default.rm(tmp, { force: true }).catch(() => {
    });
    throw err;
  }
}
function createSaver(file, text, onError) {
  let last = Promise.resolve();
  let waiting = false;
  return () => {
    if (waiting) return last;
    waiting = true;
    last = last.then(async () => {
      waiting = false;
      try {
        await writeWhole(file, text());
      } catch (err) {
        onError(err);
      }
    });
    return last;
  };
}

// apps/hub/src/modules/discord/voicewatch.ts
var BACK_MS = 2 * 6e4;
var VoiceWatch = class {
  people = /* @__PURE__ */ new Map();
  leftAt = /* @__PURE__ */ new Map();
  counts = /* @__PURE__ */ new Map();
  emptiedAt = /* @__PURE__ */ new Map();
  /** Servers read at least once: the first time tells who was already there, not who just came. */
  known = /* @__PURE__ */ new Set();
  /** Forgets everything (Discord closed, or nobody watched for a while): the next round is a first one. */
  reset() {
    this.people.clear();
    this.leftAt.clear();
    this.counts.clear();
    this.emptiedAt.clear();
    this.known.clear();
  }
  where(id) {
    return this.people.get(id)?.spot;
  }
  person(id) {
    return this.people.get(id)?.person;
  }
  inChannel(channelId) {
    return [...this.people.values()].filter((p) => p.spot.channelId === channelId).map((p) => p.person);
  }
  everyone() {
    return [...this.people.values()];
  }
  /** What one server's voice channels hold now. Returns the alerts; `changed`: the friends who came, moved or left. */
  update(guildId, rooms, w) {
    const now = w.now ?? Date.now();
    const first = !this.known.has(guildId);
    this.known.add(guildId);
    const alerts = [];
    const changed = [];
    const here = /* @__PURE__ */ new Set();
    const unknown = new Set(rooms.filter((r) => !r.people).map((r) => r.spot.channelId));
    for (const [id, at] of this.leftAt) if (now - at > BACK_MS) this.leftAt.delete(id);
    for (const { spot, people } of rooms) {
      if (!people) continue;
      let told = false;
      for (const person of people) {
        here.add(person.id);
        const before = this.people.get(person.id);
        this.people.set(person.id, { person, spot });
        if (!w.friends.has(person.id) || person.id === w.selfId) continue;
        if (before?.spot.channelId !== spot.channelId) changed.push(person.id);
        if (before || first || this.leftAt.has(person.id) || spot.channelId === w.myChannel) continue;
        alerts.push({ kind: "friend", person, spot });
        told = true;
      }
      const was = this.counts.get(spot.channelId);
      this.counts.set(spot.channelId, people.length);
      if (was && !people.length) this.emptiedAt.set(spot.channelId, now);
      const opener = people.find((p) => p.id !== w.selfId);
      const emptied = this.emptiedAt.get(spot.channelId);
      if (told || first || was !== 0 || !opener || !w.channels.has(spot.channelId) || spot.channelId === w.myChannel) continue;
      if (emptied !== void 0 && now - emptied < BACK_MS) continue;
      alerts.push({ kind: "channel", person: opener, spot });
    }
    for (const [id, p] of this.people) {
      if (p.spot.guildId !== guildId || here.has(id) || unknown.has(p.spot.channelId)) continue;
      this.people.delete(id);
      this.leftAt.set(id, now);
      if (w.friends.has(id)) changed.push(id);
    }
    return { alerts, changed };
  }
  /** Servers we left: nobody is seen there any more. Returns the friends who were. */
  keepOnly(guildIds, friends) {
    const gone = [];
    for (const id of this.known) if (!guildIds.has(id)) this.known.delete(id);
    for (const [id, p] of this.people) {
      if (guildIds.has(p.spot.guildId)) continue;
      this.people.delete(id);
      if (friends.has(id)) gone.push(id);
    }
    return gone;
  }
};
var fold = (s) => s.normalize("NFD").replace(new RegExp("\\p{M}", "gu"), "").toLowerCase().trim();
function matchRank(names, query) {
  const q = fold(query);
  if (!q) return 0;
  let best = 0;
  for (const n of names.map(fold)) best = Math.max(best, n.startsWith(q) ? 3 : n.includes(` ${q}`) ? 2 : n.includes(q) ? 1 : 0);
  return best;
}

// apps/hub/src/modules/discord/state.ts
var import_node_crypto3 = require("node:crypto");
var import_i18n2 = __toESM(require_i18n(), 1);
var CORE_SCOPES = ["rpc", "rpc.voice.read", "rpc.voice.write", "messages.read"];
var SCOPES = [
  ...CORE_SCOPES,
  "rpc.notifications.read",
  "rpc.video.read",
  "rpc.video.write",
  "rpc.screenshare.read",
  "rpc.screenshare.write"
];
var hasScopes = (granted, wanted = SCOPES) => wanted.every((s) => granted.includes(s));
var SNOWFLAKE_RE = /^\d{15,25}$/;
var HASH_RE = /^(a_)?[0-9a-f]{32}$/;
var IMAGE_ROUTE_RE = /^\/(avatars|icons)\/(\d{15,25})\/((?:a_)?[0-9a-f]{32})\.png$/;
var isSnowflake = (v) => typeof v === "string" && SNOWFLAKE_RE.test(v);
function clamp(value, min, max) {
  if (typeof value !== "number" || !Number.isFinite(value)) return void 0;
  return Math.min(max, Math.max(min, Math.round(value)));
}
function defaultDiscordConfig() {
  return {
    _help: "Create an application on https://discord.com/developers/applications, copy its Application ID and Client Secret below, and add http://localhost in OAuth2 > Redirects. Full guide: docs/DISCORD.md in the Raidtech Edge project.",
    clientId: "",
    clientSecret: "",
    redirectUri: "http://localhost"
  };
}
function parseDiscordConfig(raw) {
  const v = raw && typeof raw === "object" ? raw : {};
  const clientId = typeof v.clientId === "string" ? v.clientId.trim() : "";
  const clientSecret = typeof v.clientSecret === "string" ? v.clientSecret.trim() : "";
  const redirectUri = typeof v.redirectUri === "string" && v.redirectUri.trim() ? v.redirectUri.trim() : "http://localhost";
  if (!clientId && !clientSecret) return { warnings: [] };
  const warnings = [];
  if (!SNOWFLAKE_RE.test(clientId)) warnings.push((0, import_i18n2.tr)("The Client ID must be the long number shown as \u201CApplication ID\u201D on the Discord developer page", "Le Client ID doit \xEAtre le long nombre affich\xE9 comme \xAB Application ID \xBB sur la page d\xE9veloppeur de Discord"));
  if (!clientSecret) warnings.push((0, import_i18n2.tr)("The Client Secret is missing", "Le Client Secret manque"));
  if (warnings.length) return { warnings };
  return { config: { clientId, clientSecret, redirectUri }, warnings };
}
function configProblem(oauthError, message) {
  const where = (0, import_i18n2.tr)(" Fix it in \u201CDiscord settings\u2026\u201D (right-click the hub's icon).", " Corrige-le dans \xAB Configurer Discord\u2026 \xBB (clic droit sur l'ic\xF4ne du hub).");
  if (/redirect/i.test(message)) return (0, import_i18n2.tr)("Add http://localhost in OAuth2 \u203A Redirects of your Discord application, then try again.", "Ajoute http://localhost dans OAuth2 \u203A Redirects de ton application Discord, puis r\xE9essaie.");
  if (oauthError === "invalid_client") return (0, import_i18n2.tr)("Discord refuses the Client Secret: it is wrong, or was reset.", "Discord refuse le Client Secret : il est faux, ou a \xE9t\xE9 r\xE9initialis\xE9.") + where;
  if (/client.?id/i.test(message)) return (0, import_i18n2.tr)("Discord does not know this Client ID.", "Discord ne conna\xEEt pas ce Client ID.") + where;
  return void 0;
}
function parseTokens(raw, clientId) {
  const v = raw && typeof raw === "object" ? raw : {};
  if (v.clientId !== clientId) return void 0;
  if (typeof v.accessToken !== "string" || typeof v.refreshToken !== "string" || typeof v.expiresAt !== "number") return void 0;
  const scopes = Array.isArray(v.scopes) ? v.scopes.filter((s) => typeof s === "string") : [];
  if (!hasScopes(scopes, CORE_SCOPES)) return void 0;
  return { clientId, accessToken: v.accessToken, refreshToken: v.refreshToken, expiresAt: v.expiresAt, scopes };
}
function tokensFromResponse(clientId, body, now = Date.now()) {
  const v = body ?? {};
  if (typeof v.access_token !== "string" || typeof v.refresh_token !== "string") {
    throw new Error(`unexpected token response: ${JSON.stringify(v.error_description ?? v.error ?? v).slice(0, 200)}`);
  }
  const expiresIn = typeof v.expires_in === "number" ? v.expires_in : 604800;
  const scopes = typeof v.scope === "string" ? v.scope.split(/\s+/).filter(Boolean) : [...SCOPES];
  return { clientId, accessToken: v.access_token, refreshToken: v.refresh_token, expiresAt: now + expiresIn * 1e3, scopes };
}
function avatarPath(userId, hash) {
  if (typeof hash !== "string" || !HASH_RE.test(hash) || !SNOWFLAKE_RE.test(userId)) return void 0;
  return `/m/${DISCORD_ID}/avatars/${userId}/${hash}.png`;
}
function guildIconPath(guildId, iconUrl) {
  if (typeof iconUrl !== "string") return void 0;
  const m = /\/icons\/(\d{15,25})\/((?:a_)?[0-9a-f]{32})\./.exec(iconUrl);
  return m && m[1] === guildId ? `/m/${DISCORD_ID}/icons/${m[1]}/${m[2]}.png` : void 0;
}
function displayName(user, nick) {
  return nick || user.global_name || user.username || "?";
}
function amplitudeToPerceptual(amplitude) {
  if (!Number.isFinite(amplitude) || amplitude <= 0) return 0;
  return Math.min(200, Math.max(0, Math.floor(100 * Math.cbrt(amplitude / 100) + 1e-6)));
}
function perceptualToAmplitude(perceptual) {
  if (!Number.isFinite(perceptual) || perceptual <= 0) return 0;
  const p = Math.min(200, perceptual) / 100;
  return Math.round(100 * p * p * p * 1e6) / 1e6;
}
function toVoiceUser(vs, speaking, selfId) {
  const user = vs.user;
  if (!user || typeof user.id !== "string") return void 0;
  const s = vs.voice_state ?? {};
  return {
    id: user.id,
    name: displayName(user, vs.nick),
    avatar: avatarPath(user.id, user.avatar),
    speaking,
    mute: !!(s.mute || s.self_mute || s.suppress),
    deaf: !!(s.deaf || s.self_deaf),
    volume: typeof vs.volume === "number" ? amplitudeToPerceptual(vs.volume) : 100,
    localMute: !!vs.mute,
    self: user.id === selfId,
    streaming: !!s.self_stream,
    video: !!s.self_video
  };
}
var NORMAL_TYPES = /* @__PURE__ */ new Set([0, 19, 20, 23]);
function minutes(ms) {
  const m = Math.max(1, Math.round(ms / 6e4));
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")}`;
}
function systemText(m, author, selfId) {
  const type = m.type ?? 0;
  if (NORMAL_TYPES.has(type)) return void 0;
  const content = (m.content ?? "").trim();
  switch (type) {
    case 1:
      return {
        kind: "join",
        text: (() => {
          const who = m.mentions?.[0] ? displayName(m.mentions[0]) : void 0;
          return (0, import_i18n2.tr)(`${author} added ${who ?? "someone"} to the group.`, `${author} a ajout\xE9 ${who ?? "quelqu'un"} au groupe.`);
        })()
      };
    case 2: {
      const removed = m.mentions?.[0];
      return removed && removed.id !== m.author?.id ? { kind: "other", text: (0, import_i18n2.tr)(`${author} removed ${displayName(removed)} from the group.`, `${author} a retir\xE9 ${displayName(removed)} du groupe.`) } : { kind: "other", text: (0, import_i18n2.tr)(`${author} left the group.`, `${author} a quitt\xE9 le groupe.`) };
    }
    case 3: {
      const start = Date.parse(m.timestamp ?? "");
      const end = Date.parse(m.call?.ended_timestamp ?? "");
      const missed = !!selfId && Array.isArray(m.call?.participants) && !m.call.participants.includes(selfId);
      if (missed) return { kind: "call", text: (0, import_i18n2.tr)(`Missed call from ${author}.`, `Appel manqu\xE9 de ${author}.`) };
      if (Number.isFinite(start) && Number.isFinite(end)) return { kind: "call", text: (0, import_i18n2.tr)(`${author} started a call that lasted ${minutes(end - start)}.`, `${author} a d\xE9marr\xE9 un appel qui a dur\xE9 ${minutes(end - start)}.`) };
      return { kind: "call", text: (0, import_i18n2.tr)(`${author} started a call.`, `${author} a d\xE9marr\xE9 un appel.`) };
    }
    case 4:
      return { kind: "other", text: (0, import_i18n2.tr)(`${author} renamed the channel${content ? `: ${content}` : "."}`, `${author} a renomm\xE9 le salon${content ? ` : ${content}` : "."}`) };
    case 5:
      return { kind: "other", text: (0, import_i18n2.tr)(`${author} changed the group icon.`, `${author} a chang\xE9 l'ic\xF4ne du groupe.`) };
    case 6:
      return { kind: "pin", text: (0, import_i18n2.tr)(`${author} pinned a message to this channel.`, `${author} a \xE9pingl\xE9 un message dans ce salon.`) };
    case 7:
      return { kind: "join", text: (0, import_i18n2.tr)(`${author} just showed up. \u{1F44B}`, `${author} vient d'arriver. \u{1F44B}`) };
    case 8:
    case 9:
    case 10:
    case 11:
      return { kind: "boost", text: (0, import_i18n2.tr)(`${author} boosted the server!`, `${author} a boost\xE9 le serveur !`) };
    case 12:
      return { kind: "other", text: (0, import_i18n2.tr)(`${author} added ${content || "a channel"} to this channel.`, `${author} a ajout\xE9 ${content || "un salon"} \xE0 ce salon.`) };
    case 18:
      return { kind: "other", text: (0, import_i18n2.tr)(`${author} started a thread${content ? `: ${content}` : "."}`, `${author} a cr\xE9\xE9 un fil${content ? ` : ${content}` : "."}`) };
    default:
      return content ? void 0 : { kind: "other", text: (0, import_i18n2.tr)(`${author}: system message.`, `${author} : message syst\xE8me.`) };
  }
}
var MEDIA_HOST_RE = /^(cdn\.discordapp\.com|media\.discordapp\.net|images-ext-\d+\.discordapp\.net)$/;
var MEDIA_ROUTE_RE = /^\/media\/([0-9a-f]{24})$/;
var EMOJI_ROUTE_RE = /^\/emojis\/(\d{15,25})\.png$/;
var MediaRegistry = class {
  urls = /* @__PURE__ */ new Map();
  max;
  constructor(max = 2e3) {
    this.max = max;
  }
  register(url) {
    if (typeof url !== "string") return void 0;
    let parsed;
    try {
      parsed = new URL(url);
    } catch {
      return void 0;
    }
    if (parsed.protocol !== "https:" || !MEDIA_HOST_RE.test(parsed.hostname)) return void 0;
    const key = (0, import_node_crypto3.createHash)("sha1").update(url).digest("hex").slice(0, 24);
    if (!this.urls.has(key)) {
      if (this.urls.size >= this.max) this.urls.delete(this.urls.keys().next().value);
      this.urls.set(key, url);
    }
    return `/m/${DISCORD_ID}/media/${key}`;
  }
  get(key) {
    return this.urls.get(key);
  }
};
function emojiPath(id) {
  return isSnowflake(id) ? `/m/${DISCORD_ID}/emojis/${id}.png` : void 0;
}
var TOKEN_RE = /<@!?(\d+)>|<@&\d+>|<#\d+>|<(a?):(\w+):(\d+)>|<t:(\d+)(?::\w)?>|<?(https?:\/\/(?:(?!\|\|)[^\s<>])*[^\s<>.,;:!?)\]'"|*~])>?/g;
function parseParts(content, mentions = [], channelName = () => void 0) {
  const names = new Map(mentions.map((u) => [u.id, displayName(u)]));
  const parts = [];
  const text = (v) => {
    if (!v) return;
    const last = parts[parts.length - 1];
    if (last?.t === "text") last.v += v;
    else parts.push({ t: "text", v });
  };
  let at = 0;
  for (const m of content.matchAll(TOKEN_RE)) {
    text(content.slice(at, m.index));
    at = m.index + m[0].length;
    const [whole, userId, , emojiName, emojiId, unix, url] = m;
    if (userId) parts.push({ t: "mention", v: `@${names.get(userId) ?? (0, import_i18n2.tr)("user", "utilisateur")}` });
    else if (whole.startsWith("<@&")) parts.push({ t: "mention", v: (0, import_i18n2.tr)("@role", "@r\xF4le") });
    else if (whole.startsWith("<#")) parts.push({ t: "mention", v: `#${channelName(whole.slice(2, -1)) ?? (0, import_i18n2.tr)("channel", "salon")}` });
    else if (emojiId && emojiName) parts.push({ t: "emoji", name: emojiName, src: emojiPath(emojiId) });
    else if (unix)
      text(new Date(Number(unix) * 1e3).toLocaleString((0, import_i18n2.getLang)() === "fr" ? "fr-FR" : "en-GB", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }));
    else if (url) parts.push({ t: "link", v: url });
    else text(whole);
  }
  text(content.slice(at));
  return parts;
}
function maskSpoilers(text) {
  return text.replace(/\|\|([\s\S]+?)\|\|/g, "\u2592\u2592\u2592\u2592");
}
function partsToText(parts) {
  return parts.map((p) => p.t === "emoji" ? `:${p.name}:` : p.v).join("");
}
function cssColor(c) {
  if (typeof c === "number" && c > 0) return `#${c.toString(16).padStart(6, "0")}`;
  if (typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c)) return c;
  return void 0;
}
var MAX_PREVIEW = 960;
function previewUrl(url, width, height) {
  if (!url) return void 0;
  if (!width || !height || width <= MAX_PREVIEW) return url;
  const sep = url.includes("?") ? "&" : "?";
  return `${url}${sep}width=${MAX_PREVIEW}&height=${Math.round(height * MAX_PREVIEW / width)}`;
}
function attachmentKind(a) {
  const type = a.content_type ?? "";
  if (type.startsWith("image/") || /\.(png|jpe?g|gif|webp|avif)$/i.test(a.filename ?? "")) return "image";
  if (type.startsWith("video/") || /\.(mp4|webm|mov)$/i.test(a.filename ?? "")) return "video";
  return "file";
}
function clip(text, max) {
  if (!text) return void 0;
  return text.length > max ? `${text.slice(0, max - 1)}\u2026` : text;
}
function toMessage(m, media = new MediaRegistry(), findReply = () => void 0, selfId, channelName) {
  const author = m.author;
  if (typeof m.id !== "string" || !author || typeof author.id !== "string") return void 0;
  const ts = Date.parse(m.timestamp ?? "");
  const links = /* @__PURE__ */ new Set();
  const parts = parseParts(m.content ?? "", m.mentions, channelName);
  for (const p of parts) if (p.t === "link") links.add(p.v);
  const attachments = (m.attachments ?? []).map((a) => {
    const kind = attachmentKind(a);
    if (a.url) links.add(a.url);
    return {
      name: a.filename ?? (0, import_i18n2.tr)("file", "fichier"),
      size: a.size ?? 0,
      kind,
      url: a.url,
      width: a.width ?? void 0,
      height: a.height ?? void 0,
      src: kind === "image" ? media.register(previewUrl(a.proxy_url ?? a.url, a.width, a.height)) : void 0
    };
  });
  const embeds = (m.embeds ?? []).map((e) => {
    if (e.url) links.add(e.url);
    const img = e.image ?? (e.type === "image" || e.type === "gifv" ? e.thumbnail : void 0);
    if (e.type === "image" || e.type === "gifv") {
      return { url: e.url, image: media.register(previewUrl(img?.proxy_url ?? img?.url, img?.width, img?.height)) };
    }
    return {
      title: clip(e.title, 200),
      description: clip(e.description, 400),
      url: e.url,
      site: e.provider?.name ?? e.author?.name,
      color: cssColor(e.color),
      image: media.register(previewUrl(img?.proxy_url ?? img?.url, img?.width, img?.height)),
      thumbnail: img ? void 0 : media.register(e.thumbnail?.proxy_url ?? e.thumbnail?.url)
    };
  });
  const reactions = (m.reactions ?? []).filter((r) => r.emoji?.name).map((r) => ({ emoji: r.emoji.name, src: emojiPath(r.emoji.id), count: r.count ?? 1, me: !!r.me }));
  const plain = partsToText(parts);
  const only = parts.length === 1 && parts[0].t === "link" ? parts[0].v : void 0;
  if (only && (m.embeds ?? []).some((e) => (e.type === "gifv" || e.type === "image") && e.url === only)) parts.length = 0;
  const refId = m.message_reference?.message_id;
  const ref = refId && NORMAL_TYPES.has(m.type ?? 0) ? findReply(refId) : void 0;
  const system = systemText(m, displayName(author, m.nick), selfId);
  return {
    links,
    message: {
      id: m.id,
      authorId: author.id,
      author: displayName(author, m.nick),
      avatar: avatarPath(author.id, author.avatar),
      color: cssColor(m.author_color),
      content: plain,
      parts,
      attachments,
      embeds,
      reactions,
      reply: ref ? { author: ref.author, text: clip(maskSpoilers(ref.content) || (ref.attachments.length ? (0, import_i18n2.tr)("\u{1F4CE} attachment", "\u{1F4CE} pi\xE8ce jointe") : ""), 120) ?? "" } : void 0,
      timestamp: Number.isFinite(ts) ? ts : Date.now(),
      edited: !!m.edited_timestamp,
      bot: !!author.bot,
      system
    }
  };
}
var MAX_DM_MEMBERS = 30;
function mergeMembers(old, add, selfId) {
  const list = [...old ?? []];
  let changed = !old;
  for (const m of add) {
    if (!isSnowflake(m.id) || m.id === selfId || !m.name) continue;
    const avatar = isAvatarPath(m.avatar) ? m.avatar : void 0;
    const i = list.findIndex((x) => x.id === m.id);
    if (i < 0) {
      list.push({ id: m.id, name: m.name.slice(0, 80), avatar });
      changed = true;
    } else if (list[i].name !== m.name || avatar && list[i].avatar !== avatar) {
      list[i] = { id: m.id, name: m.name.slice(0, 80), avatar: avatar ?? list[i].avatar };
      changed = true;
    }
  }
  return changed ? list.slice(0, MAX_DM_MEMBERS) : old;
}
var memberOf = (u) => ({ id: u.id, name: displayName(u), avatar: avatarPath(u.id, u.avatar) });
function rosterFromMessages(messages = []) {
  const time = (m) => Date.parse(m.timestamp ?? "") || 0;
  const last = /* @__PURE__ */ new Map();
  for (const m of [...messages].sort((a, b) => time(a) - time(b))) {
    const author = m.author?.id ? m.author : void 0;
    const target = m.mentions?.[0]?.id ? m.mentions[0] : void 0;
    if (m.type === 2) {
      const out = target ?? author;
      if (out) last.set(out.id, { member: memberOf(out), in: false });
      if (author && target && author.id !== target.id) last.set(author.id, { member: memberOf(author), in: true });
      continue;
    }
    if (author) last.set(author.id, { member: memberOf(author), in: true });
    if (m.type === 1 && target) last.set(target.id, { member: memberOf(target), in: true });
  }
  const all = [...last.values()];
  return { seen: all.filter((x) => x.in).map((x) => x.member), gone: all.filter((x) => !x.in).map((x) => x.member.id) };
}
var MAX_FRIENDS = 100;
var MAX_RECENTS = 8;
var MAX_RECENT_GUILDS = 8;
function pushRecentGuild(recent, guildId) {
  if (!isSnowflake(guildId) || recent[0] === guildId) return recent;
  return [guildId, ...recent.filter((g) => g !== guildId)].slice(0, MAX_RECENT_GUILDS);
}
var MAX_DMS = 40;
var MAX_PINNED_GUILDS = 100;
var isAvatarPath = (v) => typeof v === "string" && v.startsWith(`/m/${DISCORD_ID}/avatars/`);
function parseDm(v) {
  const p = v ?? {};
  if (!isSnowflake(p.id) || typeof p.name !== "string" || !p.name) return void 0;
  return {
    id: p.id,
    name: p.name.slice(0, 80),
    icon: isAvatarPath(p.icon) ? p.icon : void 0,
    lastAt: typeof p.lastAt === "number" && Number.isFinite(p.lastAt) ? p.lastAt : 0,
    preview: typeof p.preview === "string" ? p.preview.slice(0, 200) : void 0,
    unread: clamp(p.unread, 0, 99) ?? 0,
    group: p.group === true || void 0,
    members: Array.isArray(p.members) && p.members.length ? mergeMembers([], p.members) : void 0
  };
}
function groupName(members, selfId) {
  const seen = /* @__PURE__ */ new Set();
  const names = [];
  for (const m of members) {
    if (m.id === selfId || seen.has(m.id) || !m.name) continue;
    seen.add(m.id);
    names.push(m.name);
  }
  if (!names.length) return void 0;
  return names.length > 3 ? `${names.slice(0, 3).join(", ")} +${names.length - 3}` : names.join(", ");
}
function upsertDm(dms, update) {
  const old = dms.find((d) => d.id === update.id);
  const name = update.name?.trim().slice(0, 80) || old?.name;
  if (!name) return dms;
  const unread = update.unread === "+1" ? Math.min(99, (old?.unread ?? 0) + 1) : update.unread ?? old?.unread ?? 0;
  const group = update.group ?? old?.group;
  const next = {
    id: update.id,
    name,
    // A group has no single face: never one member's avatar.
    icon: group ? void 0 : isAvatarPath(update.icon) ? update.icon : old?.icon,
    lastAt: Math.max(update.lastAt ?? 0, old?.lastAt ?? 0),
    preview: update.preview !== void 0 ? clip(update.preview, 200) : old?.preview,
    unread,
    group: group || void 0,
    // The full, up-to-date list (see mergeMembers / rosterFromMessages), or the old one.
    members: update.members ?? old?.members
  };
  return [next, ...dms.filter((d) => d.id !== update.id)].sort((a, b) => b.lastAt - a.lastAt).slice(0, MAX_DMS);
}
function dmPeer(messages, selfId) {
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i];
    if (m.authorId !== selfId) return { name: m.author, icon: m.avatar };
  }
  return void 0;
}
function messagePreview(m) {
  return clip(maskSpoilers(m.content).replace(/\s+/g, " ").trim() || (m.attachments.length ? (0, import_i18n2.tr)("\u{1F4CE} attachment", "\u{1F4CE} pi\xE8ce jointe") : m.embeds.length ? (0, import_i18n2.tr)("\u{1F517} link", "\u{1F517} lien") : ""), 200) ?? "";
}
function parsePlace(v, allowDirect = false) {
  const p = v ?? {};
  if (!isSnowflake(p.id) || typeof p.name !== "string") return void 0;
  if (!isSnowflake(p.guildId) && !(allowDirect && p.guildId === "")) return void 0;
  return {
    id: p.id,
    name: p.name,
    guildId: p.guildId,
    guild: typeof p.guild === "string" ? p.guild : void 0,
    guildIcon: typeof p.guildIcon === "string" && p.guildIcon.startsWith(`/m/${DISCORD_ID}/icons/`) ? p.guildIcon : void 0
  };
}
function parseFriends(raw) {
  const seen = /* @__PURE__ */ new Set();
  const out = [];
  for (const x of Array.isArray(raw) ? raw : []) {
    const p = x ?? {};
    if (!isSnowflake(p.id) || typeof p.name !== "string" || !p.name || seen.has(p.id)) continue;
    seen.add(p.id);
    out.push({ id: p.id, name: p.name.slice(0, 80), avatar: isAvatarPath(p.avatar) ? p.avatar : void 0 });
  }
  return out.slice(0, MAX_FRIENDS);
}
function parsePlaces(raw) {
  const v = raw ?? {};
  const list = (x) => {
    const seen = /* @__PURE__ */ new Set();
    return (Array.isArray(x) ? x : []).map((p) => parsePlace(p)).filter((p) => !!p && !seen.has(p.id) && !!seen.add(p.id));
  };
  const pinned = Array.isArray(v.pinnedGuilds) ? [...new Set(v.pinnedGuilds.filter(isSnowflake))].slice(0, MAX_PINNED_GUILDS) : [];
  const dmSeen = /* @__PURE__ */ new Set();
  const dms = (Array.isArray(v.dms) ? v.dms : []).map(parseDm).filter((d) => !!d && !dmSeen.has(d.id) && !!dmSeen.add(d.id)).sort((a, b) => b.lastAt - a.lastAt).slice(0, MAX_DMS);
  const recents = list(v.recents).slice(0, MAX_RECENTS);
  const recentGuilds = [
    ...new Set((Array.isArray(v.recentGuilds) ? v.recentGuilds : recents.map((p) => p.guildId)).filter(isSnowflake))
  ].slice(0, MAX_RECENT_GUILDS);
  return {
    favorites: list(v.favorites),
    recents,
    chat: parsePlace(v.chat, true) ?? null,
    pinnedGuilds: pinned,
    recentGuilds,
    dms,
    friends: parseFriends(v.friends),
    quietChannels: Array.isArray(v.quietChannels) ? [...new Set(v.quietChannels.filter(isSnowflake))] : []
  };
}
function moveById(list, id, offset) {
  const from = list.findIndex((x) => x.id === id);
  if (from < 0 || !Number.isInteger(offset)) return list;
  const to = Math.max(0, Math.min(list.length - 1, from + offset));
  if (to === from) return list;
  const next = list.filter((_, i) => i !== from);
  next.splice(to, 0, list[from]);
  return next;
}
function pushRecent(recents, place) {
  return [place, ...recents.filter((p) => p.id !== place.id)].slice(0, MAX_RECENTS);
}
function toSound(raw, guildNames = /* @__PURE__ */ new Map()) {
  const v = raw ?? {};
  const id = String(v.sound_id ?? v.soundId ?? "");
  const guildId = String(v.guild_id ?? v.guildId ?? "");
  const name = typeof v.name === "string" ? v.name : "";
  if (!/^\d{1,25}$/.test(id) || !/^(\d{1,25}|DEFAULT)$/.test(guildId) || !name) return void 0;
  if (v.available === false) return void 0;
  const emojiId = v.emoji_id ?? v.emojiId;
  const emojiName = v.emoji_name ?? v.emojiName;
  return {
    id,
    name,
    guildId,
    guild: isSnowflake(guildId) ? guildNames.get(guildId) : (0, import_i18n2.tr)("Default", "Par d\xE9faut"),
    emoji: typeof emojiName === "string" && !emojiId ? emojiName : void 0,
    emojiSrc: emojiPath(emojiId)
  };
}
var MESSAGE_TYPE_CALL = 3;
function toNotification(raw, media, now = Date.now()) {
  const v = raw ?? {};
  const channelId = v.channel_id;
  if (!isSnowflake(channelId)) return void 0;
  const msg = v.message ?? {};
  const direct = !isSnowflake(msg.guild_id);
  const kind = msg.type === MESSAGE_TYPE_CALL ? "call" : direct ? "dm" : "mention";
  const author = msg.author;
  const icon = author?.id && avatarPath(author.id, author.avatar) || media.register(v.icon_url);
  const ts = Date.parse(typeof msg.timestamp === "string" ? msg.timestamp : "");
  return {
    id: typeof msg.id === "string" ? msg.id : `${channelId}-${now}`,
    kind,
    channelId,
    title: clip(typeof v.title === "string" ? v.title : author ? displayName(author) : "Discord", 80) ?? "Discord",
    body: clip(typeof v.body === "string" ? maskSpoilers(v.body) : "", 200) ?? "",
    icon,
    timestamp: Number.isFinite(ts) ? ts : now,
    direct
  };
}
function cleanOutgoing(text) {
  if (typeof text !== "string") return void 0;
  const t = text.replace(/[\r\n\t]+/g, " ").replace(/[\u0000-\u001f\u007f]/g, "").trim();
  return t ? t.slice(0, 2e3) : void 0;
}

// apps/hub/src/modules/discord/profiles.ts
var MAX_PROFILES = 8;
var MAX_PROFILE_PEOPLE = 200;
function cleanProfileName(name) {
  return typeof name === "string" && name.replace(/\s+/g, " ").trim().slice(0, 24) || void 0;
}
function peopleOf(users) {
  return users.filter((u) => !u.self).map((u) => ({ id: u.id, name: u.name, avatar: u.avatar, volume: u.volume, localMute: u.localMute }));
}
function mergePeople(old, now) {
  const here = new Set(now.map((p) => p.id));
  return [...now, ...old.filter((p) => !here.has(p.id))].slice(0, MAX_PROFILE_PEOPLE);
}
function parseProfiles(raw) {
  const seen = /* @__PURE__ */ new Set();
  const out = [];
  for (const v of Array.isArray(raw) ? raw : []) {
    const p = v ?? {};
    const name = cleanProfileName(p.name);
    if (typeof p.id !== "string" || !p.id || seen.has(p.id) || !name) continue;
    seen.add(p.id);
    const people = (Array.isArray(p.people) ? p.people : []).flatMap((x) => {
      const q = x ?? {};
      const volume = clamp(q.volume, 0, 200);
      if (!isSnowflake(q.id) || volume === void 0) return [];
      return [{ id: q.id, name: typeof q.name === "string" ? q.name.slice(0, 80) : "?", avatar: isAvatarPath(q.avatar) ? q.avatar : void 0, volume, localMute: q.localMute === true }];
    });
    out.push({ id: p.id, name, people: mergePeople([], people) });
  }
  return out.slice(0, MAX_PROFILES);
}

// apps/hub/src/modules/discord/index.ts
var RETRY_MS = 5e3;
var REJECTED_RETRY_MS = 6e4;
var REFRESH_MARGIN_MS = 24 * 36e5;
var AUTHORIZE_TIMEOUT_MS = 5 * 6e4;
var INVALID_TOKEN = 4009;
var MAX_MESSAGES = 100;
var PREVIEW_USERS = 6;
var TOKEN_URL = "https://discord.com/api/oauth2/token";
var CDN = "https://cdn.discordapp.com";
var VOICE_EVENTS = ["VOICE_STATE_CREATE", "VOICE_STATE_UPDATE", "VOICE_STATE_DELETE", "SPEAKING_START", "SPEAKING_STOP"];
var MESSAGE_EVENTS = ["MESSAGE_CREATE", "MESSAGE_UPDATE", "MESSAGE_DELETE"];
var GUILD_TEXT = 0;
var GUILD_VOICE = 2;
var GUILD_ANNOUNCEMENT = 5;
var GUILD_STAGE = 13;
var DM = 1;
var GROUP_DM = 3;
function membersOf(ch, old, selfId) {
  const { seen, gone } = rosterFromMessages(ch.messages);
  for (const u of ch.recipients ?? []) if (u?.id) seen.push({ id: u.id, name: displayName(u), avatar: avatarPath(u.id, u.avatar) });
  const inCall = /* @__PURE__ */ new Set();
  for (const vs of ch.voice_states ?? []) {
    if (!vs.user?.id) continue;
    inCall.add(vs.user.id);
    seen.push({ id: vs.user.id, name: displayName(vs.user, vs.nick), avatar: avatarPath(vs.user.id, vs.user.avatar) });
  }
  return mergeMembers(old, seen, selfId).filter((m) => inCall.has(m.id) || !gone.includes(m.id));
}
var DM_CALLS_MAX = 15;
var WATCH_ROUND_MS = 15e3;
var WATCH_STEP_MIN_MS = 60;
var WATCH_STEP_MAX_MS = 5e3;
var WATCH_STALE_MS = 6e4;
var SCAN_FRESH_MS = 1e4;
var MAX_PEOPLE = 60;
var MAX_NOTIFICATIONS = 50;
var RING_MS = 45e3;
var RING_CHECK_MS = 1500;
var OAuthError = class extends Error {
  error;
  constructor(error, message) {
    super(message);
    this.error = error;
  }
};
var devices = (list) => list?.filter((d) => typeof d.id === "string" && typeof d.name === "string").map((d) => ({ id: d.id, name: d.name }));
function createDiscordModule() {
  let ctx;
  let configPath = "";
  let tokensPath = "";
  let placesPath = "";
  let imageDir = "";
  let configRaw = "";
  let config;
  let tokens;
  let ipc;
  let connecting = false;
  let setupFailures = 0;
  let stopped = false;
  let retryTimer;
  let reloadTimer;
  let broadcastTimer;
  let watcher;
  let state = {
    status: "unconfigured",
    mute: false,
    deaf: false,
    inputVolume: 100,
    outputVolume: 100,
    mode: "voice",
    video: false,
    screenshare: false,
    inputDevices: [],
    outputDevices: [],
    noiseSuppression: false,
    echoCancellation: false,
    autoGain: false,
    unread: 0,
    ringing: null,
    missingScopes: false
  };
  let notifications = [];
  const unreadIds = /* @__PURE__ */ new Set();
  let ringTimer;
  const keyboard = new DiscordKeyboard();
  let ringCheck;
  const guildNames = /* @__PURE__ */ new Map();
  const channelNames = /* @__PURE__ */ new Map();
  const namedGuilds = /* @__PURE__ */ new Set();
  let profiles = [];
  let writeProfiles = async () => {
  };
  const volumeDone = /* @__PURE__ */ new Set();
  let channel = null;
  let subscribedChannel;
  let channelSeq = 0;
  const voiceStates = /* @__PURE__ */ new Map();
  const speaking = /* @__PURE__ */ new Set();
  let writePlaces = async () => {
  };
  let places = { favorites: [], recents: [], chat: null, pinnedGuilds: [], recentGuilds: [], dms: [], friends: [], quietChannels: [] };
  const watch = new VoiceWatch();
  let watchTimer;
  let watchQueue = [];
  let watchStep = WATCH_STEP_MIN_MS;
  let watchedAt = 0;
  let scannedAt = 0;
  let scanning;
  let chat = null;
  let chatSubscribed;
  let chatSeq = 0;
  let messages = [];
  const messageLinks = /* @__PURE__ */ new Map();
  const unnamed = /* @__PURE__ */ new Map();
  const media = new MediaRegistry();
  function snapshot() {
    return {
      ...state,
      channel: channel && {
        id: channel.id,
        name: channel.name,
        guildId: channel.guildId,
        guild: channel.guild,
        guildIcon: channel.guildIcon,
        since: channel.since,
        users: [...voiceStates.values()].map((vs) => toVoiceUser(vs, speaking.has(vs.user?.id ?? ""), state.user?.id)).filter((u) => u !== void 0)
      },
      chat,
      favorites: places.favorites.map((p) => p.id),
      quietChannels: places.quietChannels,
      pinnedGuilds: places.pinnedGuilds,
      recentGuilds: places.recentGuilds
    };
  }
  function scheduleBroadcast() {
    if (broadcastTimer) return;
    broadcastTimer = setTimeout(() => {
      broadcastTimer = void 0;
      ctx.broadcast("state", snapshot());
    }, 40);
  }
  function set(partial) {
    state = { ...state, ...partial };
    scheduleBroadcast();
  }
  function applyVoiceSettings(s) {
    if (!s) return;
    const mode = s.mode?.type;
    set({
      mute: typeof s.mute === "boolean" ? s.mute : state.mute,
      deaf: typeof s.deaf === "boolean" ? s.deaf : state.deaf,
      inputVolume: clamp(s.input?.volume, 0, 100) ?? state.inputVolume,
      outputVolume: clamp(s.output?.volume, 0, 200) ?? state.outputVolume,
      mode: mode === "PUSH_TO_TALK" ? "ptt" : mode === "VOICE_ACTIVITY" ? "voice" : state.mode,
      inputDevices: devices(s.input?.available_devices) ?? state.inputDevices,
      outputDevices: devices(s.output?.available_devices) ?? state.outputDevices,
      inputDevice: s.input?.device_id ?? state.inputDevice,
      outputDevice: s.output?.device_id ?? state.outputDevice,
      noiseSuppression: s.noise_suppression ?? state.noiseSuppression,
      echoCancellation: s.echo_cancellation ?? state.echoCancellation,
      autoGain: s.automatic_gain_control ?? state.autoGain
    });
  }
  function resetVoice() {
    stopWatch();
    clearTimeout(ringTimer);
    clearTimeout(ringCheck);
    volumeDone.clear();
    unnamed.clear();
    state = { ...state, ringing: null, video: false, screenshare: false, volumeProfile: void 0 };
    channel = null;
    subscribedChannel = void 0;
    voiceStates.clear();
    speaking.clear();
    channelSeq++;
    chat = null;
    chatSubscribed = void 0;
    chatSeq++;
    messages = [];
    messageLinks.clear();
  }
  async function loadConfig() {
    let text = "";
    try {
      text = await import_promises2.default.readFile(configPath, "utf8");
    } catch {
    }
    if (text === configRaw && configRaw) return false;
    configRaw = text;
    let raw;
    try {
      raw = text ? JSON.parse(text) : {};
    } catch (err) {
      ctx.log.error(`discord.json: ${err.message}`);
      config = void 0;
      set({ status: "unconfigured", message: (0, import_i18n3.tr)("discord.json is not valid JSON", "discord.json n'est pas un JSON valide") });
      return true;
    }
    const parsed = parseDiscordConfig(raw);
    parsed.warnings.forEach((w) => ctx.log.warn(`discord.json ${w}`));
    config = parsed.config;
    tokens = void 0;
    if (config) {
      try {
        tokens = parseTokens(JSON.parse(await import_promises2.default.readFile(tokensPath, "utf8")), config.clientId);
      } catch {
      }
    }
    set(config ? { status: "connecting", message: void 0 } : { status: "unconfigured", message: parsed.warnings.join(" \xB7 ") || void 0 });
    return true;
  }
  async function saveTokens(next) {
    tokens = next;
    try {
      if (next) await writeWhole(tokensPath, JSON.stringify(next));
      else await import_promises2.default.rm(tokensPath, { force: true });
    } catch (err) {
      ctx.log.warn(`cannot write ${tokensPath}: ${err.message}`);
    }
  }
  async function loadPlaces() {
    const text = await import_promises2.default.readFile(placesPath, "utf8").catch(() => void 0);
    if (text === void 0) return;
    try {
      places = parsePlaces(JSON.parse(text));
    } catch (err) {
      const aside = `${placesPath}.broken`;
      ctx.log.warn(`channels.json: ${err.message}; kept as ${aside}`);
      await import_promises2.default.rename(placesPath, aside).catch(() => {
      });
    }
  }
  async function savePlaces() {
    await writePlaces();
    ctx.broadcast("places-changed", null);
    scheduleBroadcast();
  }
  function rememberDm(update) {
    const next = upsertDm(places.dms, update);
    if (next === places.dms) return;
    places.dms = next;
    ctx.broadcast("dms-changed", null);
    void writePlaces();
  }
  function rememberGuild(guildId) {
    const next = pushRecentGuild(places.recentGuilds, guildId);
    if (next === places.recentGuilds) return;
    places.recentGuilds = next;
    scheduleBroadcast();
    void writePlaces();
  }
  async function tokenRequest(cfg, params) {
    const res = await fetch(TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ client_id: cfg.clientId, client_secret: cfg.clientSecret, ...params }),
      signal: AbortSignal.timeout(15e3)
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new OAuthError(String(body.error ?? ""), `OAuth2 Discord: ${String(body.error_description ?? body.error ?? `HTTP ${res.status}`)}`);
    return tokensFromResponse(cfg.clientId, body);
  }
  function scheduleRetry(ms = RETRY_MS) {
    clearTimeout(retryTimer);
    if (!stopped && config) retryTimer = setTimeout(connect, ms);
  }
  function disconnect() {
    clearTimeout(retryTimer);
    const conn = ipc;
    ipc = void 0;
    conn?.close();
    resetVoice();
  }
  async function connect() {
    clearTimeout(retryTimer);
    if (stopped || !config || ipc || connecting) return;
    const cfg = config;
    connecting = true;
    try {
      const conn = await DiscordIpc.connect(cfg.clientId);
      keyboard.pipe = conn.pipe;
      if (stopped || config !== cfg) {
        conn.close();
        return;
      }
      ipc = conn;
      ctx.log.info("connected to Discord");
      conn.on("dispatch", (evt, data) => onDispatch(conn, evt, data));
      conn.on("close", (reason) => {
        if (ipc !== conn) return;
        ipc = void 0;
        resetVoice();
        ctx.log.info(`Discord connection closed: ${reason}`);
        set({ status: "offline", user: void 0, message: void 0 });
        scheduleRetry();
      });
      await login(conn, false);
    } catch (err) {
      const e = err;
      if (ipc) {
        ctx.log.warn(`Discord setup failed: ${e.message}`);
        disconnect();
        set({ status: "error", user: void 0, message: e.message });
        scheduleRetry(Math.min(REJECTED_RETRY_MS, RETRY_MS * 2 ** setupFailures++));
      } else if (e.code >= 4e3) {
        ctx.log.warn(`Discord rejected the connection: ${e.code} ${e.message}`);
        set({ status: "error", message: configProblem("", e.message) ?? (0, import_i18n3.tr)(`Discord refuses the application: ${e.message}`, `Discord refuse l'application : ${e.message}`) });
        scheduleRetry(REJECTED_RETRY_MS);
      } else {
        if (state.status !== "offline") ctx.log.info("Discord not running, waiting for it\u2026");
        set({ status: "offline", message: void 0 });
        scheduleRetry();
      }
    } finally {
      connecting = false;
      if (config !== cfg && !ipc) scheduleRetry(0);
    }
  }
  async function login(conn, interactive, force = false) {
    const cfg = config;
    let t = force ? void 0 : tokens;
    if (t && t.expiresAt - Date.now() < REFRESH_MARGIN_MS) {
      try {
        t = await tokenRequest(cfg, { grant_type: "refresh_token", refresh_token: t.refreshToken });
        await saveTokens(t);
      } catch (err) {
        ctx.log.warn(`token refresh failed: ${err.message}`);
        if (err instanceof OAuthError && err.error === "invalid_grant") {
          t = void 0;
          await saveTokens(void 0);
        } else if (t.expiresAt <= Date.now()) {
          const wrong = err instanceof OAuthError ? configProblem(err.error, err.message) : void 0;
          throw new Error(wrong ?? (0, import_i18n3.tr)("Cannot renew the authorization, trying again: ", "Impossible de renouveler l'autorisation, nouvel essai : ") + err.message);
        }
      }
    }
    if (!t) {
      if (!interactive) {
        set({ status: "unauthorized" });
        return;
      }
      set({ status: "authorizing", message: void 0 });
      const { code } = await conn.request(
        "AUTHORIZE",
        { client_id: cfg.clientId, scopes: SCOPES },
        { timeoutMs: AUTHORIZE_TIMEOUT_MS }
      );
      t = await tokenRequest(cfg, { grant_type: "authorization_code", code, redirect_uri: cfg.redirectUri });
      await saveTokens(t);
      ctx.log.info(`Discord authorization granted (${t.scopes.join(" ")})`);
    }
    let auth;
    try {
      auth = await conn.request("AUTHENTICATE", { access_token: t.accessToken });
    } catch (err) {
      if (conn.isClosed) throw err;
      const code = err instanceof RpcError ? err.code : -1;
      ctx.log.warn(`AUTHENTICATE failed: ${code} ${err.message}`);
      if (force) {
        disconnect();
        set({ status: "connecting" });
        scheduleRetry(0);
        return;
      }
      if (code < 0) throw err;
      if (code === INVALID_TOKEN) await saveTokens(void 0);
      set({ status: "unauthorized", message: (0, import_i18n3.tr)("The authorization expired, authorize again.", "L'autorisation a expir\xE9, autorise \xE0 nouveau.") });
      return;
    }
    if (ipc !== conn) return;
    const u = auth.user;
    set({
      status: "ready",
      message: void 0,
      user: u ? { id: u.id, name: displayName(u), avatar: avatarPath(u.id, u.avatar) } : void 0
    });
    ctx.log.info(`Discord ready${u ? ` as ${displayName(u)}` : ""}`);
    set({ missingScopes: !hasScopes(t.scopes) });
    applyVoiceSettings(await conn.request("GET_VOICE_SETTINGS"));
    await conn.subscribe("VOICE_SETTINGS_UPDATE");
    await conn.subscribe("VOICE_CHANNEL_SELECT");
    const extra = [
      ["NOTIFICATION_CREATE", "rpc.notifications.read"],
      ["VIDEO_STATE_UPDATE", "rpc.video.read"],
      ["SCREENSHARE_STATE_UPDATE", "rpc.screenshare.read"]
    ];
    for (const [evt, scope] of extra) {
      if (!t.scopes.includes(scope)) continue;
      await conn.subscribe(evt).catch((err) => ctx.log.warn(`cannot subscribe ${evt}: ${err.message}`));
    }
    const seq = channelSeq;
    const selected = await conn.request("GET_SELECTED_VOICE_CHANNEL");
    if (seq === channelSeq) await showChannel(conn, selected);
    setupFailures = 0;
    startWatch();
  }
  function watchRinging(n, seen = false) {
    clearTimeout(ringCheck);
    ringCheck = setTimeout(async () => {
      const conn = ipc;
      if (!conn || state.ringing?.id !== n.id) return;
      const ch = await conn.request("GET_CHANNEL", { channel_id: n.channelId }, { timeoutMs: 5e3 }).catch(() => void 0);
      if (ipc !== conn || state.ringing?.id !== n.id) return;
      const there = !!ch?.voice_states?.length;
      if (ch && seen && !there) return stopRinging();
      watchRinging(n, seen || there);
    }, RING_CHECK_MS);
  }
  function stopRinging() {
    clearTimeout(ringCheck);
    clearTimeout(ringTimer);
    if (state.ringing) set({ ringing: null });
  }
  function onNotification(raw) {
    const n = toNotification(raw, media);
    if (!n) return;
    notifications = [n, ...notifications.filter((x) => x.id !== n.id)].slice(0, MAX_NOTIFICATIONS);
    unreadIds.add(n.id);
    syncUnread();
    if (n.direct) {
      const known = places.dms.find((d) => d.id === n.channelId);
      rememberDm({
        id: n.channelId,
        // In a known group the title is the sender, not the conversation: keep the group's name.
        name: known?.group ? void 0 : n.title,
        icon: n.icon,
        preview: n.kind === "call" ? (0, import_i18n3.tr)("\u{1F4DE} Call", "\u{1F4DE} Appel") : known?.group ? `${n.title}: ${n.body}` : n.body,
        lastAt: n.timestamp,
        // Counted even when it is the chat's conversation: the Edge may show something else ("seen" clears it).
        unread: "+1"
      });
    }
    if (n.kind === "call") {
      clearTimeout(ringTimer);
      set({ ringing: n });
      ringTimer = setTimeout(stopRinging, RING_MS);
      watchRinging(n);
    }
    ctx.broadcast("notification", n);
  }
  function syncUnread() {
    for (const id of unreadIds) if (!notifications.some((n) => n.id === id)) unreadIds.delete(id);
    const unread = Math.min(99, unreadIds.size);
    if (unread !== state.unread) set({ unread });
  }
  function markSeen(payload) {
    const id = payload?.channelId;
    if (!isSnowflake(id)) throw new import_module.ModuleError((0, import_i18n3.tr)("invalid conversation", "conversation invalide"));
    const next = notifications.filter((n) => n.channelId !== id || n.kind === "call");
    if (next.length !== notifications.length) {
      notifications = next;
      syncUnread();
      ctx.broadcast("notifications", notifications);
    }
    const dm = places.dms.find((d) => d.id === id);
    if (dm?.unread) {
      places.dms = places.dms.map((d) => d.id === id ? { ...d, unread: 0 } : d);
      ctx.broadcast("dms-changed", null);
      void writePlaces();
    }
    return null;
  }
  function clearNotifications(payload) {
    const { channelId: id, direct } = payload ?? {};
    if (id !== void 0 && !isSnowflake(id)) throw new import_module.ModuleError((0, import_i18n3.tr)("invalid conversation", "conversation invalide"));
    const mine = (channelId) => id === void 0 || channelId === id;
    const next = notifications.filter((n) => !mine(n.channelId) || direct === true && !n.direct || n.id === state.ringing?.id);
    if (next.length !== notifications.length) {
      notifications = next;
      syncUnread();
      ctx.broadcast("notifications", notifications);
    }
    if (places.dms.some((d) => d.unread && mine(d.id))) {
      places.dms = places.dms.map((d) => d.unread && mine(d.id) ? { ...d, unread: 0 } : d);
      ctx.broadcast("dms-changed", null);
      void writePlaces();
    }
    return null;
  }
  const friendIds = () => new Set(places.friends.map((f) => f.id));
  const alertChannels = () => new Set(places.favorites.map((p) => p.id).filter((id) => !places.quietChannels.includes(id)));
  function friendList() {
    return places.friends.map((f) => ({ ...f, voice: watch.where(f.id) }));
  }
  function stopWatch() {
    clearTimeout(watchTimer);
    watchTimer = void 0;
    watchQueue = [];
    scannedAt = 0;
    const had = places.friends.some((f) => watch.where(f.id));
    watch.reset();
    if (had) ctx.broadcast("friends", friendList());
  }
  function startWatch() {
    if (watchTimer || stopped) return;
    if (!places.friends.length && !alertChannels().size) return;
    const conn = ipc;
    const step = async () => {
      if (!conn || ipc !== conn || state.status !== "ready") return void (watchTimer = void 0);
      if (!places.friends.length && !alertChannels().size) return stopWatch();
      try {
        if (ctx.clientCount() > 0) {
          if (watchedAt && Date.now() - watchedAt > WATCH_STALE_MS) watch.reset();
          watchedAt = Date.now();
          if (!watchQueue.length) await newRound(conn);
          const g = watchQueue.shift();
          if (g) await readGuild(conn, g);
        }
      } catch {
      }
      if (ipc === conn && watchTimer) watchTimer = setTimeout(step, watchStep);
    };
    watchTimer = setTimeout(step, 0);
  }
  async function newRound(conn) {
    const res = await conn.request("GET_GUILDS");
    watchQueue = (res?.guilds ?? []).filter((g) => isSnowflake(g.id));
    watchStep = Math.max(WATCH_STEP_MIN_MS, Math.min(WATCH_STEP_MAX_MS, WATCH_ROUND_MS / Math.max(1, watchQueue.length)));
    if (watch.keepOnly(new Set(watchQueue.map((g) => g.id)), friendIds()).length) ctx.broadcast("friends", friendList());
  }
  async function readGuild(conn, g) {
    const guildId = g.id;
    const guildIcon = guildIconPath(guildId, g.icon_url);
    const res = await conn.request("GET_CHANNELS", { guild_id: guildId });
    const rooms = await Promise.all(
      (res?.channels ?? []).filter((c) => c.type === GUILD_VOICE || c.type === GUILD_STAGE).map(async (c) => {
        const spot = { channelId: c.id, channel: c.name, guildId, guild: g.name, guildIcon };
        try {
          const ch = await conn.request("GET_CHANNEL", { channel_id: c.id });
          return { spot, people: (ch?.voice_states ?? []).map(seenPerson).filter((p) => p !== void 0) };
        } catch {
          return { spot };
        }
      })
    );
    if (ipc !== conn) return;
    const { alerts, changed } = watch.update(guildId, rooms, {
      friends: friendIds(),
      channels: alertChannels(),
      selfId: state.user?.id,
      myChannel: channel?.id
    });
    if (changed.length) {
      refreshFriends(changed);
      ctx.broadcast("friends", friendList());
    }
    for (const { kind, person, spot } of alerts) {
      const n = {
        id: `voice-${person.id}-${Date.now()}`,
        kind: "voice",
        channelId: spot.channelId,
        title: person.name,
        body: "",
        icon: person.avatar,
        timestamp: Date.now(),
        direct: false,
        voice: { ...spot, userId: person.id, friend: kind === "friend" }
      };
      ctx.broadcast("voice-alert", n);
    }
  }
  function seenPerson(vs) {
    const u = vs.user;
    if (!u?.id || u.bot) return void 0;
    const names = [vs.nick, u.global_name, u.username].filter((x) => !!x);
    return { id: u.id, name: displayName(u), avatar: avatarPath(u.id, u.avatar), names };
  }
  function refreshFriends(ids) {
    let any = false;
    places.friends = places.friends.map((f) => {
      const p = ids.includes(f.id) ? watch.person(f.id) : void 0;
      if (!p || p.name === f.name && (!p.avatar || p.avatar === f.avatar)) return f;
      any = true;
      return { id: f.id, name: p.name.slice(0, 80), avatar: p.avatar ?? f.avatar };
    });
    if (any) void writePlaces();
  }
  function knownPeople() {
    const out = /* @__PURE__ */ new Map();
    const add = (p) => {
      if (p && p.id !== state.user?.id && !out.has(p.id)) out.set(p.id, { ...p, names: p.names ?? [p.name] });
    };
    for (const vs of voiceStates.values()) add(seenPerson(vs));
    for (const d of places.dms) {
      d.members?.forEach(add);
      const id = d.group ? void 0 : /\/avatars\/(\d+)\//.exec(d.icon ?? "")?.[1];
      if (isSnowflake(id)) add({ id, name: d.name, avatar: d.icon });
    }
    for (const p of [...places.favorites, ...places.recents]) watch.inChannel(p.id).forEach(add);
    return [...out.values()];
  }
  function scanAll() {
    if (Date.now() - scannedAt < SCAN_FRESH_MS) return Promise.resolve();
    return scanning ??= (async () => {
      const conn = readyConnection();
      const res = await conn.request("GET_GUILDS");
      for (const g of res?.guilds ?? []) {
        if (ipc !== conn) return;
        if (isSnowflake(g.id)) await readGuild(conn, g).catch(() => {
        });
      }
      scannedAt = watchedAt = Date.now();
    })().finally(() => scanning = void 0);
  }
  async function listPeople(payload) {
    const raw = payload?.query;
    const query = typeof raw === "string" ? raw.trim().slice(0, 40) : "";
    await scanAll();
    const known = knownPeople();
    const list = query ? new Map([...watch.everyone().map((x) => x.person), ...known].map((p) => [p.id, p])) : void 0;
    const found = list ? [...list.values()].filter((p) => p.id !== state.user?.id).map((p) => ({ p, r: matchRank(p.names, query) + (known.some((k) => k.id === p.id) ? 0.5 : 0) })).filter((x) => x.r >= 1).sort((a, b) => b.r - a.r || a.p.name.localeCompare(b.p.name)).map((x) => x.p) : known;
    return found.slice(0, MAX_PEOPLE).map((p) => ({ id: p.id, name: p.name, avatar: p.avatar, voice: watch.where(p.id) }));
  }
  async function setFriend(payload) {
    const p = payload ?? {};
    if (!isSnowflake(p.userId) || p.userId === state.user?.id) throw new import_module.ModuleError((0, import_i18n3.tr)("invalid person", "personne invalide"));
    const has = places.friends.some((f) => f.id === p.userId);
    const value = typeof p.value === "boolean" ? p.value : !has;
    if (value === has) return null;
    if (value) {
      if (places.friends.length >= MAX_FRIENDS) throw new import_module.ModuleError((0, import_i18n3.tr)("too many favorite friends", "trop d'amis favoris"));
      const who = watch.person(p.userId) ?? knownPeople().find((k) => k.id === p.userId);
      if (!who) throw new import_module.ModuleError((0, import_i18n3.tr)("person not found", "personne introuvable"));
      places.friends = [...places.friends, { id: who.id, name: who.name.slice(0, 80), avatar: who.avatar }];
    } else {
      places.friends = places.friends.filter((f) => f.id !== p.userId);
    }
    await writePlaces();
    ctx.broadcast("friends", friendList());
    startWatch();
    return null;
  }
  async function setChannelAlert(payload) {
    const p = payload ?? {};
    if (!isSnowflake(p.channelId) || !places.favorites.some((f) => f.id === p.channelId)) throw new import_module.ModuleError((0, import_i18n3.tr)("invalid channel", "salon invalide"));
    const on = typeof p.value === "boolean" ? p.value : places.quietChannels.includes(p.channelId);
    const others = places.quietChannels.filter((id) => id !== p.channelId);
    places.quietChannels = on ? others : [...others, p.channelId];
    await writePlaces();
    scheduleBroadcast();
    startWatch();
    return null;
  }
  async function declineCall() {
    const ringing = !!state.ringing;
    stopRinging();
    if (!ringing) return null;
    try {
      await keyboard.decline();
    } catch (err) {
      ctx.log.warn(`cannot decline the call in Discord: ${err.message}`);
      throw new import_module.ModuleError((0, import_i18n3.tr)("Hidden here, but Discord still rings: ", "Masqu\xE9 ici, mais Discord sonne encore : ") + err.message);
    }
    return null;
  }
  async function getGuild(conn, guildId) {
    try {
      const g = await conn.request("GET_GUILD", { guild_id: guildId });
      return { name: g?.name, icon: guildIconPath(guildId, g?.icon_url) };
    } catch {
      return {};
    }
  }
  function leaveVoiceEvents(conn, keep) {
    const old = subscribedChannel;
    if (!old || old === keep) return;
    subscribedChannel = void 0;
    for (const evt of VOICE_EVENTS) conn.unsubscribe(evt, { channel_id: old }).catch(() => {
    });
  }
  async function showChannel(conn, ch) {
    const seq = ++channelSeq;
    leaveVoiceEvents(conn, ch?.id);
    voiceStates.clear();
    speaking.clear();
    if (channel?.id !== ch?.id) {
      volumeDone.clear();
      state = { ...state, volumeProfile: void 0 };
    }
    const since = channel && ch && channel.id === ch.id ? channel.since : Date.now();
    for (const vs of ch?.voice_states ?? []) if (vs.user?.id) voiceStates.set(vs.user.id, vs);
    const direct = !!ch && (ch.type === DM || ch.type === GROUP_DM);
    const group = ch?.type === GROUP_DM;
    const peer = direct ? [...voiceStates.values()].find((vs) => vs.user && vs.user.id !== state.user?.id) : void 0;
    const roster = direct ? membersOf(ch, places.dms.find((d) => d.id === ch.id)?.members, state.user?.id) : void 0;
    const members = group && roster ? groupName(roster, state.user?.id) : void 0;
    const name = ch?.name || (direct ? (members ?? places.dms.find((d) => d.id === ch.id)?.name) || peer?.user && displayName(peer.user, peer.nick) || (0, import_i18n3.tr)("Private call", "Appel priv\xE9") : (0, import_i18n3.tr)("Voice channel", "Salon vocal"));
    channel = ch ? { id: ch.id, name, guildId: ch.guild_id ?? void 0, since } : null;
    if (ch && state.ringing?.channelId === ch.id) stopRinging();
    scheduleBroadcast();
    if (ch && subscribedChannel !== ch.id) {
      subscribedChannel = ch.id;
      await Promise.all(VOICE_EVENTS.map((evt) => conn.subscribe(evt, { channel_id: ch.id })));
      if (seq !== channelSeq) return;
    }
    updateChat(conn, ch).catch((err) => ctx.log.warn(`chat update failed: ${err.message}`));
    if (ch && direct) {
      rememberDm({
        id: ch.id,
        name: ch.name || members || (peer?.user ? displayName(peer.user, peer.nick) : void 0),
        icon: !group && peer?.user ? avatarPath(peer.user.id, peer.user.avatar) : void 0,
        lastAt: Date.now(),
        group,
        members: roster
      });
    }
    if (ch?.guild_id) {
      rememberGuild(ch.guild_id);
      const guildId = ch.guild_id;
      const g = await getGuild(conn, guildId);
      if (seq !== channelSeq || !channel) return;
      channel.guild = g.name;
      channel.guildIcon = g.icon;
      if (chat?.kind === "voice" && chat.id === ch.id) chat = { ...chat, guild: g.name };
      scheduleBroadcast();
      places.recents = pushRecent(places.recents, { id: ch.id, name: channel.name, guildId, guild: g.name, guildIcon: g.icon });
      await savePlaces();
    }
  }
  async function selectChannel(conn, channelId) {
    if (!channelId) return showChannel(conn, null);
    const seq = ++channelSeq;
    leaveVoiceEvents(conn, channelId);
    const ch = await conn.request("GET_CHANNEL", { channel_id: channelId });
    if (seq === channelSeq && ipc === conn) await showChannel(conn, ch);
  }
  function findMessage(id) {
    return messages.find((m) => m.id === id);
  }
  function addMessage(raw) {
    let missing = false;
    const parsed = toMessage(raw, media, findMessage, state.user?.id, (id) => {
      const name = channelNames.get(id);
      missing ||= !name;
      return name;
    });
    if (!parsed) return void 0;
    if (missing) unnamed.set(parsed.message.id, raw);
    else unnamed.delete(parsed.message.id);
    const { message, links } = parsed;
    messageLinks.set(message.id, links);
    const i = messages.findIndex((m) => m.id === message.id);
    if (i >= 0) messages[i] = message;
    else {
      messages.push(message);
      while (messages.length > MAX_MESSAGES) messageLinks.delete(messages.shift().id);
    }
    return message;
  }
  async function nameChannels(conn, guildId) {
    if (!guildId || namedGuilds.has(guildId)) return;
    namedGuilds.add(guildId);
    try {
      const res = await conn.request("GET_CHANNELS", { guild_id: guildId });
      for (const c of res?.channels ?? []) if (c.id && c.name) channelNames.set(c.id, c.name);
    } catch {
      namedGuilds.delete(guildId);
      return;
    }
    if (ipc !== conn) return;
    for (const raw of [...unnamed.values()]) {
      if (!raw.id || !findMessage(raw.id)) continue;
      const msg = addMessage(raw);
      if (msg && !unnamed.has(msg.id)) ctx.broadcast("message", msg);
    }
  }
  async function updateChat(conn, voiceCh) {
    const pinned = places.chat;
    const target = pinned ? { id: pinned.id, name: pinned.name, guild: pinned.guild, kind: pinned.guildId ? "text" : "dm" } : channel ? { id: channel.id, name: channel.name, guild: channel.guild, kind: "voice" } : null;
    if (target && chat?.id === target.id && chatSubscribed === target.id) {
      chat = target;
      scheduleBroadcast();
      return;
    }
    const seq = ++chatSeq;
    if (chatSubscribed) {
      const old = chatSubscribed;
      chatSubscribed = void 0;
      for (const evt of MESSAGE_EVENTS) conn.unsubscribe(evt, { channel_id: old }).catch(() => {
      });
    }
    chat = target && { ...target, loading: true };
    messages = [];
    messageLinks.clear();
    unnamed.clear();
    scheduleBroadcast();
    ctx.broadcast("messages", messages);
    if (!target) return;
    void nameChannels(conn, pinned ? pinned.guildId : channel?.guildId);
    try {
      const raw = voiceCh?.id === target.id ? voiceCh.messages : (await conn.request("GET_CHANNEL", { channel_id: target.id })).messages;
      if (seq !== chatSeq) return;
      const sorted = [...raw ?? []].sort((a, b) => Date.parse(a.timestamp ?? "") - Date.parse(b.timestamp ?? ""));
      for (const m of sorted) addMessage(m);
      chatSubscribed = target.id;
      await Promise.all(MESSAGE_EVENTS.map((evt) => conn.subscribe(evt, { channel_id: target.id })));
    } catch (err) {
      ctx.log.warn(`cannot read chat of ${target.kind} channel: ${err.message}`);
      if (seq === chatSeq) chatSubscribed = void 0;
    }
    if (seq !== chatSeq) return;
    if (chat) chat = { ...chat, loading: void 0 };
    scheduleBroadcast();
    ctx.broadcast("messages", messages);
  }
  function onMessage(evt, data) {
    if (!chat || data.channel_id !== chat.id) return;
    const raw = data.message ?? {};
    if (evt === "MESSAGE_DELETE") {
      if (typeof raw.id !== "string") return;
      messages = messages.filter((m) => m.id !== raw.id);
      messageLinks.delete(raw.id);
      ctx.broadcast("message-deleted", { id: raw.id });
      return;
    }
    if (evt === "MESSAGE_UPDATE" && !(typeof raw.id === "string" && findMessage(raw.id))) return;
    const msg = addMessage(raw);
    if (!msg) return;
    ctx.broadcast("message", msg);
    if (chat.kind === "dm" && evt === "MESSAGE_CREATE") {
      rememberDm({ id: chat.id, name: chat.name, lastAt: msg.timestamp, preview: messagePreview(msg), unread: msg.authorId === state.user?.id ? 0 : void 0 });
    }
  }
  function onDispatch(conn, evt, data) {
    if (ipc !== conn) return;
    const d = data ?? {};
    switch (evt) {
      case "VOICE_SETTINGS_UPDATE":
        applyVoiceSettings(d);
        return;
      case "VOICE_CHANNEL_SELECT":
        selectChannel(conn, d.channel_id).catch((err) => ctx.log.warn(`channel update failed: ${err.message}`));
        return;
      case "MESSAGE_CREATE":
      case "MESSAGE_UPDATE":
      case "MESSAGE_DELETE":
        onMessage(evt, d);
        return;
      case "NOTIFICATION_CREATE":
        onNotification(d);
        return;
      case "VIDEO_STATE_UPDATE":
        set({ video: !!d.active });
        return;
      case "SCREENSHARE_STATE_UPDATE":
        set({ screenshare: !!d.active });
        return;
      case "VOICE_STATE_CREATE":
      case "VOICE_STATE_UPDATE": {
        const vs = data;
        if (channel && vs.user?.id) {
          voiceStates.set(vs.user.id, vs);
          applyProfileTo(conn, vs.user.id).catch(() => {
          });
        }
        break;
      }
      case "VOICE_STATE_DELETE": {
        const id = data.user?.id;
        if (id) {
          voiceStates.delete(id);
          speaking.delete(id);
        }
        break;
      }
      case "SPEAKING_START":
      case "SPEAKING_STOP":
        if (typeof d.user_id === "string" && d.channel_id === channel?.id) {
          if (evt === "SPEAKING_START") speaking.add(d.user_id);
          else speaking.delete(d.user_id);
        }
        break;
      default:
        return;
    }
    scheduleBroadcast();
  }
  function readyConnection() {
    if (!ipc) throw new import_module.ModuleError((0, import_i18n3.tr)("Discord is not running", "Discord n'est pas lanc\xE9"));
    if (state.status !== "ready") throw new import_module.ModuleError((0, import_i18n3.tr)("Discord is not authorized", "Discord n'est pas autoris\xE9"));
    return ipc;
  }
  async function setVoice(key, payload) {
    const conn = readyConnection();
    const v = payload?.value;
    const value = typeof v === "boolean" ? v : !state[key];
    applyVoiceSettings(await conn.request("SET_VOICE_SETTINGS", { [key]: value }));
    return null;
  }
  async function setAudio(payload) {
    const conn = readyConnection();
    const p = payload ?? {};
    const args = {};
    const input = clamp(p.inputVolume, 0, 100);
    const output = clamp(p.outputVolume, 0, 200);
    if (input !== void 0) args.input = { volume: input };
    if (output !== void 0) args.output = { volume: output };
    if (p.mode === "voice" || p.mode === "ptt") args.mode = { type: p.mode === "ptt" ? "PUSH_TO_TALK" : "VOICE_ACTIVITY" };
    if (typeof p.inputDevice === "string") {
      if (!state.inputDevices.some((d) => d.id === p.inputDevice)) throw new import_module.ModuleError((0, import_i18n3.tr)("unknown microphone", "micro inconnu"));
      args.input = { ...args.input, device_id: p.inputDevice };
    }
    if (typeof p.outputDevice === "string") {
      if (!state.outputDevices.some((d) => d.id === p.outputDevice)) throw new import_module.ModuleError((0, import_i18n3.tr)("unknown audio output", "sortie audio inconnue"));
      args.output = { ...args.output, device_id: p.outputDevice };
    }
    if (typeof p.noiseSuppression === "boolean") args.noise_suppression = p.noiseSuppression;
    if (typeof p.echoCancellation === "boolean") args.echo_cancellation = p.echoCancellation;
    if (typeof p.autoGain === "boolean") args.automatic_gain_control = p.autoGain;
    if (!Object.keys(args).length) throw new import_module.ModuleError((0, import_i18n3.tr)("nothing to change", "rien \xE0 changer"));
    applyVoiceSettings(await conn.request("SET_VOICE_SETTINGS", args));
    return null;
  }
  async function setUser(payload) {
    const conn = readyConnection();
    const p = payload ?? {};
    if (!isSnowflake(p.userId)) throw new import_module.ModuleError((0, import_i18n3.tr)("invalid user", "utilisateur invalide"));
    volumeDone.add(p.userId);
    await setUserVoice(conn, p);
    return null;
  }
  async function setUserVoice(conn, p) {
    const args = { user_id: p.userId };
    const perceptual = clamp(p.volume, 0, 200);
    const amplitude = perceptual === void 0 ? void 0 : perceptualToAmplitude(perceptual);
    if (amplitude !== void 0) args.volume = amplitude;
    if (typeof p.localMute === "boolean") args.mute = p.localMute;
    const res = await conn.request("SET_USER_VOICE_SETTINGS", args);
    const vs = voiceStates.get(p.userId);
    if (vs) {
      voiceStates.set(p.userId, { ...vs, volume: res?.volume ?? amplitude ?? vs.volume, mute: res?.mute ?? p.localMute ?? vs.mute });
      scheduleBroadcast();
    }
  }
  function profile(payload) {
    const p = profiles.find((x) => x.id === payload?.id);
    if (!p) throw new import_module.ModuleError((0, import_i18n3.tr)("This profile no longer exists", "Ce profil n'existe plus"));
    return p;
  }
  async function saveProfiles(next) {
    profiles = next;
    await writeProfiles();
    ctx.broadcast("volume-profiles-changed", null);
  }
  async function saveProfile(payload) {
    const p = payload ?? {};
    const old = p.id === void 0 ? void 0 : profile(p);
    const name = cleanProfileName(p.name) ?? old?.name;
    if (!name) throw new import_module.ModuleError((0, import_i18n3.tr)("Give the profile a name", "Donne un nom au profil"));
    let people = old?.people ?? [];
    if (!old || p.capture) {
      readyConnection();
      const now = peopleOf(snapshot().channel?.users ?? []);
      if (!now.length) throw new import_module.ModuleError((0, import_i18n3.tr)("Nobody else in the call: join one with the people to save", "Personne d'autre dans l'appel : rejoins-en un avec les personnes \xE0 enregistrer"));
      people = mergePeople(people, now);
    }
    if (!old && profiles.length >= MAX_PROFILES) throw new import_module.ModuleError((0, import_i18n3.tr)(`${MAX_PROFILES} profiles at most`, `${MAX_PROFILES} profils au maximum`));
    const next = { id: old?.id ?? (0, import_node_crypto4.randomUUID)(), name, people };
    await saveProfiles(old ? profiles.map((x) => x.id === next.id ? next : x) : [...profiles, next]);
    if (!old || p.capture) {
      for (const x of people) if (voiceStates.has(x.id)) volumeDone.add(x.id);
      set({ volumeProfile: next.id });
    }
    return next;
  }
  async function applyProfileTo(conn, userId) {
    const p = state.volumeProfile && !volumeDone.has(userId) ? profiles.find((x) => x.id === state.volumeProfile)?.people.find((x) => x.id === userId) : void 0;
    if (!p) return;
    volumeDone.add(userId);
    try {
      await setUserVoice(conn, { userId, volume: p.volume, localMute: p.localMute });
    } catch (err) {
      ctx.log.warn(`cannot set a profile's volume: ${err.message}`);
      throw err;
    }
  }
  async function applyProfile(payload) {
    const conn = readyConnection();
    const p = profile(payload);
    if (!channel) throw new import_module.ModuleError((0, import_i18n3.tr)("Join a voice channel first", "Rejoins d'abord un salon vocal"));
    volumeDone.clear();
    set({ volumeProfile: p.id });
    const here = p.people.filter((x) => voiceStates.has(x.id));
    const done = await Promise.allSettled(here.map((x) => applyProfileTo(conn, x.id)));
    const failed = done.filter((r) => r.status === "rejected").length;
    if (failed) throw new import_module.ModuleError((0, import_i18n3.tr)(`Discord refused the volume of ${failed} of ${here.length} people`, `Discord a refus\xE9 le volume de ${failed} personne(s) sur ${here.length}`));
    return null;
  }
  async function deleteProfile(payload) {
    const p = profile(payload);
    if (state.volumeProfile === p.id) set({ volumeProfile: void 0 });
    await saveProfiles(profiles.filter((x) => x !== p));
    return null;
  }
  async function listGuilds() {
    const res = await readyConnection().request("GET_GUILDS");
    const recent = [...new Set(places.recents.map((p) => p.guildId))];
    const rank = (id) => {
      const i = recent.indexOf(id);
      return i < 0 ? recent.length : i;
    };
    for (const g of res?.guilds ?? []) if (g.id && g.name) guildNames.set(g.id, g.name);
    return (res?.guilds ?? []).filter((g) => isSnowflake(g.id)).map((g, i) => ({ g: { id: g.id, name: g.name ?? "?", icon: guildIconPath(g.id, g.icon_url) }, i })).sort((a, b) => rank(a.g.id) - rank(b.g.id) || a.i - b.i).map((x) => x.g);
  }
  async function voiceInfo(conn, base) {
    let ch;
    try {
      ch = await conn.request("GET_CHANNEL", { channel_id: base.id });
    } catch {
    }
    const states = ch?.voice_states ?? [];
    return {
      id: base.id,
      name: ch?.name ?? base.name,
      guildId: base.guildId,
      guild: base.guild,
      guildIcon: base.guildIcon,
      userLimit: ch?.user_limit ?? 0,
      count: states.length,
      users: [...states].sort((a, b) => Number(!!b.voice_state?.self_stream) - Number(!!a.voice_state?.self_stream)).slice(0, PREVIEW_USERS).filter((vs) => vs.user?.id).map((vs) => ({
        id: vs.user.id,
        name: displayName(vs.user, vs.nick),
        avatar: avatarPath(vs.user.id, vs.user.avatar),
        streaming: !!vs.voice_state?.self_stream
      })),
      position: ch?.position ?? 0
    };
  }
  const stripPosition = ({ position: _p, ...info }) => info;
  async function listChannels(payload) {
    const conn = readyConnection();
    const guildId = payload?.guildId;
    if (!isSnowflake(guildId)) throw new import_module.ModuleError((0, import_i18n3.tr)("invalid server", "serveur invalide"));
    const [res, g] = await Promise.all([
      conn.request("GET_CHANNELS", { guild_id: guildId }),
      getGuild(conn, guildId)
    ]);
    const all = res?.channels ?? [];
    for (const c of all) channelNames.set(c.id, c.name);
    const voice = await Promise.all(
      all.filter((c) => c.type === GUILD_VOICE).map((c) => voiceInfo(conn, { id: c.id, name: c.name, guildId, guild: g.name, guildIcon: g.icon }))
    );
    return {
      voice: voice.sort((a, b) => a.position - b.position).map(stripPosition),
      text: all.filter((c) => c.type === GUILD_TEXT || c.type === GUILD_ANNOUNCEMENT).map((c) => ({ id: c.id, name: c.name }))
    };
  }
  async function listPlaces() {
    const conn = readyConnection();
    const unique = /* @__PURE__ */ new Map();
    for (const p of [...places.favorites, ...places.recents]) unique.set(p.id, p);
    const infos = new Map((await Promise.all([...unique.values()].map((p) => voiceInfo(conn, p)))).map((i) => [i.id, stripPosition(i)]));
    return {
      favorites: places.favorites.map((p) => infos.get(p.id)),
      recents: places.recents.map((p) => infos.get(p.id))
    };
  }
  async function placeFor(conn, channelId) {
    const known = [...places.favorites, ...places.recents].find((p) => p.id === channelId);
    if (known) return known;
    const ch = await conn.request("GET_CHANNEL", { channel_id: channelId });
    if (!isSnowflake(ch?.guild_id)) throw new import_module.ModuleError((0, import_i18n3.tr)("channel not found", "salon introuvable"));
    const g = await getGuild(conn, ch.guild_id);
    return { id: ch.id, name: ch.name ?? (0, import_i18n3.tr)("channel", "salon"), guildId: ch.guild_id, guild: g.name, guildIcon: g.icon, type: ch.type };
  }
  async function setFavorite(payload) {
    const conn = readyConnection();
    const p = payload ?? {};
    if (!isSnowflake(p.channelId)) throw new import_module.ModuleError((0, import_i18n3.tr)("invalid channel", "salon invalide"));
    const isFav = places.favorites.some((f) => f.id === p.channelId);
    const value = typeof p.value === "boolean" ? p.value : !isFav;
    if (value === isFav) return null;
    if (value) {
      const { type: _type, ...place } = await placeFor(conn, p.channelId);
      places.favorites = [...places.favorites, place];
    } else {
      places.favorites = places.favorites.filter((f) => f.id !== p.channelId);
      places.quietChannels = places.quietChannels.filter((id) => id !== p.channelId);
    }
    await savePlaces();
    startWatch();
    return null;
  }
  async function setChat(payload) {
    const conn = readyConnection();
    const p = payload;
    const id = p?.channelId;
    if (id === null) {
      places.chat = null;
    } else {
      if (!isSnowflake(id)) throw new import_module.ModuleError((0, import_i18n3.tr)("invalid channel", "salon invalide"));
      const ch = await conn.request("GET_CHANNEL", { channel_id: id });
      if (ch?.type === DM || ch?.type === GROUP_DM) {
        const parsed = (ch.messages ?? []).map((m) => toMessage(m, media, void 0, state.user?.id)?.message).filter((m) => m !== void 0 && !m.system);
        parsed.sort((a, b) => a.timestamp - b.timestamp);
        const peer = dmPeer(parsed, state.user?.id);
        const known = places.dms.find((d) => d.id === id);
        const group = ch.type === GROUP_DM;
        const roster = membersOf(ch, known?.members, state.user?.id);
        const members = group && !ch.name ? groupName(roster, state.user?.id) : void 0;
        const given = typeof p?.name === "string" ? p.name.trim().slice(0, 80) : "";
        const name = ch.name || members || given || known?.name || peer?.name || (0, import_i18n3.tr)("Direct message", "Message priv\xE9");
        places.chat = { id, name, guildId: "" };
        const last = parsed[parsed.length - 1];
        rememberDm({
          id,
          name,
          icon: group ? void 0 : peer?.icon,
          lastAt: last?.timestamp ?? Date.now(),
          preview: last ? group ? `${last.author} : ${messagePreview(last)}` : messagePreview(last) : void 0,
          unread: 0,
          group,
          members: roster
        });
      } else {
        const { type, ...place } = await placeFor(conn, id);
        if (type !== void 0 && type !== GUILD_TEXT && type !== GUILD_ANNOUNCEMENT) throw new import_module.ModuleError((0, import_i18n3.tr)("not a text channel", "ce n'est pas un salon textuel"));
        places.chat = place;
        rememberGuild(place.guildId);
      }
    }
    await savePlaces();
    await updateChat(conn);
    return null;
  }
  async function moveFavorite(payload) {
    const p = payload ?? {};
    if (!isSnowflake(p.channelId) || !Number.isInteger(p.offset)) throw new import_module.ModuleError((0, import_i18n3.tr)("invalid move", "d\xE9placement invalide"));
    const next = moveById(places.favorites, p.channelId, p.offset);
    if (next === places.favorites) return null;
    places.favorites = next;
    await savePlaces();
    return null;
  }
  async function pinGuild(payload) {
    const p = payload ?? {};
    if (!isSnowflake(p.guildId)) throw new import_module.ModuleError((0, import_i18n3.tr)("invalid server", "serveur invalide"));
    const pinned = places.pinnedGuilds.includes(p.guildId);
    const value = typeof p.value === "boolean" ? p.value : !pinned;
    if (value === pinned) return null;
    if (value && places.pinnedGuilds.length >= MAX_PINNED_GUILDS) throw new import_module.ModuleError((0, import_i18n3.tr)("too many pinned servers", "trop de serveurs \xE9pingl\xE9s"));
    places.pinnedGuilds = value ? [...places.pinnedGuilds, p.guildId] : places.pinnedGuilds.filter((g) => g !== p.guildId);
    await savePlaces();
    return null;
  }
  function listDms() {
    return places.dms.map(({ members: _m, ...d }) => ({ ...d }));
  }
  function noteMembers(ch) {
    const d = places.dms.find((x) => x.id === ch.id);
    if (!d) return;
    const members = membersOf(ch, d.members, state.user?.id);
    const name = ch.type === GROUP_DM && !ch.name ? groupName(members) ?? d.name : d.name;
    if (name === d.name && JSON.stringify(members) === JSON.stringify(d.members ?? [])) return;
    places.dms = places.dms.map((x) => x.id === ch.id ? { ...x, name, members } : x);
    if (name !== d.name) {
      if (places.chat?.id === ch.id) places.chat = { ...places.chat, name };
      if (chat?.id === ch.id) chat = { ...chat, name };
      ctx.broadcast("dms-changed", null);
      scheduleBroadcast();
    }
    void writePlaces();
  }
  const miniUser = (vs) => vs.user?.id ? { id: vs.user.id, name: displayName(vs.user, vs.nick), avatar: avatarPath(vs.user.id, vs.user.avatar) } : void 0;
  async function dmCalls() {
    const conn = readyConnection();
    const out = {};
    await Promise.all(
      places.dms.slice(0, DM_CALLS_MAX).map(async (d) => {
        try {
          const ch = await conn.request("GET_CHANNEL", { channel_id: d.id }, { timeoutMs: 8e3 });
          noteMembers(ch);
          const users = (ch.voice_states ?? []).map(miniUser).filter((u) => u !== void 0);
          if (users.length) out[d.id] = users;
        } catch {
        }
      })
    );
    return out;
  }
  async function dmInfo(payload) {
    const conn = readyConnection();
    const id = payload?.channelId;
    if (!isSnowflake(id)) throw new import_module.ModuleError((0, import_i18n3.tr)("invalid conversation", "conversation invalide"));
    const ch = await conn.request("GET_CHANNEL", { channel_id: id }, { timeoutMs: 1e4 });
    if (ch.type !== DM && ch.type !== GROUP_DM) throw new import_module.ModuleError((0, import_i18n3.tr)("not a private conversation", "ce n'est pas une conversation priv\xE9e"));
    noteMembers(ch);
    const known = places.dms.find((d) => d.id === id);
    const inCall = (ch.voice_states ?? []).map(miniUser).filter((u) => u !== void 0);
    const self = state.user?.id;
    const members = [
      ...inCall.map((u) => ({ ...u, inCall: true, self: u.id === self || void 0 })),
      ...(known?.members ?? membersOf(ch, void 0, self)).filter((m) => !inCall.some((u) => u.id === m.id)).map((m) => ({ ...m, inCall: false }))
    ];
    return { id, name: known?.name ?? ch.name ?? (0, import_i18n3.tr)("Direct message", "Message priv\xE9"), group: ch.type === GROUP_DM, members, inCall: inCall.length };
  }
  function forgetDm(payload) {
    const id = payload?.channelId;
    if (!isSnowflake(id)) throw new import_module.ModuleError((0, import_i18n3.tr)("invalid conversation", "conversation invalide"));
    places.dms = places.dms.filter((d) => d.id !== id);
    ctx.broadcast("dms-changed", null);
    void writePlaces();
    return null;
  }
  async function selectVoice(channelId) {
    await readyConnection().request("SELECT_VOICE_CHANNEL", { channel_id: channelId, force: true }, { timeoutMs: 15e3 });
    return null;
  }
  function openLink(payload) {
    const p = payload ?? {};
    if (typeof p.messageId !== "string" || typeof p.url !== "string" || !messageLinks.get(p.messageId)?.has(p.url)) {
      throw new import_module.ModuleError((0, import_i18n3.tr)("unknown link", "lien inconnu"));
    }
    if (!/^https?:\/\//i.test(p.url)) throw new import_module.ModuleError((0, import_i18n3.tr)("unsupported link", "lien non pris en charge"));
    (0, import_node_child_process2.spawn)("rundll32.exe", ["url.dll,FileProtocolHandler", p.url], { detached: true, stdio: "ignore" }).unref();
    return null;
  }
  function needScope(scope, what) {
    if (!tokens?.scopes.includes(scope)) throw new import_module.ModuleError((0, import_i18n3.tr)(`${what}: first authorize the new features in the Discord tab`, `${what} : autorise d'abord les nouvelles fonctions dans l'onglet Discord`));
  }
  async function toggle(cmd) {
    const conn = readyConnection();
    needScope(cmd === "TOGGLE_VIDEO" ? "rpc.video.write" : "rpc.screenshare.write", cmd === "TOGGLE_VIDEO" ? (0, import_i18n3.tr)("Camera", "Cam\xE9ra") : (0, import_i18n3.tr)("Screen share", "Partage d'\xE9cran"));
    if (!channel) throw new import_module.ModuleError((0, import_i18n3.tr)("Join a voice channel first", "Rejoins d'abord un salon vocal"));
    const starting = cmd === "TOGGLE_VIDEO" ? !state.video : !state.screenshare;
    await conn.request(cmd, {}, { timeoutMs: 15e3 });
    if (starting) keyboard.focus().catch((err) => ctx.log.warn(`cannot show Discord: ${err.message}`));
    return null;
  }
  async function openDiscordLink(url) {
    if (!/^discord:\/\/-\/channels\/\d{15,25}\/\d{15,25}$/.test(url)) throw new import_module.ModuleError((0, import_i18n3.tr)("invalid link", "lien invalide"));
    try {
      return await keyboard.open(url);
    } catch (err) {
      ctx.log.warn(`cannot open the link in the connected Discord, left to Windows: ${err.message}`);
    }
    (0, import_node_child_process2.spawn)("rundll32.exe", ["url.dll,FileProtocolHandler", url], { detached: true, stdio: "ignore" }).unref();
  }
  async function listSounds() {
    const conn = readyConnection();
    if (!guildNames.size) await listGuilds().catch(() => []);
    const raw = await conn.request("GET_SOUNDBOARD_SOUNDS", {}, { timeoutMs: 15e3 });
    const sounds = (Array.isArray(raw) ? raw : []).map((s) => toSound(s, guildNames)).filter((s) => s !== void 0);
    const rank = (s) => s.guildId === channel?.guildId ? 0 : s.guildId === "DEFAULT" ? 1 : 2;
    return sounds.sort((a, b) => rank(a) - rank(b) || (a.guild ?? "").localeCompare(b.guild ?? "") || a.name.localeCompare(b.name));
  }
  async function playSound(payload) {
    const conn = readyConnection();
    const p = payload ?? {};
    if (typeof p.soundId !== "string" || !/^\d{1,25}$/.test(p.soundId) || typeof p.guildId !== "string" || !/^(\d{1,25}|DEFAULT)$/.test(p.guildId)) {
      throw new import_module.ModuleError((0, import_i18n3.tr)("invalid sound", "son invalide"));
    }
    if (!channel) throw new import_module.ModuleError((0, import_i18n3.tr)("Join a voice channel first", "Rejoins d'abord un salon vocal"));
    await conn.request("PLAY_SOUNDBOARD_SOUND", { guild_id: p.guildId, sound_id: p.soundId });
    return null;
  }
  async function answer(payload) {
    const id = payload?.channelId;
    if (!isSnowflake(id)) throw new import_module.ModuleError((0, import_i18n3.tr)("invalid call", "appel invalide"));
    stopRinging();
    await selectVoice(id);
    return null;
  }
  async function openInDiscord(payload) {
    const id = payload?.channelId;
    if (!isSnowflake(id)) throw new import_module.ModuleError((0, import_i18n3.tr)("invalid channel", "salon invalide"));
    await showChannelInDiscord(readyConnection(), id);
    keyboard.focus().catch((err) => ctx.log.warn(`cannot show Discord: ${err.message}`));
    return null;
  }
  async function showChannelInDiscord(conn, id) {
    try {
      await conn.request("SELECT_TEXT_CHANNEL", { channel_id: id, timeout: 5 }, { timeoutMs: 1e4 });
      await new Promise((r) => setTimeout(r, 250));
    } catch (err) {
      if (!/text channel/i.test(err.message)) throw err;
      const ch = await conn.request("GET_CHANNEL", { channel_id: id }, { timeoutMs: 1e4 });
      if (!isSnowflake(ch?.guild_id)) throw err;
      await openDiscordLink(`discord://-/channels/${ch.guild_id}/${id}`);
      await new Promise((r) => setTimeout(r, 900));
    }
  }
  let sending = Promise.resolve();
  function sendMessage(payload) {
    const conn = readyConnection();
    const p = payload ?? {};
    if (!isSnowflake(p.channelId)) throw new import_module.ModuleError((0, import_i18n3.tr)("invalid channel", "salon invalide"));
    const text = cleanOutgoing(p.text);
    if (!text) throw new import_module.ModuleError((0, import_i18n3.tr)("empty message", "message vide"));
    const job = sending.then(async () => {
      await keyboard.remember().catch(() => {
      });
      await showChannelInDiscord(conn, p.channelId);
      await keyboard.send(text);
      ctx.log.info(`message sent to ${p.channelId} (${text.length} chars)`);
    });
    sending = job.catch(() => {
    });
    return job.then(() => null);
  }
  async function cachedImage(res, file, url) {
    let data = await import_promises2.default.readFile(file).catch(() => void 0);
    if (!data) {
      try {
        const r = await fetch(url, { signal: AbortSignal.timeout(8e3) });
        if (r.ok) {
          data = Buffer.from(await r.arrayBuffer());
          await import_promises2.default.mkdir(imageDir, { recursive: true });
          await import_promises2.default.writeFile(file, data);
        }
      } catch (err) {
        ctx.log.warn(`image download failed: ${err.message}`);
      }
    }
    if (!data) {
      res.writeHead(404);
      res.end();
    } else {
      res.writeHead(200, { "Content-Type": "image/png", "Cache-Control": "max-age=86400" });
      res.end(data);
    }
  }
  return {
    info: { id: DISCORD_ID, name: "Discord", version: "0.4.0" },
    async start(context) {
      ctx = context;
      configPath = import_node_path2.default.join(ctx.dir, "discord.json");
      tokensPath = import_node_path2.default.join(ctx.dir, "tokens.json");
      placesPath = import_node_path2.default.join(ctx.dir, "channels.json");
      imageDir = import_node_path2.default.join(ctx.dir, "images");
      if (!import_node_fs.default.existsSync(configPath)) {
        await import_promises2.default.writeFile(configPath, JSON.stringify(defaultDiscordConfig(), null, 2) + "\n", "utf8");
        ctx.log.info(`created ${configPath}`);
      }
      writePlaces = createSaver(
        placesPath,
        () => JSON.stringify(places, null, 2),
        (err) => ctx.log.warn(`cannot write ${placesPath}: ${err.message}`)
      );
      await loadPlaces();
      const profilesPath = import_node_path2.default.join(ctx.dir, "volume-profiles.json");
      writeProfiles = createSaver(
        profilesPath,
        () => JSON.stringify(profiles, null, 2),
        (err) => ctx.log.warn(`cannot write ${profilesPath}: ${err.message}`)
      );
      const saved = await import_promises2.default.readFile(profilesPath, "utf8").catch(() => void 0);
      if (saved !== void 0) {
        try {
          profiles = parseProfiles(JSON.parse(saved));
        } catch (err) {
          ctx.log.warn(`volume-profiles.json: ${err.message}; kept as ${profilesPath}.broken`);
          await import_promises2.default.rename(profilesPath, `${profilesPath}.broken`).catch(() => {
          });
        }
      }
      await loadConfig();
      void connect();
      watcher = import_node_fs.default.watch(import_node_path2.default.dirname(configPath), (_event, file) => {
        if (file !== "discord.json") return;
        clearTimeout(reloadTimer);
        reloadTimer = setTimeout(async () => {
          if (!await loadConfig()) return;
          ctx.log.info("discord.json changed, reconnecting");
          disconnect();
          void connect();
        }, 300);
      });
    },
    stop() {
      stopped = true;
      watcher?.close();
      clearTimeout(reloadTimer);
      clearTimeout(broadcastTimer);
      clearTimeout(ringTimer);
      clearTimeout(ringCheck);
      clearTimeout(watchTimer);
      keyboard.close();
      disconnect();
    },
    async handle(action, payload) {
      switch (action) {
        case "state":
          return snapshot();
        case "authorize": {
          if (!config) throw new import_module.ModuleError((0, import_i18n3.tr)("Set up discord.json first", "Configure d'abord discord.json"));
          if (!ipc) throw new import_module.ModuleError((0, import_i18n3.tr)("Discord is not running", "Discord n'est pas lanc\xE9"));
          if (state.status === "authorizing") return null;
          if (state.status === "ready" && !state.missingScopes) return null;
          const conn = ipc;
          const again = state.status === "ready";
          const force = again || !!tokens;
          login(conn, true, force).catch((err) => {
            if (ipc !== conn) return;
            ctx.log.warn(`authorization failed: ${err.message}`);
            if (again) return set({ status: "ready", message: void 0 });
            const denied = err instanceof RpcError && err.code > 0;
            const wrong = configProblem(err instanceof OAuthError ? err.error : "", err.message);
            set({ status: "unauthorized", message: wrong ? wrong : denied ? (0, import_i18n3.tr)("Authorization denied in Discord.", "Autorisation refus\xE9e dans Discord.") : err.message });
          });
          return null;
        }
        case "mute":
          return setVoice("mute", payload);
        case "deafen":
          return setVoice("deaf", payload);
        case "audio":
          return setAudio(payload);
        case "user":
          return setUser(payload);
        case "volume-profiles":
          return profiles;
        case "save-volume-profile":
          return saveProfile(payload);
        case "apply-volume-profile":
          return applyProfile(payload);
        case "delete-volume-profile":
          return deleteProfile(payload);
        case "leave":
          return selectVoice(null);
        case "join": {
          const channelId = payload?.channelId;
          if (!isSnowflake(channelId)) throw new import_module.ModuleError((0, import_i18n3.tr)("invalid channel", "salon invalide"));
          return selectVoice(channelId);
        }
        case "guilds":
          return listGuilds();
        case "channels":
          return listChannels(payload);
        case "places":
          return listPlaces();
        case "favorite":
          return setFavorite(payload);
        case "move-favorite":
          return moveFavorite(payload);
        case "chat":
          return setChat(payload);
        case "messages":
          return messages;
        case "open-link":
          return openLink(payload);
        case "video":
          return toggle("TOGGLE_VIDEO");
        case "screenshare":
          return toggle("TOGGLE_SCREENSHARE");
        case "sounds":
          return listSounds();
        case "play-sound":
          return playSound(payload);
        case "notifications":
          return notifications;
        case "notifications-read":
          unreadIds.clear();
          set({ unread: 0 });
          return null;
        case "seen":
          return markSeen(payload);
        case "clear-notifications":
          return clearNotifications(payload);
        case "friends":
          return friendList();
        case "friend":
          return setFriend(payload);
        case "people":
          return listPeople(payload);
        case "channel-alert":
          return setChannelAlert(payload);
        case "answer":
          return answer(payload);
        case "ignore-call":
          return declineCall();
        case "open-in-discord":
          return openInDiscord(payload);
        case "send":
          return sendMessage(payload);
        case "pin-guild":
          return pinGuild(payload);
        case "dms":
          return listDms();
        case "forget-dm":
          return forgetDm(payload);
        case "dm-calls":
          return dmCalls();
        case "dm-info":
          return dmInfo(payload);
        default:
          throw new import_module.ModuleError(`unknown action "${action}"`);
      }
    },
    async http(subPath, _req, res) {
      const img = IMAGE_ROUTE_RE.exec(subPath);
      if (img) {
        const [, kind, id, hash] = img;
        await cachedImage(res, import_node_path2.default.join(imageDir, `${kind}-${id}-${hash}.png`), `${CDN}/${kind}/${id}/${hash}.png?size=128`);
        return true;
      }
      const emoji = EMOJI_ROUTE_RE.exec(subPath);
      if (emoji) {
        await cachedImage(res, import_node_path2.default.join(imageDir, `emoji-${emoji[1]}.png`), `${CDN}/emojis/${emoji[1]}.png?size=64`);
        return true;
      }
      const m = MEDIA_ROUTE_RE.exec(subPath);
      if (!m) return false;
      const url = media.get(m[1]);
      if (!url) {
        res.writeHead(404);
        res.end();
        return true;
      }
      try {
        const r = await fetch(url, { signal: AbortSignal.timeout(15e3) });
        const type = r.headers.get("content-type") ?? "application/octet-stream";
        if (r.status === 404 || r.status === 403) {
          res.writeHead(404);
          res.end();
          return true;
        }
        if (!r.ok || !/^(image|video)\//.test(type)) throw new Error(`HTTP ${r.status} ${type}`);
        res.writeHead(200, { "Content-Type": type, "Cache-Control": "max-age=3600" });
        res.end(Buffer.from(await r.arrayBuffer()));
      } catch (err) {
        ctx.log.warn(`media proxy failed: ${err.message}`);
        res.writeHead(502);
        res.end();
      }
      return true;
    }
  };
}
