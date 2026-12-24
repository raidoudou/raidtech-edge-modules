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

// modules/jellyfin/hub.ts
var hub_exports = {};
__export(hub_exports, {
  createJellyfin: () => createJellyfin,
  default: () => hub_default
});
module.exports = __toCommonJS(hub_exports);
var import_node_crypto2 = require("node:crypto");
var import_node_fs = __toESM(require("node:fs"), 1);
var import_node_path = __toESM(require("node:path"), 1);
var import_i18n2 = __toESM(require_i18n(), 1);
var import_module2 = __toESM(require_module(), 1);
var import_runtime = __toESM(require_runtime(), 1);

// modules/jellyfin/api.ts
var import_node_dgram = __toESM(require("node:dgram"), 1);
var CLIENT = "EdgeFin";
var CLIENT_VERSION = "1.0.0";
var ApiError = class extends Error {
  kind;
  status;
  constructor(kind, message, status) {
    super(message);
    this.kind = kind;
    this.status = status;
  }
};
var clean = (s) => encodeURIComponent(s).slice(0, 120);
function authHeader(deviceId, token) {
  const parts = [`Client="${CLIENT}"`, `Device="${clean("Raidtech Edge")}"`, `DeviceId="${clean(deviceId)}"`, `Version="${CLIENT_VERSION}"`];
  if (token) parts.push(`Token="${clean(token)}"`);
  return `MediaBrowser ${parts.join(", ")}`;
}
function createApi(opts) {
  const { url, deviceId, token, timeoutMs = 15e3 } = opts;
  const doFetch = opts.fetch ?? fetch;
  async function call(method, route, query, body) {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(query ?? {})) if (v !== void 0) q.set(k, String(v));
    const headers = { Authorization: authHeader(deviceId, token), Accept: "application/json" };
    if (body !== void 0) headers["Content-Type"] = "application/json";
    let r;
    try {
      r = await doFetch(`${url}${route}${q.size ? `?${q}` : ""}`, {
        method,
        headers,
        body: body === void 0 ? void 0 : JSON.stringify(body),
        signal: AbortSignal.timeout(timeoutMs)
      });
    } catch (e) {
      throw new ApiError("offline", e.message);
    }
    if (r.status === 401) throw new ApiError("unauthorized", `${route}: HTTP 401`, 401);
    if (!r.ok) throw new ApiError(r.status >= 502 && r.status <= 504 ? "offline" : "refused", `${route}: HTTP ${r.status}`, r.status);
    return r;
  }
  const json = async (r) => {
    const text = await r.text();
    if (!text) return void 0;
    try {
      return JSON.parse(text);
    } catch {
      throw new ApiError("refused", "not a Jellyfin answer");
    }
  };
  return {
    get: async (route, query) => json(await call("GET", route, query)),
    send: async (method, route, query, body) => json(await call(method, route, query, body)),
    raw: (route, query) => call("GET", route, { ...query }),
    async stream(route, { range, signal }) {
      const late = new AbortController();
      const timer = setTimeout(() => late.abort(), 6e4);
      const headers = { Authorization: authHeader(deviceId, token), "Accept-Encoding": "identity" };
      if (range && /^bytes=\d*-\d*$/.test(range)) headers.Range = range;
      let r;
      try {
        r = await doFetch(`${url}${route}`, { headers, signal: AbortSignal.any([signal, late.signal]) });
      } catch (e) {
        throw new ApiError("offline", e.message);
      } finally {
        clearTimeout(timer);
      }
      if (!r.ok) {
        void r.body?.cancel();
        throw new ApiError(r.status === 401 ? "unauthorized" : "refused", `${route.split("?")[0]}: HTTP ${r.status}`, r.status);
      }
      return r;
    }
  };
}
function candidates(typed) {
  const t = typed.trim().replace(/\/+$/, "");
  if (!t || /\s/.test(t)) return [];
  const out = [];
  const add = (u) => {
    try {
      const x = new URL(u);
      if (x.protocol !== "http:" && x.protocol !== "https:" || !x.hostname || x.username || x.password) return;
      const s = (x.origin + x.pathname).replace(/\/+$/, "");
      if (!out.includes(s)) out.push(s);
    } catch {
    }
  };
  if (/^https?:\/\//i.test(t)) {
    add(t);
    const x = out[0] ? new URL(out[0]) : void 0;
    if (x && x.protocol === "http:" && !x.port && x.pathname === "/") add(`http://${x.hostname}:8096`);
  } else if (/^[a-z]+:\/\//i.test(t)) return [];
  else {
    const host = t.split("/")[0];
    if (!/:\d+$/.test(host)) add(`http://${host}:8096`);
    add(`https://${t}`);
    add(`http://${t}`);
  }
  return out;
}
async function probe(url, doFetch = fetch, timeoutMs = 6e3) {
  const api = createApi({ url, deviceId: "probe", fetch: doFetch, timeoutMs });
  const info = await api.get("/System/Info/Public");
  if (!info || typeof info.Id !== "string" || typeof info.Version !== "string") throw new ApiError("refused", "not a Jellyfin server");
  return { name: info.ServerName || new URL(url).hostname, url, version: info.Version };
}
function discover(waitMs = 1500) {
  return new Promise((resolve) => {
    const found = /* @__PURE__ */ new Map();
    const socket = import_node_dgram.default.createSocket("udp4");
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      try {
        socket.close();
      } catch {
      }
      resolve([...found.values()]);
    };
    const timer = setTimeout(finish, waitMs);
    socket.on("error", finish);
    socket.on("message", (m) => {
      const s = readDiscovery(m.toString("utf8"));
      if (s) found.set(s.url, s);
    });
    socket.bind(0, () => {
      try {
        socket.setBroadcast(true);
        socket.send("Who is JellyfinServer?", 7359, "255.255.255.255", (err) => err && finish());
      } catch {
        finish();
      }
    });
  });
}
function readDiscovery(text) {
  try {
    const j = JSON.parse(text);
    if (typeof j.Address !== "string") return void 0;
    const url = candidates(j.Address)[0];
    if (!url || !/^https?:\/\//i.test(j.Address)) return void 0;
    return { name: typeof j.Name === "string" && j.Name ? j.Name.slice(0, 80) : new URL(url).hostname, url };
  } catch {
    return void 0;
  }
}

// modules/jellyfin/here.ts
var import_node_crypto = require("node:crypto");
var import_node_stream = require("node:stream");
var import_promises = require("node:stream/promises");
var import_i18n = __toESM(require_i18n(), 1);
var import_module = __toESM(require_module(), 1);

// modules/jellyfin/map.ts
var ms = (ticks2) => typeof ticks2 === "number" && ticks2 > 0 ? Math.round(ticks2 / 1e4) : 0;
var ticks = (v) => Math.max(0, Math.round(v)) * 1e4;
var KINDS = {
  Movie: "movie",
  Series: "series",
  Season: "season",
  Episode: "episode",
  MusicAlbum: "album",
  MusicArtist: "artist",
  Audio: "song",
  AudioBook: "song",
  Video: "video",
  MusicVideo: "video",
  Trailer: "video",
  BoxSet: "folder",
  Folder: "folder",
  CollectionFolder: "folder",
  UserView: "folder",
  Playlist: "folder",
  TvChannel: "channel",
  LiveTvChannel: "channel",
  Program: "channel"
};
var kindOf = (i) => KINDS[i.Type ?? ""] ?? (i.IsFolder ? "folder" : "other");
var isMusic = (k) => k === "album" || k === "artist" || k === "song";
var ID = /^[0-9a-f-]{32,36}$/i;
var TAG = /^[\w-]{1,128}$/;
function img(id2, type, width, tag) {
  return id2 && tag && ID.test(id2) && TAG.test(tag) ? `/m/jellyfin/img/${id2}/${type}/${width}?tag=${tag}` : void 0;
}
var ROUTE = /^\/img\/([0-9a-f-]{32,36})\/(Primary|Backdrop|Thumb)\/(\d{2,4})$/i;
var WIDTHS = [160, 320, 480, 640, 1280, 1920];
function readImg(subPath) {
  const m = ROUTE.exec(subPath);
  const width = Number(m?.[3]);
  return m && WIDTHS.includes(width) ? { id: m[1], type: m[2], width } : void 0;
}
function posterOf(i, width = 320) {
  if (i.Type === "Episode" || i.Type === "Season") {
    const series = img(i.SeriesId, "Primary", width, i.SeriesPrimaryImageTag);
    if (i.Type === "Episode" && series) return series;
    return img(i.Id, "Primary", width, i.ImageTags?.Primary) ?? series;
  }
  return img(i.Id, "Primary", width, i.ImageTags?.Primary) ?? img(i.AlbumId, "Primary", width, i.AlbumPrimaryImageTag);
}
var backdropOf = (i, width = 1920) => img(i.Id, "Backdrop", width, i.BackdropImageTags?.[0]) ?? img(i.ParentBackdropItemId, "Backdrop", width, i.ParentBackdropImageTags?.[0]);
function thumbOf(i, width = 640) {
  const still = i.Type === "Episode" || i.Type === "Video" || i.Type === "MusicVideo" ? img(i.Id, "Primary", width, i.ImageTags?.Primary) : void 0;
  return still ?? img(i.Id, "Thumb", width, i.ImageTags?.Thumb) ?? img(i.ParentThumbItemId, "Thumb", width, i.ParentThumbImageTag) ?? backdropOf(i, width);
}
function episodeCode(i, lang) {
  if (i.IndexNumber === void 0 || i.IndexNumber === null) return void 0;
  const e = i.IndexNumberEnd && i.IndexNumberEnd > i.IndexNumber ? `${i.IndexNumber}-${i.IndexNumberEnd}` : `${i.IndexNumber}`;
  if (i.ParentIndexNumber === 0) return lang === "fr" ? `Sp\xE9cial ${e}` : `Special ${e}`;
  return i.ParentIndexNumber ? `S${i.ParentIndexNumber} E${e}` : `E${e}`;
}
var joined = (...parts) => parts.filter((p) => p !== void 0 && p !== null && p !== "").join(" \xB7 ") || void 0;
function subtitleOf(i, lang) {
  switch (kindOf(i)) {
    case "episode":
      return joined(i.SeriesName, episodeCode(i, lang));
    case "season":
      return i.SeriesName;
    case "song":
      return joined(i.Artists?.join(", ") || i.AlbumArtist, i.Album);
    case "album":
      return joined(i.AlbumArtist, i.ProductionYear);
    default:
      return i.ProductionYear ? String(i.ProductionYear) : void 0;
  }
}
function toItem(i, lang) {
  const kind = kindOf(i);
  const u = i.UserData ?? {};
  const run = i.RunTimeTicks ?? 0;
  const pct = u.PlayedPercentage ?? (run && u.PlaybackPositionTicks ? u.PlaybackPositionTicks / run * 100 : 0);
  return {
    id: i.Id ?? "",
    kind,
    title: i.Name || "?",
    subtitle: subtitleOf(i, lang),
    poster: posterOf(i),
    square: isMusic(kind) || void 0,
    thumb: thumbOf(i),
    // A series' percentage counts its episodes: only what can be resumed shows a bar.
    progress: u.PlaybackPositionTicks ? Math.max(0, Math.min(1, pct / 100)) : 0,
    played: !!u.Played,
    favorite: !!u.IsFavorite,
    unplayed: u.UnplayedItemCount || void 0
  };
}
function runtime(v) {
  const m = Math.max(1, Math.round(v / 6e4));
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")}`;
}
function toDetail(i, lang) {
  const duration = ms(i.RunTimeTicks);
  const rating = i.CommunityRating ? (Math.round(i.CommunityRating * 10) / 10).toFixed(1) : void 0;
  const container = ["series", "season", "folder", "artist"].includes(kindOf(i));
  return {
    ...toItem(i, lang),
    poster: posterOf(i, 480),
    overview: i.Overview?.replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "") || void 0,
    facts: [
      // An album's second line has it already.
      i.ProductionYear && kindOf(i) !== "album" ? String(i.ProductionYear) : "",
      duration && !container ? runtime(duration) : "",
      i.OfficialRating ?? "",
      rating ? `\u2605 ${lang === "fr" ? rating.replace(".", ",") : rating}` : ""
    ].filter(Boolean),
    genres: (i.Genres ?? []).slice(0, 4),
    backdrop: backdropOf(i),
    resumeAt: ms(i.UserData?.PlaybackPositionTicks),
    duration
  };
}
var toTracks = (streams, type) => (streams ?? []).filter((s) => s.Type === type && typeof s.Index === "number").map((s) => ({ index: s.Index, label: s.DisplayTitle || [s.Language, s.Codec].filter(Boolean).join(" \xB7 ") || `#${s.Index}` }));
var toChapters = (raw) => (raw ?? []).map((c, n) => ({ title: c.Name || `${n + 1}`, at: ms(c.StartPositionTicks) })).sort((a, b) => a.at - b.at);
var SEGMENTS = { Intro: "intro", Outro: "outro", Recap: "recap", Preview: "preview", Commercial: "commercial" };
var toSegments = (raw) => (raw ?? []).map((s) => ({ kind: SEGMENTS[s.Type ?? ""], start: ms(s.StartTicks), end: ms(s.EndTicks) })).filter((s) => s.kind && s.end > s.start).sort((a, b) => a.start - b.start);
function toNow(s, extras, now, lang) {
  const i = s.NowPlayingItem;
  if (!i?.Id) return void 0;
  const p = s.PlayState ?? {};
  const kind = kindOf(i);
  const streams = i.MediaStreams?.length ? i.MediaStreams : extras?.streams;
  return {
    id: i.Id,
    kind,
    title: i.Name || "?",
    subtitle: subtitleOf(i, lang),
    poster: posterOf(i, 480),
    square: isMusic(kind) || void 0,
    backdrop: backdropOf(i),
    duration: ms(i.RunTimeTicks),
    position: ms(p.PositionTicks),
    at: now,
    paused: !!p.IsPaused,
    muted: !!p.IsMuted,
    volume: typeof p.VolumeLevel === "number" ? Math.max(0, Math.min(100, Math.round(p.VolumeLevel))) : void 0,
    canSeek: !!p.CanSeek && !!i.RunTimeTicks,
    audio: toTracks(streams, "Audio"),
    subs: toTracks(streams, "Subtitle"),
    audioIndex: p.AudioStreamIndex ?? void 0,
    subIndex: p.SubtitleStreamIndex ?? void 0,
    chapters: extras?.chapters ?? [],
    segments: extras?.segments ?? [],
    transcoding: p.PlayMethod === "Transcode" || void 0,
    queue: s.NowPlayingQueue?.length ?? 0
  };
}
function toPlayers(raw, extras, ownDevice, now, lang) {
  return raw.filter((s) => s.Id && s.DeviceId && s.DeviceId !== ownDevice && s.SupportsRemoteControl).map((s) => ({
    id: s.Id,
    deviceId: s.DeviceId,
    device: s.DeviceName || s.Client || "?",
    client: s.Client || "",
    user: s.UserName || void 0,
    commands: s.SupportedCommands ?? s.Capabilities?.SupportedCommands ?? [],
    now: toNow(s, s.NowPlayingItem?.Id ? extras(s.NowPlayingItem.Id) : void 0, now, lang)
  })).sort((a, b) => Number(!!b.now) - Number(!!a.now) || a.device.localeCompare(b.device));
}
var positionAt = (n, t) => {
  const p = n.paused ? n.position : n.position + Math.max(0, t - n.at);
  return n.duration ? Math.min(p, n.duration) : p;
};
function steady(prev, next, reported, lateMs) {
  if (!prev || prev.id !== next.id) return next;
  if (prev.paused && next.paused && Math.abs(prev.position - next.position) < 1500) return { ...next, position: prev.position, at: prev.at };
  if (prev.paused || next.paused) return next;
  const ahead = positionAt(prev, next.at) - next.position;
  const ok = next.position === reported ? ahead >= 0 : ahead >= -1e3 && ahead <= lateMs;
  return ok ? { ...next, position: prev.position, at: prev.at } : next;
}

