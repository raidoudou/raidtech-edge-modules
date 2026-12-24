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

// hub-lib:x:\dev\raidtech edge\apps\hub\src\module.ts
var require_module = __commonJS({
  "hub-lib:x:\\dev\\raidtech edge\\apps\\hub\\src\\module.ts"(exports2, module2) {
    module2.exports = globalThis.RaidtechEdgeHub.module;
  }
});

// hub-lib:x:\dev\raidtech edge\apps\hub\src\i18n.ts
var require_i18n = __commonJS({
  "hub-lib:x:\\dev\\raidtech edge\\apps\\hub\\src\\i18n.ts"(exports2, module2) {
    module2.exports = globalThis.RaidtechEdgeHub.i18n;
  }
});

// modules/jellyfin-mpv/hub.ts
var hub_exports = {};
__export(hub_exports, {
  createShim: () => createShim,
  default: () => hub_default
});
module.exports = __toCommonJS(hub_exports);
var import_module = __toESM(require_module(), 1);
var import_i18n = __toESM(require_i18n(), 1);

// modules/jellyfin-mpv/ipc.ts
var import_node_net = __toESM(require("node:net"), 1);
var OBSERVED = ["idle-active", "speed", "sub-delay", "audio-delay", "sub-scale", "chapter", "chapter-list", "width", "height", "video-format", "hwdec-current"];
var MAX_LINE = 1e6;
var number = (v, otherwise) => typeof v === "number" && Number.isFinite(v) ? v : otherwise;
var round = (v, step) => Math.round(v / step) * step;
function toState(p) {
  const list = Array.isArray(p["chapter-list"]) ? p["chapter-list"] : [];
  const chapter = number(p.chapter, -1);
  const codec = typeof p["video-format"] === "string" ? p["video-format"] : "";
  const hwdec = typeof p["hwdec-current"] === "string" && p["hwdec-current"] !== "no" ? p["hwdec-current"] : "";
  return {
    idle: p["idle-active"] === true,
    speed: round(number(p.speed, 1), 0.01),
    subDelay: Math.round(number(p["sub-delay"], 0) * 1e3),
    audioDelay: Math.round(number(p["audio-delay"], 0) * 1e3),
    subScale: round(number(p["sub-scale"], 1), 0.01),
    chapter: chapter >= 0 ? chapter : void 0,
    chapters: list.map((c, n) => ({ title: typeof c?.title === "string" && c.title ? c.title : `${n + 1}`, at: Math.round(number(c?.time, 0) * 1e3) })),
    video: [p.width && p.height ? `${p.width} \xD7 ${p.height}` : "", codec, hwdec].filter(Boolean).join(" \xB7 ") || void 0
  };
}
function toCommands(action, value) {
  const within = (min, max) => typeof value === "number" && Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : void 0;
  const set = (name, v) => v === void 0 ? void 0 : [["set_property", name, v]];
  switch (action) {
    case "speed":
      return set("speed", within(0.25, 4));
    case "sub-delay":
    case "audio-delay": {
      const v = within(-6e4, 6e4);
      return set(action, v === void 0 ? void 0 : v / 1e3);
    }
    case "sub-scale":
      return set("sub-scale", within(0.3, 3));
    case "chapter": {
      const v = within(0, 1e4);
      return v === void 0 || !Number.isInteger(v) ? void 0 : set("chapter", v);
    }
    case "frame-step":
    case "frame-back-step":
      return [[action]];
    case "stats":
      return [["script-binding", "stats/display-stats-toggle"]];
    case "reset":
      return [
        ["set_property", "speed", 1],
        ["set_property", "sub-delay", 0],
        ["set_property", "audio-delay", 0],
        ["set_property", "sub-scale", 1]
      ];
    default:
      return void 0;
  }
}
function connectMpv(pipe, onChange, onClose) {
  return new Promise((resolve, reject) => {
    const socket = import_node_net.default.connect(pipe);
    const props = {};
    const waiting = /* @__PURE__ */ new Map();
    let next = 1;
    let rest = "";
    let open = false;
    let told;
    const end = () => {
      clearTimeout(told);
      for (const w of waiting.values()) {
        clearTimeout(w.timer);
        w.reject(new Error("mpv closed"));
      }
      waiting.clear();
    };
    const tell = () => {
      told ??= setTimeout(() => {
        told = void 0;
        onChange(toState(props));
      }, 60);
    };
    const line = (text) => {
      let m;
      try {
        m = JSON.parse(text);
      } catch {
        return;
      }
      if (m.event === "property-change" && OBSERVED.includes(m.name ?? "")) {
        props[m.name] = m.data;
        tell();
      } else if (!m.event && typeof m.request_id === "number") {
        const w = waiting.get(m.request_id);
        if (!w) return;
        waiting.delete(m.request_id);
        clearTimeout(w.timer);
        if (m.error === "success") w.resolve();
        else w.reject(new Error(m.error ?? "mpv error"));
      }
    };
    const send = (command) => new Promise((ok, no) => {
      const id = next++;
      const timer = setTimeout(() => {
        waiting.delete(id);
        no(new Error("mpv does not answer"));
      }, 3e3);
      waiting.set(id, { resolve: ok, reject: no, timer });
      socket.write(`${JSON.stringify({ command, request_id: id })}
`);
    });
    socket.on("connect", () => {
      open = true;
      OBSERVED.forEach((name, n) => void send(["observe_property", n + 1, name]).catch(() => {
      }));
      resolve({
        send,
        close: () => socket.destroy()
      });
    });
    socket.on("data", (d) => {
      rest += d.toString("utf8");
      const lines = rest.split("\n");
      rest = lines.pop() ?? "";
      if (rest.length > MAX_LINE) return void socket.destroy();
      lines.forEach((l) => l.trim() && line(l));
    });
    socket.on("error", (e) => {
      if (!open) reject(e);
    });
    socket.on("close", () => {
      end();
      if (open) onClose();
    });
  });
}

