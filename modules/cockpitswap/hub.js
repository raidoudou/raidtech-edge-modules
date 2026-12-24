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

// hub-lib:x:\dev\raidtech edge\.claude\worktrees\window-edge-009aa2\apps\hub\src\i18n.ts
var require_i18n = __commonJS({
  "hub-lib:x:\\dev\\raidtech edge\\.claude\\worktrees\\window-edge-009aa2\\apps\\hub\\src\\i18n.ts"(exports2, module2) {
    module2.exports = globalThis.RaidtechEdgeHub.i18n;
  }
});

// hub-lib:x:\dev\raidtech edge\.claude\worktrees\window-edge-009aa2\apps\hub\src\module.ts
var require_module = __commonJS({
  "hub-lib:x:\\dev\\raidtech edge\\.claude\\worktrees\\window-edge-009aa2\\apps\\hub\\src\\module.ts"(exports2, module2) {
    module2.exports = globalThis.RaidtechEdgeHub.module;
  }
});

// modules/cockpitswap/hub.ts
var hub_exports = {};
__export(hub_exports, {
  createCockpitSwapModule: () => createCockpitSwapModule,
  default: () => hub_default,
  realDeps: () => realDeps
});
module.exports = __toCommonJS(hub_exports);
var import_node_child_process = require("node:child_process");
var import_node_fs2 = __toESM(require("node:fs"), 1);
var import_node_path2 = __toESM(require("node:path"), 1);
var import_i18n = __toESM(require_i18n(), 1);
var import_module = __toESM(require_module(), 1);

// modules/cockpitswap/spooner.ts
var import_node_fs = __toESM(require("node:fs"), 1);
var import_node_os = __toESM(require("node:os"), 1);
var import_node_path = __toESM(require("node:path"), 1);
var EXE = "SpoonerSystems.exe";
var SITE = "https://systems.citizenspooner.com";
function appRoot(exe) {
  return import_node_path.default.dirname(import_node_path.default.dirname(exe));
}
function isSpoonerExe(p, exists = import_node_fs.default.existsSync) {
  return typeof p === "string" && import_node_path.default.isAbsolute(p) && import_node_path.default.basename(p).toLowerCase() === EXE.toLowerCase() && exists(p);
}
function searchRoots(home = import_node_os.default.homedir()) {
  return ["Documents", "Downloads", "Desktop", import_node_path.default.join("OneDrive", "Documents"), import_node_path.default.join("OneDrive", "Desktop")].map((d) => import_node_path.default.join(home, d)).concat([home, "C:\\Games", "D:\\Games"]);
}
var realFs = {
  exists: import_node_fs.default.existsSync,
  dirs(dir) {
    try {
      return import_node_fs.default.readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
    } catch {
      return [];
    }
  }
};
function findSpooner(roots, f = realFs) {
  const hit = (dir) => {
    const exe = import_node_path.default.join(dir, "bin", EXE);
    return f.exists(exe) ? exe : void 0;
  };
  for (const root of roots) {
    for (const a of f.dirs(root)) {
      if (/^(\.|\$|node_modules$|AppData$)/i.test(a)) continue;
      const one = import_node_path.default.join(root, a);
      const found = hit(one) ?? (/spooner/i.test(a) ? f.dirs(one).map((b) => hit(import_node_path.default.join(one, b))).find(Boolean) : void 0);
      if (found) return found;
    }
  }
  return void 0;
}
function readWindowMode(exe, read = (p) => import_node_fs.default.readFileSync(p, "utf8")) {
  try {
    const mode = JSON.parse(read(import_node_path.default.join(appRoot(exe), "data", "window.json")))?.mode;
    return mode === "edge" || mode === "window" || mode === "auto" ? mode : void 0;
  } catch {
    return void 0;
  }
}
function listsSpooner(tasklistCsv) {
  return tasklistCsv.split(/\r?\n/).some((l) => l.toLowerCase().startsWith(`"${EXE.toLowerCase()}"`));
}

// modules/cockpitswap/types.ts
var COCKPITSWAP_ID = "cockpitswap";