// modules/jellyfin/here.ts
var LEASE_MS = 45e3;
var MAX_QUEUE = 500;
var BITRATE = 12e7;
var PLAYABLE = "Movie,Episode,Audio,Video,MusicVideo";
var CAN = ["mkv", "hevc", "av1", "ac3", "eac3"];
var readCan = (v) => {
  const o = typeof v === "object" && v !== null ? v : {};
  return Object.fromEntries(CAN.map((k) => [k, o[k] === true]));
};
function profile(can) {
  const video = ["h264", can.hevc && "hevc", "vp9", can.av1 && "av1"].filter(Boolean).join(",");
  const audio = ["aac", "mp3", "opus", "flac", can.ac3 && "ac3", can.eac3 && "eac3"].filter(Boolean).join(",");
  const cond = (Condition, Property, Value) => ({ Condition, Property, Value, IsRequired: false });
  const plain = [cond("NotEquals", "IsAnamorphic", "true"), cond("NotEquals", "IsInterlaced", "true")];
  return {
    Name: "EdgeFin",
    MaxStreamingBitrate: BITRATE,
    MaxStaticBitrate: BITRATE,
    MusicStreamingTranscodingBitrate: 32e4,
    DirectPlayProfiles: [
      { Type: "Video", Container: "mp4,m4v,mov", VideoCodec: video, AudioCodec: audio },
      { Type: "Video", Container: "webm", VideoCodec: can.av1 ? "vp8,vp9,av1" : "vp8,vp9", AudioCodec: "vorbis,opus" },
      ...can.mkv ? [{ Type: "Video", Container: "mkv", VideoCodec: video, AudioCodec: `${audio},vorbis` }] : [],
      { Type: "Audio", Container: "mp3", AudioCodec: "mp3" },
      { Type: "Audio", Container: "aac", AudioCodec: "aac" },
      { Type: "Audio", Container: "m4a,m4b,mp4", AudioCodec: "aac" },
      { Type: "Audio", Container: "flac", AudioCodec: "flac" },
      { Type: "Audio", Container: "ogg,oga,opus,webm,webma", AudioCodec: "opus,vorbis" },
      { Type: "Audio", Container: "wav" }
    ],
    TranscodingProfiles: [
      // The first codec is what the server converts to; the others go through untouched.
      { Type: "Video", Container: "mp4", Protocol: "hls", Context: "Streaming", VideoCodec: ["h264", can.hevc && "hevc", can.av1 && "av1"].filter(Boolean).join(","), AudioCodec: "aac,mp3", MaxAudioChannels: "2", MinSegments: 1, BreakOnNonKeyFrames: false },
      { Type: "Audio", Container: "ts", Protocol: "hls", Context: "Streaming", AudioCodec: "aac", MaxAudioChannels: "2", MinSegments: 1, BreakOnNonKeyFrames: false }
    ],
    ContainerProfiles: [],
    CodecProfiles: [
      { Type: "Video", Codec: "h264", Conditions: [...plain, cond("LessThanEqual", "VideoBitDepth", "8")] },
      { Type: "Video", Codec: "hevc,av1", Conditions: [...plain, cond("LessThanEqual", "VideoBitDepth", "10"), cond("EqualsAny", "VideoRangeType", "SDR|HDR10|HDR10Plus|HLG|DOVIWithHDR10|DOVIWithHLG|DOVIWithSDR")] },
      // The page always plays a file's first sound track: another one goes through the server.
      { Type: "VideoAudio", Conditions: [cond("Equals", "IsSecondaryAudio", "false")] }
    ],
    // Text comes beside the picture; subtitles that are pictures are drawn on it by the server.
    SubtitleProfiles: [{ Format: "vtt", Method: "External" }]
  };
}
var HLS_URL = /^\/(videos|audio)\/([0-9a-f-]{32,36})\/(?:master|main|stream)\.m3u8\?(.+)$/i;
var HLS_FILE = /^(?:master|main)\.m3u8$|^hls1\/[\w-]+\/-?\d+\.(?:ts|mp4|m4s|aac)$/;
var withoutToken = (text) => text.replace(/([?&])api_?key=[^&\s"]*(&?)/gi, (_m, a, b) => b ? a : "");
function createHere(deps) {
  let playing;
  let turn = 0;
  let lease;
  const streamOf = (p, index) => p.source.MediaStreams?.find((s) => s.Index === index);
  const textSub = (p) => p.sub >= 0 && !!streamOf(p, p.sub)?.IsTextSubtitleStream;
  const isVideo = (i) => i.Type !== "Audio" && i.Type !== "AudioBook";
  function state() {
    const p = playing;
    if (!p) return void 0;
    const now = toNow(
      {
        NowPlayingItem: { ...p.item, MediaStreams: p.source.MediaStreams },
        NowPlayingQueue: p.queue,
        PlayState: {
          PositionTicks: ticks(p.position),
          CanSeek: true,
          IsPaused: p.paused,
          IsMuted: p.muted,
          VolumeLevel: p.volume,
          AudioStreamIndex: p.audio,
          SubtitleStreamIndex: p.sub,
          PlayMethod: p.hls ? "Transcode" : "DirectPlay"
        }
      },
      deps.extras(p.item.Id),
      p.at,
      deps.lang()
    );
    const root = `/m/jellyfin/play/${p.key}`;
    return {
      client: p.client,
      key: p.key,
      url: `${root}/${p.hls ? "hls/master.m3u8" : "file"}`,
      hls: !!p.hls,
      video: isVideo(p.item),
      subs: textSub(p) ? `${root}/subs/${p.sub}.vtt` : void 0,
      first: p.index === 0,
      last: p.index === p.queue.length - 1,
      now
    };
  }
  const place = (p) => ({ ItemId: p.item.Id, MediaSourceId: p.source.Id, PlaySessionId: p.session, PositionTicks: ticks(p.position) });
  const report = (p, what) => deps.signedIn().api.send("POST", `/Sessions/Playing${what}`, void 0, {
    ...place(p),
    CanSeek: true,
    IsPaused: p.paused,
    IsMuted: p.muted,
    VolumeLevel: p.volume,
    AudioStreamIndex: p.audio,
    SubtitleStreamIndex: p.sub,
    PlayMethod: p.hls ? "Transcode" : "DirectPlay"
  }).catch((e) => deps.warn(`progress: ${e.message}`));
  async function close(p) {
    try {
      const { api } = deps.signedIn();
      await api.send("POST", "/Sessions/Playing/Stopped", void 0, place(p));
      if (p.hls) await api.send("DELETE", "/Videos/ActiveEncodings", { deviceId: deps.deviceId(), playSessionId: p.session });
    } catch (e) {
      deps.warn(`stop: ${e.message}`);
    }
  }
  function renew() {
    clearTimeout(lease);
    lease = setTimeout(() => void stop(), LEASE_MS);
    lease.unref?.();
  }
  async function open(w) {
    const mine = ++turn;
    const { api, userId } = deps.signedIn();
    const id2 = w.queue[w.index];
    const before = playing;
    if (before) {
      clearTimeout(lease);
      await close(before);
    }
    try {
      const item = await api.get(`/Items/${id2}`, { userId });
      const info = await api.send("POST", `/Items/${id2}/PlaybackInfo`, { userId }, {
        UserId: userId,
        MaxStreamingBitrate: BITRATE,
        StartTimeTicks: ticks(w.at),
        AudioStreamIndex: w.audio,
        SubtitleStreamIndex: w.sub,
        MediaSourceId: w.source,
        DeviceProfile: profile(w.can),
        EnableDirectPlay: !w.convert,
        EnableDirectStream: !w.convert,
        EnableTranscoding: true,
        AllowVideoStreamCopy: !w.convert,
        AllowAudioStreamCopy: !w.convert,
        AutoOpenLiveStream: true
      });
      if (mine !== turn) return;
      const source = info?.MediaSources?.find((s) => s.Id === w.source) ?? info?.MediaSources?.[0];
      const m = HLS_URL.exec(source?.TranscodingUrl ?? "");
      const direct = !w.convert && !!source?.SupportsDirectPlay;
      if (!source?.Id || !info.PlaySessionId || !direct && !m)
        throw new import_module.ModuleError(
          info?.ErrorCode === "NotAllowed" ? (0, import_i18n.tr)("Your Jellyfin account may not play this", "Ton compte Jellyfin n'a pas le droit de lire ceci") : (0, import_i18n.tr)("The server cannot convert this for the Xeneon", "Le serveur ne sait pas convertir ceci pour le Xeneon")
        );
      playing = {
        key: (0, import_node_crypto.randomBytes)(16).toString("hex"),
        client: w.client,
        can: w.can,
        queue: w.queue,
        index: w.index,
        item,
        source,
        session: info.PlaySessionId,
        convert: !!w.convert,
        hls: direct ? void 0 : { base: `/${m[1]}/${m[2]}`, query: withoutToken(`?${m[3]}`).replace(/^\?/, "") },
        audio: w.audio ?? source.DefaultAudioStreamIndex,
        sub: w.sub ?? source.DefaultSubtitleStreamIndex ?? -1,
        position: w.at,
        at: deps.now(),
        paused: false,
        volume: before?.volume,
        muted: before?.muted ?? false
      };
      deps.loadExtras(id2);
      renew();
      void report(playing, "");
      deps.push();
    } catch (e) {
      if (mine === turn) {
        playing = void 0;
        deps.push();
      }
      throw e;
    }
  }
  const again = (p, patch) => open({ client: p.client, can: p.can, queue: p.queue, index: p.index, at: p.position, audio: p.audio, sub: p.sub, source: p.source.Id, convert: p.convert, ...patch });
  const goTo = (p, index) => open({ client: p.client, can: p.can, queue: p.queue, index, at: 0 });
  async function stop() {
    turn++;
    clearTimeout(lease);
    const p = playing;
    playing = void 0;
    if (!p) return;
    deps.push();
    await close(p);
  }
  async function queueOf(item, mode) {
    const { api, userId } = deps.signedIn();
    const list = async (route, query) => ((await api.get(route, { userId, limit: MAX_QUEUE, enableImages: false, ...query })).Items ?? []).filter((i) => i.Id);
    const from = (items2, first) => {
      const index = items2.findIndex((i) => i.Id === first.Id);
      return index < 0 ? { queue: [first.Id], index: 0, first } : { queue: items2.map((i) => i.Id), index, first };
    };
    const adding = mode === "next" || mode === "last";
    if (item.Type === "Series" && mode !== "shuffle") {
      const next = await deps.nextOf(item.Id);
      if (!next?.Id) throw new import_module.ModuleError((0, import_i18n.tr)("This series has no episode", "Cette s\xE9rie n'a pas d'\xE9pisode"));
      return queueOf(next, mode);
    }
    if (item.Type === "Episode" && item.SeriesId && !adding) return from(await list(`/Shows/${item.SeriesId}/Episodes`, { isMissing: false }), item);
    if (item.Type === "Audio" && item.AlbumId && !adding) return from(await list("/Items", { parentId: item.AlbumId, includeItemTypes: "Audio", sortBy: "ParentIndexNumber,IndexNumber,SortName" }), item);
    if (!item.IsFolder && item.Type !== "MusicArtist") return { queue: [item.Id], index: 0, first: item };
    const items = await list("/Items", {
      ...item.Type === "MusicArtist" ? { artistIds: item.Id } : { parentId: item.Id },
      recursive: true,
      includeItemTypes: PLAYABLE,
      sortBy: mode === "shuffle" ? "Random" : item.Type === "MusicAlbum" ? "ParentIndexNumber,IndexNumber,SortName" : void 0
    });
    if (!items[0]) throw new import_module.ModuleError((0, import_i18n.tr)("There is nothing to play in it", "Il n'y a rien \xE0 lire dedans"));
    return from(items, items[0]);
  }
  async function play(item, mode, client, can) {
    const q = await queueOf(item, mode);
    const p = playing;
    if (p && p.client === client && (mode === "next" || mode === "last")) {
      const queue = [...p.queue];
      queue.splice(mode === "next" ? p.index + 1 : queue.length, 0, ...q.queue);
      playing = { ...p, queue: queue.slice(0, p.index + MAX_QUEUE) };
      return deps.push();
    }
    await open({ client, can, queue: q.queue, index: q.index, at: mode === "resume" ? ms(q.first.UserData?.PlaybackPositionTicks) : 0 });
  }
  async function said(m) {
    const p = playing;
    if (!p || m.key !== p.key) return;
    if (typeof m.position === "number" && Number.isFinite(m.position)) p.position = Math.max(0, m.position);
    if (typeof m.volume === "number" && Number.isFinite(m.volume)) p.volume = Math.round(Math.max(0, Math.min(100, m.volume)));
    if (typeof m.paused === "boolean") p.paused = m.paused;
    if (typeof m.muted === "boolean") p.muted = m.muted;
    p.at = deps.now();
    renew();
    switch (m.what) {
      case "progress":
        void report(p, "/Progress");
        return deps.push();
      case "ended":
        p.position = ms(p.item.RunTimeTicks) || p.position;
        return p.index + 1 < p.queue.length ? goTo(p, p.index + 1) : stop();
      case "next":
        return p.index + 1 < p.queue.length ? goTo(p, p.index + 1) : void 0;
      case "previous":
        return p.index > 0 ? goTo(p, p.index - 1) : void 0;
      case "stop":
        return stop();
      case "failed":
        if (!p.convert) return again(p, { convert: true });
        await stop();
        throw new import_module.ModuleError((0, import_i18n.tr)("The Xeneon could not play this", "Le Xeneon n'a pas r\xE9ussi \xE0 lire ceci"));
      case "audio":
        if (typeof m.value !== "number" || streamOf(p, m.value)?.Type !== "Audio") throw new import_module.ModuleError((0, import_i18n.tr)("Invalid request", "Requ\xEAte invalide"));
        return again(p, { audio: m.value });
      case "subtitles": {
        const sub = m.value;
        if (typeof sub !== "number" || sub !== -1 && streamOf(p, sub)?.Type !== "Subtitle") throw new import_module.ModuleError((0, import_i18n.tr)("Invalid request", "Requ\xEAte invalide"));
        const drawn = p.sub >= 0 && !textSub(p);
        const beside = sub === -1 || !!streamOf(p, sub)?.IsTextSubtitleStream;
        if (drawn || !beside) return again(p, { sub });
        p.sub = sub;
        void report(p, "/Progress");
        return deps.push();
      }
      default:
        throw new import_module.ModuleError((0, import_i18n.tr)("Invalid request", "Requ\xEAte invalide"));
    }
  }
  const NOT_FOUND = (res, status = 404) => {
    if (!res.headersSent) res.writeHead(status, { "Content-Type": "text/plain" });
    res.end();
  };
  async function http(subPath, req, res) {
    const m = /^\/play\/([0-9a-f]{32})\/(file|subs\/(\d{1,4})\.vtt|hls\/(.+))$/.exec(subPath);
    if (!m) return false;
    const p = playing;
    if (!p || m[1] !== p.key || req.method !== "GET") return NOT_FOUND(res), true;
    const gone = new AbortController();
    res.on("close", () => gone.abort());
    const asked = new URL(req.url ?? "/", "http://localhost").search.slice(1);
    const kind = isVideo(p.item) ? "Videos" : "Audio";
    let route;
    let query = "";
    if (m[2] === "file") {
      route = `/${kind}/${p.item.Id}/stream`;
      query = new URLSearchParams({ static: "true", mediaSourceId: p.source.Id, playSessionId: p.session, deviceId: deps.deviceId() }).toString();
    } else if (m[3]) {
      if (!streamOf(p, Number(m[3]))?.IsTextSubtitleStream) return NOT_FOUND(res), true;
      route = `/Videos/${p.item.Id}/${encodeURIComponent(p.source.Id)}/Subtitles/${m[3]}/0/Stream.vtt`;
    } else {
      if (!p.hls || !HLS_FILE.test(m[4])) return NOT_FOUND(res), true;
      route = `${p.hls.base}/${m[4]}`;
      query = m[4] === "master.m3u8" ? p.hls.query : withoutToken(`?${asked}`).replace(/^\?/, "");
    }
    try {
      const { api } = deps.signedIn();
      const r = await api.stream(`${route}${query ? `?${query}` : ""}`, { range: m[2] === "file" ? req.headers.range : void 0, signal: gone.signal });
      if (route.endsWith(".m3u8")) {
        const text = withoutToken(await r.text());
        res.writeHead(200, { "Content-Type": "application/vnd.apple.mpegurl", "Cache-Control": "no-store" });
        res.end(text);
        return true;
      }
      const type = m[3] ? "text/vtt; charset=utf-8" : r.headers.get("content-type") ?? "";
      const headers = { "Content-Type": /^(video|audio)\/[\w.+-]+$|^text\/vtt/i.test(type) ? type : "application/octet-stream", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };
      if (!m[3]) {
        for (const h of ["content-length", "content-range", "accept-ranges"]) if (r.headers.get(h)) headers[h] = r.headers.get(h);
      }
      res.writeHead(r.status, headers);
      if (r.body) await (0, import_promises.pipeline)(import_node_stream.Readable.fromWeb(r.body), res);
      else res.end();
    } catch (e) {
      if (!gone.signal.aborted) deps.warn(`stream: ${e.message}`);
      if (res.headersSent) res.destroy();
      else NOT_FOUND(res, e instanceof ApiError && e.status ? e.status : 502);
    }
    return true;
  }
  return {
    state,
    play,
    said,
    stop,
    http,
    /** Signed out by the server: nothing more to tell it. */
    drop() {
      turn++;
      clearTimeout(lease);
      playing = void 0;
    }
  };
}

// modules/jellyfin/types.ts
var JF_ID = "jellyfin";
var HERE = "here";

// modules/jellyfin/hub.ts
var PLAYING_MS = 1500;
var IDLE_MS = 5e3;
var RETRY_MS = 1e4;
var LATE_MS = PLAYING_MS + 2e3;
var EXPECT_MS = 2500;
var QUICK_POLL_MS = 3e3;
var QUICK_LIFE_MS = 9.5 * 6e4;
var PAGE = 48;
var MAX_EXTRAS = 20;
var ID2 = /^[0-9a-f]{32}$|^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
var DEFAULTS = { island: true, skip: true };
var PLAIN = /* @__PURE__ */ new Set(["MoveUp", "MoveDown", "MoveLeft", "MoveRight", "Select", "Back", "GoHome", "GoToSettings", "GoToSearch", "ToggleContextMenu", "ToggleFullscreen", "TakeScreenshot"]);
var SORTS = {
  name: { sortBy: "SortName", sortOrder: "Ascending" },
  added: { sortBy: "DateCreated,SortName", sortOrder: "Descending" },
  year: { sortBy: "ProductionYear,SortName", sortOrder: "Descending" },
  rating: { sortBy: "CommunityRating,SortName", sortOrder: "Descending" }
};
var LIBRARY_TYPES = { movies: "Movie", tvshows: "Series", music: "MusicAlbum", boxsets: "BoxSet", musicvideos: "MusicVideo" };
var LATEST = /* @__PURE__ */ new Set(["movies", "tvshows", "music", "homevideos", "musicvideos", ""]);
var PLAY = { resume: "PlayNow", start: "PlayNow", next: "PlayNext", last: "PlayLast", shuffle: "PlayShuffle" };
var invalid = () => new import_module2.ModuleError((0, import_i18n2.tr)("Invalid request", "Requ\xEAte invalide"));
var num = (v, min, max) => {
  if (typeof v !== "number" || !Number.isFinite(v)) throw invalid();
  return Math.max(min, Math.min(max, v));
};
var id = (v) => {
  if (typeof v !== "string" || !ID2.test(v)) throw invalid();
  return v;
};
var tooOld = (version = "") => {
  const [major = 0, minor = 0] = version.split(".").map(Number);
  return major < 10 || major === 10 && minor < 9;
};
function createJellyfin(overrides = {}) {
  const deps = { fetch: (...a) => fetch(...a), discover, now: Date.now, ...overrides };
  let ctx;
  let account = { deviceId: "" };
  let settings = { ...DEFAULTS };
  let picked;
  let found = [];
  let players = [];
  let error;
  let quick;
  let quickTimer;
  let timer;
  let polling;
  let sent = "";
  let stopped = true;
  let offLang;
  const extras = /* @__PURE__ */ new Map();
  const reported = /* @__PURE__ */ new Map();
  const expected = /* @__PURE__ */ new Map();
  const lang = () => (0, import_i18n2.getLang)() === "fr" ? "fr" : "en";
  const read = (name) => {
    try {
      return JSON.parse(import_node_fs.default.readFileSync(import_node_path.default.join(ctx.dir, name), "utf8"));
    } catch {
      return void 0;
    }
  };
  const write = (name, value) => {
    try {
      import_node_fs.default.mkdirSync(ctx.dir, { recursive: true });
      const f = import_node_path.default.join(ctx.dir, name);
      import_node_fs.default.writeFileSync(`${f}.tmp`, JSON.stringify(value));
      import_node_fs.default.renameSync(`${f}.tmp`, f);
    } catch (e) {
      ctx.log.warn(`cannot save ${name}: ${e.message}`);
    }
  };
  const saveAccount = () => write("account.json", account);
  const saveSettings = () => write("settings.json", { ...settings, target: picked });
  const api = () => {
    if (!account.server) throw new import_module2.ModuleError((0, import_i18n2.tr)("No Jellyfin server chosen", "Aucun serveur Jellyfin choisi"));
    return createApi({ url: account.server.url, deviceId: account.deviceId, token: account.token, fetch: deps.fetch });
  };
  const signedIn = () => {
    if (!account.token || !account.userId) throw new import_module2.ModuleError((0, import_i18n2.tr)("Sign in to Jellyfin first", "Connecte-toi d'abord \xE0 Jellyfin"));
    return { api: api(), userId: account.userId };
  };
  function say(e) {
    if (e instanceof import_module2.ModuleError) return e.message;
    if (e instanceof ApiError) {
      if (e.kind === "offline") return (0, import_i18n2.tr)("The Jellyfin server does not answer", "Le serveur Jellyfin ne r\xE9pond pas");
      if (e.kind === "unauthorized") return (0, import_i18n2.tr)("Jellyfin signed this PC out", "Jellyfin a d\xE9connect\xE9 ce PC");
      if (e.status === 403) return (0, import_i18n2.tr)("Your Jellyfin account may not do that", "Ton compte Jellyfin n'y a pas droit");
      if (e.status === 404) return (0, import_i18n2.tr)("Jellyfin no longer has it", "Jellyfin ne l'a plus");
      return (0, import_i18n2.tr)(`Jellyfin refused (${e.status ?? "?"})`, `Jellyfin a refus\xE9 (${e.status ?? "?"})`);
    }
    return String(e?.message ?? e);
  }
  const target = () => picked === HERE ? void 0 : players.find((p) => p.deviceId === picked) ?? players[0];
  const here = createHere({
    signedIn,
    deviceId: () => account.deviceId,
    lang,
    now: deps.now,
    warn: (text) => ctx.log.warn(text),
    push: () => push(),
    extras: (itemId) => extras.get(itemId),
    loadExtras: (itemId) => loadExtras(itemId),
    nextOf: (seriesId) => {
      const { api: a, userId } = signedIn();
      return nextOf(a, userId, seriesId);
    }
  });
  const state = () => ({
    setup: !account.server ? "server" : !account.token ? "link" : "ok",
    server: account.server,
    user: account.token ? account.user : void 0,
    quick: quick ? { code: quick.code } : void 0,
    found,
    error,
    players,
    here: here.state(),
    // No app to drive: the Xeneon.
    target: target()?.deviceId ?? HERE,
    settings
  });
  function push() {
    const s = state();
    const text = JSON.stringify(s);
    if (text === sent) return;
    sent = text;
    ctx.broadcast("state", s);
  }
  function dropToken(why) {
    account = { deviceId: account.deviceId, server: account.server };
    saveAccount();
    here.drop();
    players = [];
    clearTimeout(timer);
    error = why;
    push();
  }
  async function guarded(fn) {
    try {
      return await fn();
    } catch (e) {
      const text = say(e);
      if (e instanceof ApiError) {
        ctx.log.warn(e.message);
        if (e.kind === "unauthorized" && account.token) dropToken(text);
      }
      throw new import_module2.ModuleError(text);
    }
  }
  function loadExtras(itemId) {
    if (extras.has(itemId)) return;
    extras.set(itemId, { chapters: [], segments: [] });
    for (const k of extras.keys()) {
      if (extras.size <= MAX_EXTRAS) break;
      extras.delete(k);
    }
    const { api: a, userId } = signedIn();
    void Promise.allSettled([
      a.get(`/Items/${itemId}`, { userId }),
      // 10.10 and later, and only with a plugin that finds them: nothing otherwise.
      a.get(`/MediaSegments/${itemId}`)
    ]).then(([item, seg]) => {
      if (item.status === "rejected") return void extras.delete(itemId);
      extras.set(itemId, {
        streams: item.value?.MediaStreams,
        chapters: toChapters(item.value?.Chapters),
        segments: seg.status === "fulfilled" ? toSegments(seg.value?.Items) : []
      });
      if (!stopped) void poll();
    });
  }
  function settle(next) {
    const now = deps.now();
    return next.map((p) => {
      const exp = expected.get(p.deviceId);
      if (exp && (exp.until <= now || !p.now)) expected.delete(p.deviceId);
      if (!p.now) {
        reported.delete(p.deviceId);
        return p;
      }
      const raw = p.now.position;
      let n = steady(players.find((x) => x.deviceId === p.deviceId)?.now, p.now, reported.get(p.deviceId), LATE_MS);
      reported.set(p.deviceId, raw);
      if (exp && exp.until > now) {
        const { until: _until, ...patch } = exp;
        n = { ...n, ...patch };
      }
      return { ...p, now: n };
    });
  }
  async function round() {
    const { api: a, userId } = signedIn();
    const raw = await a.get("/Sessions", { controllableByUserId: userId });
    if (!Array.isArray(raw)) throw new ApiError("refused", "/Sessions: unexpected answer");
    if (!account.token) return;
    for (const s of raw) if (s.NowPlayingItem?.Id && s.SupportsRemoteControl) loadExtras(s.NowPlayingItem.Id);
    players = settle(toPlayers(raw, (i) => extras.get(i), account.deviceId, deps.now(), lang()));
    error = void 0;
  }
  function poll() {
    if (polling) return polling;
    clearTimeout(timer);
    if (stopped || !account.token) return Promise.resolve();
    let wait = RETRY_MS;
    polling = round().then(() => {
      wait = players.some((p) => p.now) ? PLAYING_MS : IDLE_MS;
    }).catch((e) => {
      const text = say(e);
      if (e instanceof ApiError && e.kind === "unauthorized") return dropToken(text);
      if (error !== text) ctx.log.warn(e.message);
      error = text;
      players = [];
    }).finally(() => {
      polling = void 0;
      push();
      schedule(wait);
    });
    return polling;
  }
  function schedule(wait) {
    clearTimeout(timer);
    if (stopped || !account.token || ctx.clientCount() <= 0) return;
    timer = setTimeout(() => void poll(), wait);
    timer.unref?.();
  }
  function playerOf(deviceId) {
    const p = deviceId === void 0 ? target() : players.find((x) => x.deviceId === deviceId);
    if (!p) throw new import_module2.ModuleError((0, import_i18n2.tr)("This player is no longer there", "Ce lecteur n'est plus l\xE0"));
    return p;
  }
  async function command(p) {
    const { api: a } = signedIn();
    const player = playerOf(p.player);
    const n = player.now;
    const session = `/Sessions/${encodeURIComponent(player.id)}`;
    const expect = (patch) => {
      expected.set(player.deviceId, { ...expected.get(player.deviceId), ...patch, until: deps.now() + EXPECT_MS });
      players = players.map((x) => x.deviceId === player.deviceId && x.now ? { ...x, now: { ...x.now, ...patch } } : x);
      push();
    };
    const playstate = (c, q) => a.send("POST", `${session}/Playing/${c}`, q);
    const general = (Name, args) => a.send("POST", `${session}/Command`, void 0, { Name, Arguments: args ?? {} });
    const seek = async (to) => {
      const position = Math.max(0, n?.duration ? Math.min(to, n.duration - 1e3) : to);
      await playstate("Seek", { seekPositionTicks: ticks(position) });
      expect({ position, at: deps.now() });
    };
    const name = p.name;
    if (typeof name !== "string") throw invalid();
    if (PLAIN.has(name)) return general(name);
    if (!n) throw new import_module2.ModuleError((0, import_i18n2.tr)("Nothing is playing there", "Rien n'est en lecture dessus"));
    switch (name) {
      case "playpause": {
        const pause = typeof p.value === "boolean" ? p.value : !n.paused;
        await playstate(pause ? "Pause" : "Unpause");
        return expect({ paused: pause, position: positionAt(n, deps.now()), at: deps.now() });
      }
      case "stop":
        return playstate("Stop");
      case "next":
        return playstate("NextTrack");
      case "previous":
        return playstate("PreviousTrack");
      case "seek":
        return seek(num(p.value, 0, Number.MAX_SAFE_INTEGER / 1e4));
      case "skip":
        return seek(positionAt(n, deps.now()) + num(p.value, -6e5, 6e5));
      case "volume": {
        const volume = Math.round(num(p.value, 0, 100));
        await general("SetVolume", { Volume: String(volume) });
        return expect({ volume });
      }
      case "mute": {
        const muted = typeof p.value === "boolean" ? p.value : !n.muted;
        await general(muted ? "Mute" : "Unmute");
        return expect({ muted });
      }
      case "audio": {
        const track = n.audio.find((t) => t.index === p.value);
        if (!track) throw invalid();
        await general("SetAudioStreamIndex", { Index: String(track.index) });
        return expect({ audioIndex: track.index });
      }
      case "subtitles": {
        const index = p.value === -1 ? -1 : n.subs.find((t) => t.index === p.value)?.index;
        if (index === void 0) throw invalid();
        await general("SetSubtitleStreamIndex", { Index: String(index) });
        return expect({ subIndex: index });
      }
      default:
        throw new import_module2.ModuleError((0, import_i18n2.tr)(`unknown command "${name}"`, `commande inconnue \xAB ${name} \xBB`));
    }
  }
  const cards = (raw) => (raw ?? []).filter((i) => i.Id).map((i) => toItem(i, lang()));
  async function libraries() {
    const { api: a, userId } = signedIn();
    const r = await a.get("/UserViews", { userId });
    return (r.Items ?? []).filter((v) => v.Id && v.CollectionType !== "livetv" && v.CollectionType !== "books").map((v) => ({ id: v.Id, name: v.Name || "?", type: v.CollectionType ?? "" }));
  }
  async function home() {
    const { api: a, userId } = signedIn();
    const [libs, resume, next] = await Promise.all([
      libraries(),
      a.get("/UserItems/Resume", { userId, limit: 16, mediaTypes: "Video", enableTotalRecordCount: false }),
      a.get("/Shows/NextUp", { userId, limit: 16, enableResumable: false, enableTotalRecordCount: false })
    ]);
    const latest = await Promise.all(
      libs.filter((l) => LATEST.has(l.type)).slice(0, 6).map(async (library) => ({ library, items: cards(await a.get("/Items/Latest", { userId, parentId: library.id, limit: 20 }).catch(() => [])) }))
    );
    return { resume: cards(resume.Items), nextUp: cards(next.Items), latest: latest.filter((l) => l.items.length), libraries: libs };
  }
  async function browse(p) {
    const { api: a, userId } = signedIn();
    const start = Math.round(num(p.start ?? 0, 0, 1e6));
    const search = typeof p.search === "string" ? p.search.trim().slice(0, 100) : "";
    let query;
    if (search) query = { searchTerm: search, recursive: true, includeItemTypes: "Movie,Series,Episode,MusicAlbum,Audio,Video,BoxSet" };
    else {
      const type = typeof p.type === "string" ? p.type : "";
      const types = Object.hasOwn(LIBRARY_TYPES, type) ? LIBRARY_TYPES[type] : void 0;
      const sort = typeof p.sort === "string" && Object.hasOwn(SORTS, p.sort) ? SORTS[p.sort] : SORTS.name;
      query = { parentId: id(p.library), recursive: types ? true : void 0, includeItemTypes: types, ...sort, filters: p.unplayed === true ? "IsUnplayed" : void 0 };
    }
    const r = await a.get("/Items", { userId, startIndex: start, limit: PAGE, ...query });
    const items = cards(r.Items);
    return { items, total: r.TotalRecordCount ?? items.length, start };
  }
  const nextOf = async (a, userId, seriesId) => {
    const r = await a.get("/Shows/NextUp", { userId, seriesId, limit: 1 }).catch(() => void 0);
    if (r?.Items?.[0]) return r.Items[0];
    const all = await a.get(`/Shows/${seriesId}/Episodes`, { userId, limit: 100, enableImages: false });
    return all.Items?.find((e) => e.ParentIndexNumber !== 0) ?? all.Items?.[0];
  };
  async function detail(p) {
    const { api: a, userId } = signedIn();
    const raw = await a.get(`/Items/${id(p.id)}`, { userId });
    const d = toDetail(raw, lang());
    const childrenOf = async (parentId, sortBy) => cards((await a.get("/Items", { userId, parentId, limit: 200, sortBy })).Items);
    if (d.kind === "season" && raw.SeriesId) return detail({ id: raw.SeriesId, season: raw.Id });
    if (d.kind === "series") {
      const [seasons, next] = await Promise.all([a.get(`/Shows/${d.id}/Seasons`, { userId }), nextOf(a, userId, d.id)]);
      d.seasons = cards(seasons.Items);
      d.next = next && toItem(next, lang());
      const wanted = typeof p.season === "string" ? p.season : next?.SeasonId;
      d.season = (d.seasons.find((s) => s.id === wanted) ?? d.seasons[0])?.id;
      if (d.season) d.children = cards((await a.get(`/Shows/${d.id}/Episodes`, { userId, seasonId: d.season })).Items);
    } else if (d.kind === "album") d.children = await childrenOf(d.id, "ParentIndexNumber,IndexNumber,SortName");
    else if (d.kind === "folder" || d.kind === "artist") d.children = await childrenOf(d.id);
    return d;
  }
  async function play(p) {
    const { api: a, userId } = signedIn();
    const mode = p.mode;
    if (typeof mode !== "string" || !Object.hasOwn(PLAY, mode)) throw invalid();
    const onScreen = p.player === HERE || p.player === void 0 && !target();
    const player = onScreen ? void 0 : playerOf(p.player);
    let item = await a.get(`/Items/${id(p.id)}`, { userId });
    if (!player) {
      if (typeof p.client !== "string" || !/^[\w-]{8,64}$/.test(p.client)) throw invalid();
      await here.play(item, mode, p.client, readCan(p.can));
      return { player: (0, import_i18n2.tr)("the Xeneon", "le Xeneon") };
    }
    if (item.Type === "Series" && mode !== "shuffle") {
      const next = await nextOf(a, userId, item.Id);
      if (!next?.Id) throw new import_module2.ModuleError((0, import_i18n2.tr)("This series has no episode", "Cette s\xE9rie n'a pas d'\xE9pisode"));
      item = next;
    }
    const at = mode === "resume" ? item.UserData?.PlaybackPositionTicks ?? 0 : 0;
    await a.send("POST", `/Sessions/${encodeURIComponent(player.id)}/Playing`, { playCommand: PLAY[mode], itemIds: item.Id, startPositionTicks: at || void 0 });
    if (picked !== player.deviceId) {
      picked = player.deviceId;
      saveSettings();
    }
    return { player: player.device };
  }
  async function setServer(typed) {
    if (typeof typed !== "string") throw invalid();
    const urls = candidates(typed.slice(0, 300));
    if (!urls.length) throw new import_module2.ModuleError((0, import_i18n2.tr)("This is not an address", "Ce n'est pas une adresse"));
    let server;
    for (const url of urls) {
      try {
        server = await probe(url, deps.fetch);
        break;
      } catch {
      }
    }
    if (!server) throw new import_module2.ModuleError((0, import_i18n2.tr)("No Jellyfin server answers at this address", "Aucun serveur Jellyfin ne r\xE9pond \xE0 cette adresse"));
    if (tooOld(server.version)) throw new import_module2.ModuleError((0, import_i18n2.tr)(`This server runs Jellyfin ${server.version}: 10.9 or newer is needed`, `Ce serveur est en Jellyfin ${server.version} : il faut la 10.9 ou plus r\xE9cente`));
    endQuick();
    account = { deviceId: account.deviceId, server };
    saveAccount();
    players = [];
    error = void 0;
    here.drop();
    push();
    await startQuick();
  }
  function endQuick() {
    clearTimeout(quickTimer);
    quick = void 0;
  }
  async function startQuick() {
    if (!account.server || account.token) return;
    if (quick && quick.until > deps.now()) return;
    endQuick();
    try {
      const r = await api().send("POST", "/QuickConnect/Initiate");
      if (!r?.Code || !r.Secret) throw new ApiError("refused", "/QuickConnect/Initiate: unexpected answer");
      quick = { code: r.Code, secret: r.Secret, until: deps.now() + QUICK_LIFE_MS };
      error = void 0;
      waitQuick();
    } catch (e) {
      ctx.log.warn(`Quick Connect: ${e.message}`);
      error = e instanceof ApiError && e.kind === "unauthorized" ? (0, import_i18n2.tr)("Quick Connect is off on this server: turn it on in Jellyfin's Dashboard \u2192 General", "Quick Connect est d\xE9sactiv\xE9 sur ce serveur : active-le dans le Tableau de bord de Jellyfin \u2192 G\xE9n\xE9ral") : say(e);
    }
    push();
  }
  function waitQuick() {
    clearTimeout(quickTimer);
    quickTimer = setTimeout(() => void checkQuick(), QUICK_POLL_MS);
    quickTimer.unref?.();
  }
  async function checkQuick() {
    const q = quick;
    if (!q || stopped) return;
    if (q.until <= deps.now()) {
      endQuick();
      return push();
    }
    try {
      const r = await api().get("/QuickConnect/Connect", { secret: q.secret });
      if (quick !== q) return;
      if (r?.Authenticated) {
        const auth = await api().send("POST", "/Users/AuthenticateWithQuickConnect", void 0, { Secret: q.secret });
        if (quick !== q) return;
        if (!auth?.AccessToken || !auth.User?.Id) throw new ApiError("refused", "sign-in: unexpected answer");
        endQuick();
        account = { ...account, token: auth.AccessToken, userId: auth.User.Id, user: auth.User.Name };
        saveAccount();
        error = void 0;
        ctx.log.info("signed in with Quick Connect");
        push();
        return void poll();
      }
    } catch (e) {
      if (quick !== q) return;
      if (!(e instanceof ApiError && e.kind === "offline")) {
        ctx.log.warn(`Quick Connect: ${e.message}`);
        endQuick();
        return push();
      }
    }
    waitQuick();
  }
  async function signOut(forgetServer) {
    await here.stop();
    if (account.token) await api().send("POST", "/Sessions/Logout").catch((e) => ctx.log.warn(`sign-out: ${e.message}`));
    endQuick();
    clearTimeout(timer);
    account = { deviceId: account.deviceId, server: forgetServer ? void 0 : account.server };
    saveAccount();
    players = [];
    extras.clear();
    error = void 0;
    push();
  }
  return {
    info: { id: JF_ID, name: "EdgeFin", version: "1.0.0" },
    start(context) {
      ctx = context;
      stopped = false;
      const a = read("account.json");
      account = a && typeof a.deviceId === "string" && a.deviceId ? a : { deviceId: `raidtech-edge-${(0, import_node_crypto2.randomBytes)(8).toString("hex")}` };
      if (!a?.deviceId) saveAccount();
      const s = read("settings.json");
      for (const k of Object.keys(DEFAULTS)) if (typeof s?.[k] === "boolean") settings[k] = s[k];
      if (typeof s?.target === "string") picked = s.target;
      offLang = (0, import_i18n2.onLangChange)(() => void poll());
      if (ctx.clientCount() > 0) void poll();
    },
    stop() {
      stopped = true;
      clearTimeout(timer);
      endQuick();
      offLang?.();
      void here.stop();
    },
    onClientsChanged(count) {
      if (count <= 0) clearTimeout(timer);
      else void poll();
    },
    async handle(action, payload) {
      const p = typeof payload === "object" && payload !== null && !Array.isArray(payload) ? payload : {};
      switch (action) {
        case "state":
          return state();
        case "refresh":
          await poll();
          return state();
        case "discover":
          found = await deps.discover();
          push();
          return state();
        case "server":
          await guarded(() => setServer(p.address));
          return state();
        case "link":
          await startQuick();
          return state();
        case "sign-out":
          await signOut(p.server === true);
          return state();
        case "settings":
          for (const k of Object.keys(DEFAULTS)) if (typeof p[k] === "boolean") settings = { ...settings, [k]: p[k] };
          saveSettings();
          push();
          return state();
        case "target":
          picked = p.player === HERE ? HERE : playerOf(p.player).deviceId;
          if (picked !== HERE) await here.stop();
          saveSettings();
          push();
          return state();
        case "command":
          await guarded(async () => command(p));
          schedule(600);
          return null;
        case "play": {
          const r = await guarded(() => play(p));
          schedule(1e3);
          return r;
        }
        case "here":
          await guarded(() => here.said(p));
          return state();
        case "home":
          return guarded(home);
        case "browse":
          return guarded(() => browse(p));
        case "detail":
          return guarded(() => detail(p));
        case "mark":
          return guarded(async () => {
            const { api: a, userId } = signedIn();
            if (typeof p.value !== "boolean" || p.what !== "played" && p.what !== "favorite") throw invalid();
            await a.send(p.value ? "POST" : "DELETE", `/${p.what === "played" ? "UserPlayedItems" : "UserFavoriteItems"}/${id(p.id)}`, { userId });
            return null;
          });
        default:
          throw new import_module2.ModuleError((0, import_i18n2.tr)(`unknown action "${action}"`, `action inconnue \xAB ${action} \xBB`));
      }
    },
    /** Pictures and what plays here, fetched from the server: the Edge never needs its address, and they work over https too. */
    async http(subPath, req, res) {
      if (await here.http(subPath, req, res)) return true;
      if (subPath === "/hls.js" && req.method === "GET") {
        res.writeHead(200, { "Content-Type": "text/javascript; charset=utf-8", "Cache-Control": "no-cache", "X-Content-Type-Options": "nosniff" });
        res.end(await import_node_fs.default.promises.readFile((0, import_runtime.resourcePath)("hls.js")));
        return true;
      }
      const want = req.method === "GET" ? readImg(subPath) : void 0;
      if (!want) return false;
      const tag = new URL(req.url ?? "/", "http://localhost").searchParams.get("tag") ?? "";
      try {
        const { api: a } = signedIn();
        const r = await a.raw(`/Items/${want.id}/Images/${want.type}`, { maxWidth: want.width, quality: 88, tag: /^[\w-]{1,128}$/.test(tag) ? tag : void 0 });
        const type = r.headers.get("content-type") ?? "";
        if (!/^image\/(jpeg|png|webp|gif|avif)$/i.test(type)) throw new Error("not a picture");
        const body = Buffer.from(await r.arrayBuffer());
        res.writeHead(200, { "Content-Type": type, "Cache-Control": "max-age=604800", "X-Content-Type-Options": "nosniff" });
        res.end(body);
      } catch {
        res.writeHead(404, { "Content-Type": "text/plain" });
        res.end("Not found");
      }
      return true;
    }
  };
}
var hub_default = () => createJellyfin();
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  createJellyfin
});