// modules/jellyfin-mpv/shim.ts
var import_node_child_process = require("node:child_process");
var import_node_fs = __toESM(require("node:fs"), 1);
var import_node_net2 = __toESM(require("node:net"), 1);
var import_node_path = __toESM(require("node:path"), 1);
var PIPE = "\\\\.\\pipe\\raidtech-jellyfin-mpv";
var SVP_PIPE = "\\\\.\\pipe\\mpvpipe";
var NOTE = "# Raidtech Edge: direct link with the Xeneon (speed, delays, chapters)";
var LINE = `input-ipc-server=${PIPE}`;
var shimDir = () => process.env.RAIDTECH_SHIM_DIR || import_node_path.default.join(process.env.APPDATA ?? "", "jellyfin-mpv-shim");
function readConf(dir) {
  let c = {};
  try {
    const v = JSON.parse(import_node_fs.default.readFileSync(import_node_path.default.join(dir, "conf.json"), "utf8"));
    if (v && typeof v === "object") c = v;
  } catch {
  }
  const text = (v) => typeof v === "string" && v ? v : void 0;
  return { deviceId: text(c.client_uuid), name: text(c.player_name), svp: c.svp_enable === true, external: c.mpv_ext === true };
}
function readLock(dir) {
  try {
    const [port, token] = import_node_fs.default.readFileSync(import_node_path.default.join(dir, "instance.lock"), "utf8").split(/\r?\n/);
    const n = Number(port);
    return Number.isInteger(n) && n > 0 && n < 65536 && token && /^[\w-]+$/.test(token) ? { port: n, token } : void 0;
  } catch {
    return void 0;
  }
}
function talk(port, text, timeoutMs = 1500) {
  return new Promise((resolve) => {
    let got = "";
    let open = false;
    const socket = import_node_net2.default.connect({ host: "127.0.0.1", port });
    const end = () => {
      clearTimeout(timer);
      socket.destroy();
      resolve(open ? got : void 0);
    };
    const timer = setTimeout(end, timeoutMs);
    socket.on("connect", () => {
      open = true;
      if (text) socket.write(text);
      else end();
    });
    socket.on("data", (d) => {
      got += d.toString("utf8");
      if (got.includes("\n") || got.length > 1e3) end();
    });
    socket.on("error", end);
    socket.on("close", end);
  });
}
async function isRunning(dir) {
  const lock = readLock(dir);
  return !!lock && await talk(lock.port, "") !== void 0;
}
async function signal(dir, what) {
  const lock = readLock(dir);
  if (!lock) return false;
  const said = await talk(lock.port, `JMS1${lock.token}${what === "stop" ? " STOP" : ""}
`);
  return !!said?.startsWith("JMS1");
}
var run = (file, args) => new Promise((resolve) => (0, import_node_child_process.execFile)(file, args, { windowsHide: true, timeout: 5e3 }, (e, out) => resolve(e ? "" : out)));
var UNINSTALL = "Microsoft\\Windows\\CurrentVersion\\Uninstall\\{898D84F4-BAD5-4014-B224-6536BFAE0A31}_is1";
async function findExe() {
  if (process.platform !== "win32") return void 0;
  for (const root of ["HKLM\\SOFTWARE", "HKLM\\SOFTWARE\\WOW6432Node", "HKCU\\SOFTWARE"]) {
    const out = await run("reg.exe", ["query", `${root}\\${UNINSTALL}`, "/v", "InstallLocation"]);
    const folder = /InstallLocation\s+REG_SZ\s+(.+)/.exec(out)?.[1]?.trim();
    const exe = folder && import_node_path.default.join(folder, "run.exe");
    if (exe && import_node_fs.default.existsSync(exe)) return exe;
  }
  const found = (await run("where.exe", ["jellyfin-mpv-shim.exe"])).split(/\r?\n/)[0]?.trim();
  return found && import_node_fs.default.existsSync(found) ? found : void 0;
}
function startExe(exe) {
  return new Promise((resolve, reject) => {
    const child = (0, import_node_child_process.spawn)(exe, [], { cwd: import_node_path.default.dirname(exe), detached: true, stdio: "ignore" });
    child.once("error", reject);
    child.once("spawn", () => {
      child.unref();
      resolve();
    });
  });
}
function readPipe(conf) {
  let pipe;
  for (const raw of conf.replace(/^\ufeff/, "").split(/\r?\n/)) {
    const line = raw.trim();
    if (line.startsWith("[")) break;
    const m = /^(?:--)?input-ipc-server\s*=\s*(.*)$/.exec(line);
    if (m) pipe = m[1].replace(/\s+#.*$/, "").replace(/^(["'])(.*)\1$/, "$2").trim() || void 0;
  }
  return pipe;
}
function addLine(conf) {
  const eol = conf.includes("\r\n") ? "\r\n" : "\n";
  const bom = conf.startsWith("\uFEFF") ? "\uFEFF" : "";
  return `${bom}${NOTE}${eol}${LINE}${eol}${conf.slice(bom.length)}`;
}
var removeLine = (conf) => {
  const eol = conf.includes("\r\n") ? "\r\n" : "\n";
  const bom = conf.startsWith("\uFEFF") ? "\uFEFF" : "";
  return bom + conf.slice(bom.length).split(eol).filter((l) => l.trim() !== NOTE && l.trim() !== LINE).join(eol);
};
var confFile = (dir) => import_node_path.default.join(dir, "mpv.conf");
var readMpvConf = (dir) => {
  try {
    return import_node_fs.default.readFileSync(confFile(dir), "utf8");
  } catch (e) {
    if (e.code === "ENOENT") return "";
    throw e;
  }
};
function pipeOf(dir, conf) {
  if (conf.external) return void 0;
  if (conf.svp) return SVP_PIPE;
  try {
    return readPipe(readMpvConf(dir));
  } catch {
    return void 0;
  }
}
function setLink(dir, on) {
  const text = readMpvConf(dir);
  if (on && readPipe(text)) return;
  const next = on ? addLine(text) : removeLine(text);
  if (next === text) return;
  const file = confFile(dir);
  const backup = `${file}.raidtech-backup`;
  if (on && text && !import_node_fs.default.existsSync(backup)) import_node_fs.default.copyFileSync(file, backup);
  import_node_fs.default.writeFileSync(`${file}.raidtech-tmp`, next);
  import_node_fs.default.renameSync(`${file}.raidtech-tmp`, file);
}

// modules/jellyfin-mpv/types.ts
var MPV_ID = "jellyfin-mpv";

// modules/jellyfin-mpv/hub.ts
var POLL_MS = 3e3;
var STARTING_MS = 3e4;
function createShim(overrides = {}) {
  const deps = { dir: shimDir(), findExe, startExe, ...overrides };
  let ctx;
  let exe;
  let running = false;
  let startingUntil = 0;
  let restart = false;
  let ipc;
  let mpv;
  let timer;
  let looking;
  let stopped = true;
  let sent = "";
  const state = () => {
    const conf = readConf(deps.dir);
    const pipe = pipeOf(deps.dir, conf);
    return {
      installed: !!exe || running,
      phase: running ? "running" : Date.now() < startingUntil ? "starting" : "stopped",
      deviceId: conf.deviceId,
      name: conf.name,
      link: conf.external ? "external" : !pipe ? "off" : ipc ? "on" : "waiting",
      ours: pipe === PIPE,
      restart: restart && running && !ipc,
      mpv: ipc ? mpv : void 0
    };
  };
  function push() {
    const s = state();
    const text = JSON.stringify(s);
    if (text === sent) return;
    sent = text;
    ctx.broadcast("state", s);
  }
  async function connect() {
    const pipe = pipeOf(deps.dir, readConf(deps.dir));
    if (ipc || !pipe) return;
    try {
      const link = await connectMpv(
        pipe,
        (s) => {
          mpv = s;
          push();
        },
        () => {
          ipc = void 0;
          mpv = void 0;
          if (!stopped) push();
        }
      );
      if (stopped) return link.close();
      ipc = link;
      restart = false;
    } catch {
    }
  }
  function disconnect() {
    ipc?.close();
    ipc = void 0;
    mpv = void 0;
  }
  function look() {
    looking ??= (async () => {
      const was = running;
      running = await isRunning(deps.dir);
      if (running) startingUntil = 0;
      if (was && !running) restart = false;
      if (!running && !exe) exe = await deps.findExe();
      if (running) await connect();
    })().finally(() => {
      looking = void 0;
      push();
      schedule();
    });
    return looking;
  }
  function schedule() {
    clearTimeout(timer);
    if (stopped || ctx.clientCount() <= 0) return;
    timer = setTimeout(() => void look(), startingUntil > Date.now() ? 1e3 : POLL_MS);
    timer.unref?.();
  }
  return {
    info: { id: MPV_ID, name: "MPV Shim", version: "1.0.0" },
    start(context) {
      ctx = context;
      stopped = false;
      void look();
    },
    stop() {
      stopped = true;
      clearTimeout(timer);
      disconnect();
    },
    onClientsChanged(count) {
      if (count > 0) return void look();
      clearTimeout(timer);
      disconnect();
    },
    async handle(action, payload) {
      const p = typeof payload === "object" && payload !== null && !Array.isArray(payload) ? payload : {};
      switch (action) {
        case "state":
          return state();
        case "start": {
          await look();
          if (running) return state();
          exe ??= await deps.findExe();
          if (!exe) throw new import_module.ModuleError((0, import_i18n.tr)("Jellyfin MPV Shim is not installed on this PC", "Jellyfin MPV Shim n'est pas install\xE9 sur ce PC"));
          try {
            await deps.startExe(exe);
          } catch (e) {
            ctx.log.warn(`start: ${e.message}`);
            exe = void 0;
            throw new import_module.ModuleError((0, import_i18n.tr)("MPV Shim did not start", "MPV Shim n'a pas d\xE9marr\xE9"));
          }
          startingUntil = Date.now() + STARTING_MS;
          push();
          schedule();
          return state();
        }
        case "show":
        case "stop": {
          if (!await signal(deps.dir, action)) throw new import_module.ModuleError((0, import_i18n.tr)("MPV Shim does not answer", "MPV Shim ne r\xE9pond pas"));
          if (action === "stop") {
            startingUntil = 0;
            clearTimeout(timer);
            timer = setTimeout(() => void look(), 1e3);
            timer.unref?.();
          }
          return state();
        }
        case "link": {
          if (typeof p.on !== "boolean") throw new import_module.ModuleError((0, import_i18n.tr)("Invalid request", "Requ\xEAte invalide"));
          const conf = readConf(deps.dir);
          if (conf.external) throw new import_module.ModuleError((0, import_i18n.tr)("MPV Shim uses a separate mpv: its link is already taken", "MPV Shim utilise un mpv s\xE9par\xE9 : sa liaison est d\xE9j\xE0 prise"));
          try {
            setLink(deps.dir, p.on);
          } catch (e) {
            ctx.log.warn(`mpv.conf: ${e.message}`);
            throw new import_module.ModuleError((0, import_i18n.tr)("mpv.conf cannot be changed", "Impossible de modifier mpv.conf"));
          }
          ctx.log.info(p.on ? "direct link added to mpv.conf" : "direct link removed from mpv.conf");
          if (!p.on) disconnect();
          restart = p.on && running;
          await look();
          return state();
        }
        case "mpv": {
          const commands = toCommands(p.action, p.value);
          if (!commands) throw new import_module.ModuleError((0, import_i18n.tr)("Invalid request", "Requ\xEAte invalide"));
          if (!ipc) throw new import_module.ModuleError((0, import_i18n.tr)("mpv is not open", "mpv n'est pas ouvert"));
          try {
            for (const c of commands) await ipc.send(c);
          } catch (e) {
            ctx.log.warn(`mpv ${String(p.action)}: ${e.message}`);
            throw new import_module.ModuleError((0, import_i18n.tr)("mpv refused", "mpv a refus\xE9"));
          }
          return null;
        }
        default:
          throw new import_module.ModuleError((0, import_i18n.tr)(`unknown action "${action}"`, `action inconnue \xAB ${action} \xBB`));
      }
    }
  };
}
var hub_default = () => createShim();
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  createShim
});
