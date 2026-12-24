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

// modules/appswap/hub.ts
var hub_exports = {};
__export(hub_exports, {
  createAppSwapModule: () => createAppSwapModule,
  default: () => hub_default,
  realDeps: () => realDeps
});
module.exports = __toCommonJS(hub_exports);
var import_node_crypto = __toESM(require("node:crypto"), 1);
var import_node_fs = __toESM(require("node:fs"), 1);
var import_node_path = __toESM(require("node:path"), 1);
var import_i18n = __toESM(require_i18n(), 1);
var import_module = __toESM(require_module(), 1);

// modules/appswap/types.ts
var APPSWAP_ID = "appswap";

// modules/appswap/hub.ts
var realDeps = {
  windows: () => globalThis.RaidtechEdgeHub?.windows,
  screen: () => globalThis.RaidtechEdgeHub?.screen
};
function createAppSwapModule(deps = realDeps) {
  let ctx;
  let drop = true;
  const unsubscribe = [];
  const icons = /* @__PURE__ */ new Map();
  const file = () => import_node_path.default.join(ctx.dir, "appswap.json");
  const load = () => {
    try {
      drop = JSON.parse(import_node_fs.default.readFileSync(file(), "utf8"))?.drop !== false;
    } catch {
    }
  };
  const save = () => {
    import_node_fs.default.mkdirSync(ctx.dir, { recursive: true });
    import_node_fs.default.writeFileSync(file(), JSON.stringify({ drop }));
  };
  const windows = () => {
    const w = deps.windows();
    if (!w?.available())
      throw new import_module.ModuleError(
        (0, import_i18n.tr)(
          "Only with the hub's own window on the Xeneon (tray menu: Show on the XENEON EDGE), not in iCUE.",
          "Seulement avec la fen\xEAtre du hub sur le Xeneon (menu de l'ic\xF4ne : Afficher sur le XENEON EDGE), pas dans iCUE."
        )
      );
    return w;
  };
  const item = (w) => {
    let icon;
    if (w.icon) {
      const key = import_node_crypto.default.createHash("sha1").update(w.icon).digest("hex").slice(0, 16);
      if (!icons.has(key)) icons.set(key, Buffer.from(w.icon, "base64"));
      icon = `/m/${APPSWAP_ID}/icon/${key}.png`;
    }
    return {
      id: w.id,
      title: w.title,
      app: w.app,
      ...icon ? { icon } : {},
      ...w.minimized ? { minimized: true } : {},
      ...w.elevated ? { elevated: true } : {}
    };
  };
  const state = () => {
    const w = deps.windows();
    const s = w?.state();
    const mine = s?.owner === APPSWAP_ID ? s.window : void 0;
    const aside = deps.screen()?.state();
    return {
      available: !!w?.available(),
      drop,
      ...mine ? { window: { ...item(mine), filled: mine.filled, width: mine.width, height: mine.height } } : {},
      showing: !!mine && !!aside?.aside && aside.owner === APPSWAP_ID
    };
  };
  const push = () => ctx?.broadcast("state", state());
  return {
    info: { id: APPSWAP_ID, name: "AppSwap", version: "1.0.0" },
    start(context) {
      ctx = context;
      load();
      const w = deps.windows();
      const s = deps.screen();
      if (w) unsubscribe.push(w.onChange(push));
      if (s) unsubscribe.push(s.onChange(push));
      if (drop) w?.setDrop(APPSWAP_ID, true);
    },
    async stop() {
      for (const off of unsubscribe.splice(0)) off();
      const w = deps.windows();
      w?.setDrop(APPSWAP_ID, false);
      await w?.giveBack(APPSWAP_ID).catch(() => {
      });
    },
    async handle(action, payload) {
      const p = payload && typeof payload === "object" ? payload : {};
      switch (action) {
        case "state":
          return state();
        case "list": {
          const w = windows();
          const here = w.state().window?.id;
          return (await w.list()).filter((o) => o.id !== here).map(item);
        }
        case "send":
          await windows().send(APPSWAP_ID, String(p.id ?? ""));
          return state();
        case "show":
          if (!windows().show(APPSWAP_ID))
            throw new import_module.ModuleError((0, import_i18n.tr)("This window is no longer on the Xeneon.", "Cette fen\xEAtre n'est plus sur le Xeneon."));
          return state();
        case "back":
          await windows().giveBack(APPSWAP_ID);
          return state();
        case "set-drop":
          drop = p.on === true;
          save();
          deps.windows()?.setDrop(APPSWAP_ID, drop);
          push();
          return state();
        default:
          throw new import_module.ModuleError((0, import_i18n.tr)(`unknown action "${action}"`, `action inconnue \xAB ${action} \xBB`));
      }
    },
    http(subPath, _req, res) {
      const png = icons.get(/^\/icon\/([0-9a-f]{16})\.png$/.exec(subPath)?.[1] ?? "");
      if (!png) return false;
      res.writeHead(200, { "Content-Type": "image/png", "Cache-Control": "public, max-age=31536000, immutable" });
      res.end(png);
      return true;
    }
  };
}
var hub_default = createAppSwapModule;
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  createAppSwapModule,
  realDeps
});