// modules/cockpitswap/hub.ts
var POLL_MS = 3e3;
var START_WAIT_MS = 3e4;
var SETTLE_MS = 1500;
var WINDOW_WAIT_MS = 15e3;
function run(file, args, ms = 8e3) {
  return new Promise(
    (resolve, reject) => (0, import_node_child_process.execFile)(file, args, { windowsHide: true, timeout: ms }, (err, out) => err ? reject(err) : resolve(String(out)))
  );
}
var PICK = `Add-Type -AssemblyName System.Windows.Forms
$owner = New-Object System.Windows.Forms.Form -Property @{ TopMost = $true; ShowInTaskbar = $false; Opacity = 0 }
$owner.Show(); $owner.Activate()
$d = New-Object System.Windows.Forms.OpenFileDialog -Property @{ Filter = 'SpoonerSystems.exe|SpoonerSystems.exe'; Title = 'Spooner Systems: bin\\SpoonerSystems.exe' }
if ($d.ShowDialog($owner) -eq 'OK') { [Console]::Out.Write($d.FileName) }
$owner.Close()`;
var realDeps = {
  screen: () => globalThis.RaidtechEdgeHub?.screen,
  windows: () => globalThis.RaidtechEdgeHub?.windows,
  async running() {
    return listsSpooner(await run("tasklist.exe", ["/FI", "IMAGENAME eq SpoonerSystems.exe", "/FO", "CSV", "/NH"]));
  },
  async runningPath() {
    try {
      const out = await run("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", "(Get-Process SpoonerSystems -ErrorAction Stop | Select-Object -First 1).Path"]);
      return out.trim() || void 0;
    } catch {
      return void 0;
    }
  },
  find: () => findSpooner(searchRoots()),
  exists: import_node_fs2.default.existsSync,
  readMode: (exe) => readWindowMode(exe),
  launch(exe) {
    const child = (0, import_node_child_process.spawn)(exe, [], { cwd: appRoot(exe), detached: true, stdio: "ignore", windowsHide: false });
    child.on("error", () => {
    });
    child.unref();
  },
  openSite() {
    const child = (0, import_node_child_process.spawn)("rundll32.exe", ["url.dll,FileProtocolHandler", SITE], { detached: true, stdio: "ignore", windowsHide: true });
    child.on("error", () => {
    });
    child.unref();
  },
  async pick() {
    try {
      const out = await run("powershell.exe", ["-NoProfile", "-NonInteractive", "-STA", "-Command", PICK], 10 * 6e4);
      return out.trim() || void 0;
    } catch {
      return void 0;
    }
  },
  wait: (ms) => new Promise((r) => setTimeout(r, ms)),
  now: Date.now
};
function createCockpitSwapModule(deps = realDeps) {
  let ctx;
  let exe;
  let running = false;
  let starting = false;
  let clients = 0;
  let timer;
  const unsubscribe = [];
  let missed = 0;
  const file = () => ctx ? import_node_path2.default.join(ctx.dir, "cockpitswap.json") : "";
  const save = () => {
    if (!ctx) return;
    import_node_fs2.default.mkdirSync(ctx.dir, { recursive: true });
    import_node_fs2.default.writeFileSync(file(), JSON.stringify(exe ? { exe } : {}));
  };
  const load = () => {
    try {
      const saved = JSON.parse(import_node_fs2.default.readFileSync(file(), "utf8"))?.exe;
      if (isSpoonerExe(saved, deps.exists)) exe = saved;
    } catch {
    }
  };
  const aside = () => {
    const s = deps.screen()?.state();
    return !!s?.aside && s.owner === COCKPITSWAP_ID;
  };
  const canPlace = () => !!deps.windows()?.available();
  const state = () => ({
    screen: !!deps.screen()?.available(),
    found: !!exe,
    ...exe ? { folder: import_node_path2.default.basename(appRoot(exe)) } : {},
    running,
    ...exe ? { mode: deps.readMode(exe) } : {},
    canPlace: canPlace(),
    placed: deps.windows()?.state().owner === COCKPITSWAP_ID,
    aside: aside(),
    starting
  });
  const push = () => ctx?.broadcast("state", state());
  const locate = async () => {
    if (exe && deps.exists(exe)) return;
    exe = void 0;
    const live = running ? await deps.runningPath() : void 0;
    const found = isSpoonerExe(live, deps.exists) ? live : deps.find();
    if (found) {
      exe = found;
      ctx?.log.info(`Spooner Systems found: ${found}`);
      save();
    }
  };
  const poll = async () => {
    let now;
    try {
      now = await deps.running();
    } catch {
      return;
    }
    const changed = now !== running;
    running = now;
    if (!now && aside() && !starting) {
      if (++missed >= 2) {
        ctx?.log.info("Spooner Systems closed: the hub's window comes back");
        deps.screen()?.comeBack(COCKPITSWAP_ID);
      }
    } else missed = 0;
    if (changed) {
      if (now && !exe) await locate();
      push();
    }
  };
  const schedule = () => {
    const want = clients > 0 || aside();
    if (want && !timer) {
      timer = setInterval(() => void poll(), POLL_MS);
      void poll();
    } else if (!want && timer) {
      clearInterval(timer);
      timer = void 0;
    }
  };
  const placeWindow = async (windows, from) => {
    if (windows.show(COCKPITSWAP_ID)) return;
    const until = deps.now() + WINDOW_WAIT_MS;
    for (; ; ) {
      const mine = (await windows.list()).find((w) => w.exe?.toLowerCase() === from.toLowerCase());
      if (mine) return void await windows.send(COCKPITSWAP_ID, mine.id);
      if (deps.now() >= until)
        throw new import_module.ModuleError((0, import_i18n.tr)("The window of Spooner Systems did not open.", "La fen\xEAtre de Spooner Systems ne s'est pas ouverte."));
      await deps.wait(500);
    }
  };
  const swap = async () => {
    const screen = deps.screen();
    if (!screen?.available())
      throw new import_module.ModuleError(
        (0, import_i18n.tr)(
          "Only with the hub's own window on the Xeneon (tray menu: Show on the XENEON EDGE), not in iCUE.",
          "Seulement avec la fen\xEAtre du hub sur le Xeneon (menu de l'ic\xF4ne : Afficher sur le XENEON EDGE), pas dans iCUE."
        )
      );
    await locate();
    if (!exe)
      throw new import_module.ModuleError((0, import_i18n.tr)("Spooner Systems is not on this PC yet.", "Spooner Systems n'est pas encore sur ce PC."));
    const floating = deps.readMode(exe) === "window";
    const windows = floating && canPlace() ? deps.windows() : void 0;
    if (floating && !windows)
      throw new import_module.ModuleError(
        (0, import_i18n.tr)(
          "Spooner Systems is set to a floating window: in its Settings > GENERAL > SCREEN, choose FILL THE SCREEN or AUTOMATIC.",
          "Spooner Systems est r\xE9gl\xE9 en fen\xEAtre flottante : dans ses Settings > GENERAL > SCREEN, choisis FILL THE SCREEN ou AUTOMATIC."
        )
      );
    if (!running) {
      try {
        running = await deps.running();
      } catch {
      }
    }
    if (!running) {
      starting = true;
      push();
      ctx?.log.info(`starting Spooner Systems: ${exe}`);
      deps.launch(exe);
      try {
        const until = deps.now() + START_WAIT_MS;
        while (deps.now() < until) {
          await deps.wait(1e3);
          if (await deps.running().catch(() => false)) {
            running = true;
            break;
          }
        }
        if (!running)
          throw new import_module.ModuleError((0, import_i18n.tr)("Spooner Systems did not start.", "Spooner Systems ne s'est pas lanc\xE9."));
        if (!floating) await deps.wait(SETTLE_MS);
      } finally {
        starting = false;
      }
    }
    missed = 0;
    if (windows) await placeWindow(windows, exe);
    else screen.stepAside(COCKPITSWAP_ID);
    schedule();
    push();
    return state();
  };
  return {
    info: { id: COCKPITSWAP_ID, name: "CockpitSwap", version: "1.1.0" },
    start(context) {
      ctx = context;
      load();
      const changed = () => {
        schedule();
        push();
      };
      const offs = [deps.screen()?.onChange(changed), deps.windows()?.onChange(changed)];
      for (const off of offs) if (off) unsubscribe.push(off);
    },
    async stop() {
      if (timer) clearInterval(timer);
      timer = void 0;
      for (const off of unsubscribe.splice(0)) off();
      await deps.windows()?.giveBack(COCKPITSWAP_ID).catch(() => {
      });
      if (aside()) deps.screen()?.comeBack(COCKPITSWAP_ID);
    },
    onClientsChanged(count) {
      clients = count;
      schedule();
    },
    async handle(action) {
      switch (action) {
        case "state":
          if (!exe) await locate();
          return state();
        case "swap":
          return swap();
        case "back":
          await deps.windows()?.giveBack(COCKPITSWAP_ID);
          return state();
        case "site":
          deps.openSite();
          return state();
        case "find":
          exe = void 0;
          await locate();
          push();
          return state();
        case "browse": {
          const picked = await deps.pick();
          if (picked !== void 0) {
            if (!isSpoonerExe(picked, deps.exists))
              throw new import_module.ModuleError((0, import_i18n.tr)("That is not SpoonerSystems.exe.", "Ce n'est pas SpoonerSystems.exe."));
            exe = picked;
            save();
            push();
          }
          return state();
        }
        default:
          throw new import_module.ModuleError((0, import_i18n.tr)(`unknown action "${action}"`, `action inconnue \xAB ${action} \xBB`));
      }
    }
  };
}
var hub_default = createCockpitSwapModule;
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  createCockpitSwapModule,
  realDeps
});
