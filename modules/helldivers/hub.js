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

// modules/helldivers/hub.ts
var hub_exports = {};
__export(hub_exports, {
  default: () => createDiverLinkModule
});
module.exports = __toCommonJS(hub_exports);
var import_node_fs = __toESM(require("node:fs"), 1);
var import_node_path = __toESM(require("node:path"), 1);
var import_i18n = __toESM(require_i18n(), 1);
var import_module = __toESM(require_module(), 1);

// modules/helldivers/names.ts
var SMALL = /* @__PURE__ */ new Set(["de", "du", "des", "la", "le", "les", "et", "of", "the", "and", "d", "l", "\xE0", "aux", "en"]);
function titleCase(name) {
  const words = name.trim().toLowerCase().split(/\s+/);
  return words.map(
    (w, i) => w.split(/([-'’])/).map((part, j, parts) => {
      if (!part || /^[-'’]$/.test(part)) return part;
      if ((i > 0 || j > 0) && SMALL.has(part) && parts[j + 1] !== "-") return part;
      if (/^(?=[ivxlc]+$)[ivxlc]{1,5}$/.test(part) && (i > 0 || j > 0)) return part.toUpperCase();
      if (/^[a-z]{1,2}$/.test(part) && parts.length > 1 && j === 0 && !SMALL.has(part)) return part.toUpperCase();
      return part.charAt(0).toUpperCase() + part.slice(1);
    }).join("")
  ).join(" ").replace(/(\w)'S\b/g, "$1's");
}
function compactPlanets(raw) {
  const table = {};
  for (const [index, p] of Object.entries(raw)) {
    if (!/^\d{1,4}$/.test(index) || typeof p?.name !== "string") continue;
    const en = titleCase(p.names?.["en-US"] ?? p.name);
    const fr = p.names?.["fr-FR"] ? titleCase(p.names["fr-FR"]) : en;
    table[index] = [en, fr, typeof p.sector === "string" ? p.sector : ""];
  }
  return table;
}

// modules/helldivers/planets.json
var planets_default = {
  "0": ["Super Earth", "Super-Terre", "Sol"],
  "1": ["Klen Dahth II", "Klen Dahth II", "Altus"],
  "2": ["Pathfinder V", "Cherchevoie V", "Altus"],
  "3": ["Widow's Harbor", "Port-Veuve", "Altus"],
  "4": ["New Haven", "Nouveau Havre", "Altus"],
  "5": ["Pilen V", "Pilen V", "Altus"],
  "6": ["Hydrofall Prime", "Hydrofall Prime", "Barnard"],
  "7": ["Zea Rugosia", "Zea Rugosia", "Ferris"],
  "8": ["Darrowsport", "Darrowsport", "Barnard"],
  "9": ["Fornskogur II", "Fornskogur II", "Barnard"],
  "10": ["Midasburg", "Midasbourg", "Barnard"],
  "11": ["Cerberus IIIC", "Cerberus IIIC", "Cancri"],
  "12": ["Prosperity Falls", "Prosperity Falls", "Cancri"],
  "13": ["Okul VI", "Okul VI", "Gothmar"],
  "14": ["Martyr's Bay", "Baie du Martyr", "Cantolus"],
  "15": ["Freedom Peak", "Pic Libert\xE9", "Cantolus"],
  "16": ["Fort Union", "Fort Union", "Orion"],
  "17": ["Kelvinor", "Kelvinor", "Cantolus"],
  "18": ["Wraith", "Spectre", "Idun"],
  "19": ["Igla", "Igla", "Kelvin"],
  "20": ["New Kiruna", "N\xE9o-Kiruna", "Kelvin"],
  "21": ["Fort Justice", "Fort Justice", "Kelvin"],
  "22": ["Zegema Paradise", "Zegema Paradise", "Kelvin"],
  "23": ["Providence", "Providence", "Iptus"],
  "24": ["Primordia", "Primordia", "Iptus"],
  "25": ["Sulfura", "Sulfura", "Celeste"],
  "26": ["Nublaria I", "Nublaria I", "Celeste"],
  "27": ["Krakatwo", "Krakundeu", "Celeste"],
  "28": ["Volterra", "Volterra", "Korpus"],
  "29": ["Crucible", "Creuset", "Korpus"],
  "30": ["Veil", "Veil", "Barnard"],
  "31": ["Marre IV", "Marre IV", "Barnard"],
  "32": ["Fort Sanctuary", "Fort Sanctuaire", "Cancri"],
  "33": ["Seyshel Beach", "C\xF4te Seyshel", "Cancri"],
  "34": ["Hellmire", "Bourbefeu", "Mirin"],
  "35": ["Effluvia", "Effluvia", "Cancri"],
  "36": ["Solghast", "Solghast", "Gothmar"],
  "37": ["Diluvia", "Diluvia", "Gothmar"],
  "38": ["Viridia Prime", "Viridia Prime", "Cantolus"],
  "39": ["Obari", "Obari", "Cantolus"],
  "40": ["Myradesh", "Myradesh", "Idun"],
  "41": ["Atrama", "Atrama", "Idun"],
  "42": ["Emeria", "Em\xE9ria", "Kelvin"],
  "43": ["Barabos", "Barabos", "Marspira"],
  "44": ["Fenmire", "Fenmire", "Marspira"],
  "45": ["Mastia", "Mastia", "Marspira"],
  "46": ["Shallus", "Shallus", "Talus"],
  "47": ["Krakabos", "Krakabos", "Iptus"],
  "48": ["Iridica", "Iridica", "Iptus"],
  "49": ["Azterra", "Azterra", "Orion"],
  "50": ["Azur Secundus", "Azur Secundus", "Sten"],
  "51": ["Ivis", "Ivis", "Celeste"],
  "52": ["Slif", "Slif", "Celeste"],
  "53": ["Caramoor", "Caramour", "Korpus"],
  "54": ["Kharst", "Kharst", "Gallux"],
  "55": ["Eukoria", "Eukoria", "Morgon"],
  "56": ["Myrium", "Myrium", "Morgon"],
  "57": ["Kerth Secundus", "Kerth Secundus", "Rictus"],
  "58": ["Parsh", "Parsh", "Rictus"],
  "59": ["Reaf", "Riif", "Saleria"],
  "60": ["Irulta", "Irulta", "Saleria"],
  "61": ["Emorath", "Emorath", "Meridian"],
  "62": ["Ilduna Prime", "Ilduna Prime", "Meridian"],
  "63": ["Maw", "Maw", "Idun"],
  "64": ["Meridia", "M\xE9ridia", "Umlaut"],
  "65": ["Borea", "Bor\xE9a", "Sagan"],
  "66": ["Curia", "Curia", "Marspira"],
  "67": ["Tarsh", "Tarsh", "Marspira"],
  "68": ["Shelt", "Shelt", "Talus"],
  "69": ["Imber", "Imber", "Talus"],
  "70": ["Blistica", "Blistica", "Gellert"],
  "71": ["Ratch", "Ratch", "Iptus"],
  "72": ["Julheim", "Julheim", "Nanos"],
  "73": ["Valgaard", "Valgaard", "Iptus"],
  "74": ["Arkturus", "Arkturus", "Arturion"],
  "75": ["Esker", "Esker", "Falstaff"],
  "76": ["Terrek", "Terrek", "Orion"],
  "77": ["Cirrus", "Cirrus", "Orion"],
  "78": ["Crimsica", "Crimsica", "Draco"],
  "79": ["Heeth", "H\xEFs", "Orion"],
  "80": ["Veld", "Veld", "Orion"],
  "81": ["Alta V", "Alta V", "Korpus"],
  "82": ["Ursica XI", "Ursica XI", "Borgus"],
  "83": ["Inari", "Inari", "Korpus"],
  "84": ["Skaash", "Skaash", "Ursa"],
  "85": ["Moradesh", "Moradesh", "Celeste"],
  "86": ["Rasp", "Rasp", "Gallux"],
  "87": ["Bashyr", "Bashyr", "Gallux"],
  "88": ["Regnus", "Regnus", "Morgon"],
  "89": ["Mog", "Mog", "Morgon"],
  "90": ["Valmox", "Valmox", "Rictus"],
  "91": ["Iro", "Iro", "Rictus"],
  "92": ["Grafmere", "Grafmere", "Rictus"],
  "93": ["New Stockholm", "N\xE9o-Stockholm", "Hanzo"],
  "94": ["Oasis", "Oasis", "Rictus"],
  "95": ["Genesis Prime", "G\xE9n\xE9sis Prime", "Rictus"],
  "96": ["Outpost 32", "Avant-Poste 32", "Saleria"],
  "97": ["Calypso", "Calypso", "Saleria"],
  "98": ["Elysian Meadows", "Pr\xE9-\xC9lysien", "Guang"],
  "99": ["Sangis", "Sangis", "Omega"],
  "100": ["Trandor", "Trandor", "Sten"],
  "101": ["East Iridium Trading Bay", "Comptoir Est d'Iridium", "Tarragon"],
  "102": ["Liberty Ridge", "Cr\xEAte Libert\xE9", "Meridian"],
  "103": ["Baldrick Prime", "Baldrick Prime", "Meridian"],
  "104": ["The Weir", "Weir", "Theseus"],
  "105": ["Kuper", "Kuper", "Theseus"],
  "106": ["Oslo Station", "Station Oslo", "Sagan"],
  "107": ["P\xF6pli IX", "P\xF6pli IX", "Xzar"],
  "108": ["Gunvald", "Gunvald", "Sagan"],
  "109": ["Dolph", "Dolph", "Nanos"],
  "110": ["Bekvam III", "Bekvam III", "Nanos"],
  "111": ["Duma Tyr", "Duma Tyr", "Nanos"],
  "112": ["Vernen Wells", "Vernen Wells", "Hydra"],
  "113": ["Aesir Pass", "Passe d'Aesir", "Hydra"],
  "114": ["Aurora Bay", "Baie Aurore", "Valdis"],
  "115": ["Penta", "Penta", "Lacaille"],
  "116": ["Gaellivare", "Gaellivare", "Talus"],
  "117": ["Vog-Sojoth", "Vog-Sojoth", "Tanis"],
  "118": ["Kirrik", "Kirrik", "Arturion"],
  "119": ["Mortax Prime", "Mortax Prime", "Arturion"],
  "120": ["Wilford Station", "Station Wilford", "Arturion"],
  "121": ["Pioneer II", "Pionnier II", "Arturion"],
  "122": ["Erson Sands", "Sables d'Erson", "Falstaff"],
  "123": ["Socorro III", "Socorro III", "Falstaff"],
  "124": ["Bore Rock", "Fore-Pierre", "Falstaff"],
  "125": ["Fenrir III", "Fenrir III", "Umlaut"],
  "126": ["Turing", "Turing", "Umlaut"],
  "127": ["Angel's Venture", "P\xE9riple de l'Ange", "Orion"],
  "128": ["Darius II", "Darius II", "Borgus"],
  "129": ["Acamar IV", "Acamar IV", "Jin Xi"],
  "130": ["Achernar Secundus", "Achernar Secundus", "Borgus"],
  "131": ["Achird III", "Achird III", "Borgus"],
  "132": ["Acrab XI", "Acrab XI", "Ursa"],
  "133": ["Acrux IX", "Acrux IX", "Ursa"],
  "134": ["Acubens Prime", "Acubens Prime", "Gallux"],
  "135": ["Adhara", "Adhara", "Gallux"],
  "136": ["Afoyay Bay", "Baie d'Afoyay", "Gallux"],
  "137": ["Ain-5", "Ain-5", "Hanzo"],
  "138": ["Alairt III", "Alairt III", "Hanzo"],
  "139": ["Alamak VII", "Alamak VII", "Hanzo"],
  "140": ["Alaraph", "Alaraph", "Akira"],
  "141": ["Alathfar XI", "Alathfar XI", "Akira"],
  "142": ["Andar", "Andar", "Akira"],
  "143": ["Asperoth Prime", "Asperoth Prime", "Akira"],
  "144": ["Bellatrix", "Bellatrix", "Guang"],
  "145": ["Botein", "Botein", "Guang"],
  "146": ["Osupsam", "Osupsam", "Tarragon"],
  "147": ["Brink-2", "Brink-2", "Tarragon"],
  "148": ["Bunda Secundus", "Bunda Secundus", "Tarragon"],
  "149": ["Canopus", "Canopus", "Tarragon"],
  "150": ["Caph", "Caph", "Theseus"],
  "151": ["Castor", "Kastor", "Theseus"],
  "152": ["Durgen", "Durgen", "Severin"],
  "153": ["Draupnir", "Draupnir", "Xzar"],
  "154": ["Mort", "Gort", "Xzar"],
  "155": ["Ingmar", "Ingmar", "Xzar"],
  "156": ["Charbal-VII", "Charbal-VII", "Andromeda"],
  "157": ["Charon Prime", "Charon Prime", "Andromeda"],
  "158": ["Choepessa IV", "Choepessa IV", "Trigon"],
  "159": ["Choohe", "Choohe", "Lacaille"],
  "160": ["Chort Bay", "Baie de Chort", "Lacaille"],
  "161": ["Claorell", "Claorell", "Tanis"],
  "162": ["Clasa", "Clasa", "Tanis"],
  "163": ["Demiurg", "Demiurg", "Tanis"],
  "164": ["Deneb Secundus", "Deneb Secundus", "Arturion"],
  "165": ["Electra Bay", "Baie d'Electra", "Arturion"],
  "166": ["Enuliale", "Enuliale", "L'estrade"],
  "167": ["Epsilon Phoencis VI", "Epsilon Phoencis VI", "L'estrade"],
  "168": ["Erata Prime", "Erata Prime", "Umlaut"],
  "169": ["Estanu", "Estanu", "Draco"],
  "170": ["Fori Prime", "Fori Prime", "Draco"],
  "171": ["Gacrux", "Gacrux", "Jin Xi"],
  "172": ["Gar Haren", "Gar Haren", "Jin Xi"],
  "173": ["Gatria", "Gatria", "Jin Xi"],
  "174": ["Gemma", "Gemma", "Ursa"],
  "175": ["Grand Errant", "Grand Errant", "Farsight"],
  "176": ["Hadar", "Hadar", "Ferris"],
  "177": ["Haka", "Haka", "Leo"],
  "178": ["Haldus", "Haldus", "Ferris"],
  "179": ["Halies Port", "Port d'Hali\xE8s", "Leo"],
  "180": ["Herthon Secundus", "Herthon Secundus", "Ferris"],
  "181": ["Hesoe Prime", "Hesoe Prime", "Rigel"],
  "182": ["Heze Bay", "Baie de H\xEAze", "Hanzo"],
  "183": ["Hort", "Hort", "Rigel"],
  "184": ["Hydrobius", "Hydrobius", "Omega"],
  "185": ["Karlia", "Karlia", "Omega"],
  "186": ["Keid", "Keid", "Akira"],
  "187": ["Khandark", "Khandark", "Guang"],
  "188": ["Klaka 5", "Klaka 5", "Alstrad"],
  "189": ["Kneth Port", "Port de Kneth", "Alstrad"],
  "190": ["Kraz", "Kraz", "Alstrad"],
  "191": ["Kuma", "Kuma", "Hawking"],
  "192": ["Lastofe", "Lastofe", "Theseus"],
  "193": ["Leng Secundus", "Leng Secundus", "Quintus"],
  "194": ["Lesath", "Lesath", "Lacaille"],
  "195": ["Maia", "Maia", "Severin"],
  "196": ["Malevelon Creek", "Crique de Malevelon", "Severin"],
  "197": ["Mantes", "Mantiz", "Xzar"],
  "198": ["Marfark", "Marfark", "Andromeda"],
  "199": ["Martale", "Martale", "Andromeda"],
  "200": ["Matar Bay", "Baie de Matar", "Andromeda"],
  "201": ["Meissa", "Meissa", "Ymir"],
  "202": ["Mekbuda", "Mekbuda", "Valdis"],
  "203": ["Menkent", "Menkent", "Hydra"],
  "204": ["Merak", "Merak", "Valdis"],
  "205": ["Merga IV", "Merga IV", "Valdis"],
  "206": ["Minchir", "Minchir", "Gellert"],
  "207": ["Mintoria", "Mintoria", "Gellert"],
  "208": ["Mordia 9", "Mordia 9", "Hawking"],
  "209": ["Nabatea Secundus", "Nabatea Secundus", "L'estrade"],
  "210": ["Navi VII", "Navi VII", "L'estrade"],
  "211": ["Nivel 43", "Nivel 43", "Mirin"],
  "212": ["Oshaune", "Oshaune", "Mirin"],
  "213": ["Overgoe Prime", "Overgoe Prime", "Sten"],
  "214": ["Pandion-XXIV", "Pandion-XXIV", "Jin Xi"],
  "215": ["Partion", "Partion", "Sten"],
  "216": ["Peacock", "Peacock", "Sten"],
  "217": ["Phact Bay", "Baie de Phact", "Jin Xi"],
  "218": ["Pherkad Secundus", "Pherkad Secundus", "Farsight"],
  "219": ["Polaris Prime", "Polaris Prime", "Farsight"],
  "220": ["Pollux 31", "Pollux 31", "Farsight"],
  "221": ["Prasa", "Prasa", "Farsight"],
  "222": ["Propus", "Propus", "Leo"],
  "223": ["Ras Algethi", "Ras Algethi", "Leo"],
  "224": ["RD-4", "RD-4", "Rigel"],
  "225": ["Rogue 5", "Rogue 5", "Rigel"],
  "226": ["Rirga Bay", "Baie de Rirga", "Rigel"],
  "227": ["Seasse", "Siji", "Omega"],
  "228": ["Senge 23", "Sengay 23", "Omega"],
  "229": ["Setia", "S\xE9tia", "Omega"],
  "230": ["Shete", "Shitay", "Xi Tauri"],
  "231": ["Siemnot", "Siemnoth", "Xi Tauri"],
  "232": ["Sirius", "Sirius", "Xi Tauri"],
  "233": ["Skat Bay", "Baie de Skat", "Xi Tauri"],
  "234": ["Spherion", "Sph\xE9rion", "Quintus"],
  "235": ["Stor Tha Prime", "Stor Tha Prime", "Quintus"],
  "236": ["Stout", "Stout", "Quintus"],
  "237": ["Termadon", "Termadon", "Quintus"],
  "238": ["Tibit", "Tixxit", "Severin"],
  "239": ["Tien Kwan", "Tien Kwan", "Theseus"],
  "240": ["Troost", "Troust", "Trigon"],
  "241": ["Ubanea", "Ubanea", "Severin"],
  "242": ["Ustotu", "Ustotu", "Trigon"],
  "243": ["Vandalon IV", "Vandalon IV", "Trigon"],
  "244": ["Varylia 5", "Varylia 5", "Trigon"],
  "245": ["Wasat", "Wasat", "Ymir"],
  "246": ["Vega Bay", "Baie de V\xE9ga", "Ymir"],
  "247": ["Wezen", "Wezen", "Ymir"],
  "248": ["Vindemitarix Prime", "Vindemitarix Prime", "Valdis"],
  "249": ["X-45", "X-45", "Ymir"],
  "250": ["Yed Prior", "Yed Prior", "Tanis"],
  "251": ["Zefia", "Z\xE9fia", "Tanis"],
  "252": ["Zosma", "Zosma", "Gellert"],
  "253": ["Zzaniah Prime", "Zzaniah Prime", "Gellert"],
  "254": ["Skitter", "Skitter", "Hawking"],
  "255": ["Euphoria III", "Euphoria III", "Hawking"],
  "256": ["Diaspora X", "Diaspora X", "L'estrade"],
  "257": ["Gemstone Bluffs", "Falaise des Gemmes", "L'estrade"],
  "258": ["Zagon Prime", "Zagon Prime", "Mirin"],
  "259": ["Omicron", "Omicron", "L'estrade"],
  "260": ["Cyberstan", "Cyberstan", "Valdis"],
  "261": ["Fury", "Furia", "Xzar"],
  "262": ["K", "K", "Trigon"],
  "264": ["New Insight", "Nouvelle-Vision", "TBD"],
  "265": ["Wayward", "R\xE9tif", "TBD"],
  "266": ["Mox", "Mox", "Trigon"],
  "267": ["Big Rock", "Gros-Roc", "Sten"],
  "268": ["Luxuriant", "Luxuriance", "Jin Xi"],
  "269": ["Brilliance", "\xC9clat", "Orion"],
  "270": ["Fronteria", "Front\xE9ria", "Umlaut"],
  "271": ["Zygos", "Zygos", "Orion"],
  "272": ["Basquine VIII", "Basquine VIII", "Rigel"],
  "273": ["Alderidge Cove", "Crique d'Alderidge", "Guang"],
  "274": ["Uvp Alpha", "Uvp Alpha", "TBD"],
  "275": ["Uvp Gamma", "Uvp Gamma", "Void"],
  "276": ["Void Source Planet", "Void Source Planet", "Void"],
  "277": ["Uvp Delta", "Uvp Delta", "Void"],
  "278": ["Uvp Alpha", "Uvp Alpha", "Void"],
  "279": ["Uvp Beta", "Uvp B\xEAta", "Void"],
  "280": ["Senge 23", "Sengay 23", "Void"],
  "281": ["Hydrobius", "Hydrobius", "Void"]
};

// modules/helldivers/types.ts
var HD_ID = "helldivers";

// modules/helldivers/war.ts
var tr = (lang, en, fr) => lang === "fr" ? fr : en;
var planetName = (names, index, lang) => names[index]?.[lang === "fr" ? 1 : 0] ?? tr(lang, `Planet ${index}`, `Plan\xE8te ${index}`);
var isFaction = (n) => n === 1 || n === 2 || n === 3 || n === 4;
function factionName(f, lang, plural = true) {
  switch (f) {
    case 1:
      return tr(lang, "Super Earth", "Super-Terre");
    case 2:
      return plural ? tr(lang, "Terminids", "Terminides") : tr(lang, "Terminid", "Terminide");
    case 3:
      return plural ? tr(lang, "Automatons", "Automates") : tr(lang, "Automaton", "Automate");
    case 4:
      return plural ? tr(lang, "Illuminate", "Illumin\xE9s") : tr(lang, "Illuminate", "Illumin\xE9");
    default:
      return tr(lang, "enemies", "ennemis");
  }
}
var orderPlanets = (a) => (a?.setting.tasks ?? []).flatMap((t) => {
  const i = t.valueTypes.indexOf(12);
  return i >= 0 && t.values[i] > 0 ? [t.values[i]] : [];
});
function readOrder(a, fetchedAt, names, lang) {
  if (!a?.setting) return null;
  const tasks = a.setting.tasks.map((t, i) => {
    const val = (type) => {
      const k = t.valueTypes.indexOf(type);
      return k >= 0 ? t.values[k] : void 0;
    };
    const planet = val(12) || void 0;
    const goal = val(3) ?? 1;
    const race = val(1) ?? 0;
    const progress = a.progress[i] ?? 0;
    const where = planet !== void 0 ? planetName(names, planet, lang) : void 0;
    const foe = race ? factionName(race, lang) : tr(lang, "enemies", "ennemis");
    let label;
    switch (t.type) {
      case 2:
        label = where ? tr(lang, `Extract on ${where}`, `S'extraire sur ${where}`) : tr(lang, "Extract", "S'extraire");
        break;
      case 3:
        label = tr(lang, `Kill ${foe}`, `\xC9liminer des ${foe}`);
        break;
      case 7:
        label = race ? tr(lang, `Complete missions against ${foe}`, `R\xE9ussir des missions contre les ${foe}`) : tr(lang, "Complete missions", "R\xE9ussir des missions");
        break;
      case 9:
        label = race ? tr(lang, `Complete operations against ${foe}`, `R\xE9ussir des op\xE9rations contre les ${foe}`) : tr(lang, "Complete operations", "R\xE9ussir des op\xE9rations");
        break;
      case 11:
        label = where ? tr(lang, `Liberate ${where}`, `Lib\xE9rer ${where}`) : tr(lang, "Liberate planets", "Lib\xE9rer des plan\xE8tes");
        break;
      case 12:
        label = where ? tr(lang, `Defend ${where}`, `D\xE9fendre ${where}`) : tr(lang, "Defend planets", "D\xE9fendre des plan\xE8tes");
        break;
      case 13:
        label = where ? tr(lang, `Hold ${where}`, `Tenir ${where}`) : tr(lang, "Hold planets", "Tenir des plan\xE8tes");
        break;
      case 15:
        label = tr(lang, "Expand the front", "\xC9tendre le front");
        break;
      default:
        label = tr(lang, `Objective ${i + 1}`, `Objectif ${i + 1}`);
    }
    const counted = goal > 1;
    return { type: t.type, label, planet, goal: counted ? goal : void 0, progress, done: progress >= goal };
  });
  const title = (a.setting.overrideTitle || tr(lang, "Major Order", "Ordre prioritaire")).trim();
  return {
    id: a.id32,
    title: title.charAt(0).toUpperCase() + title.slice(1).toLowerCase(),
    brief: (a.setting.overrideBrief || a.setting.taskDescription || "").trim(),
    tasks,
    endsAt: fetchedAt + a.expiresIn * 1e3,
    medals: a.setting.reward?.type === 1 ? a.setting.reward.amount : void 0
  };
}
function readFronts(s, info, epoch, names, lang, inOrder) {
  const status = new Map(s.planetStatus.map((p) => [p.index, p]));
  const maxHealth = new Map((info?.planetInfos ?? []).map((p) => [p.index, p.maxHealth]));
  const fronts = [];
  for (const c of s.campaigns) {
    const p = status.get(c.planetIndex);
    if (!p) continue;
    const ev = s.planetEvents.find((e) => e.planetIndex === c.planetIndex);
    const max = maxHealth.get(c.planetIndex) || 1e6;
    const enemy = ev ? ev.race : p.owner !== 1 ? p.owner : c.race;
    fronts.push({
      index: c.planetIndex,
      name: planetName(names, c.planetIndex, lang),
      sector: names[c.planetIndex]?.[2] ?? "",
      kind: ev ? "defense" : "liberation",
      enemy: isFaction(enemy) ? enemy : 2,
      progress: clamp01(ev ? 1 - ev.health / (ev.maxHealth || 1) : 1 - p.health / max),
      regen: ev ? 0 : p.regenPerSecond * 3600 / max,
      players: p.players,
      endsAt: ev ? epoch + ev.expireTime * 1e3 : void 0,
      inOrder: inOrder.includes(c.planetIndex)
    });
  }
  const rank = (f) => (f.inOrder ? 0 : 2) + (f.kind === "defense" ? 0 : 1);
  return fronts.sort((a, b) => rank(a) - rank(b) || b.players - a.players);
}
var clamp01 = (n) => Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : 0;
var readNews = (news, epoch, max = 8) => (news ?? []).filter((n) => typeof n.message === "string" && n.message.trim()).sort((a, b) => b.published - a.published).slice(0, max).map((n) => ({ id: n.id, at: epoch + n.published * 1e3, text: n.message.trim() }));
function diff(before, s, order, names, lang, now) {
  const known = {
    order: order?.id32,
    defenses: Object.fromEntries(s.planetEvents.map((e) => [String(e.id), e.planetIndex])),
    liberations: s.campaigns.filter((c) => !s.planetEvents.some((e) => e.planetIndex === c.planetIndex)).map((c) => c.planetIndex)
  };
  if (!before) return { alerts: [], known };
  const owner = new Map(s.planetStatus.map((p) => [p.index, p.owner]));
  const alerts = [];
  const name = (i) => planetName(names, i, lang);
  if (order && order.id32 !== before.order) {
    const tasks = readOrder(order, now, names, lang)?.tasks ?? [];
    const title = tasks.length ? `${tasks[0].label}${tasks.length > 1 ? ` (+${tasks.length - 1})` : ""}` : tr(lang, "Major Order", "Ordre prioritaire");
    alerts.push({ id: `order-${order.id32}`, at: now, kind: "order", title });
  }
  for (const e of s.planetEvents)
    if (!(String(e.id) in before.defenses))
      alerts.push({ id: `defense-${e.id}`, at: now, kind: "defense", title: name(e.planetIndex), planet: e.planetIndex, enemy: isFaction(e.race) ? e.race : void 0 });
  for (const [id, planet] of Object.entries(before.defenses)) {
    if (id in known.defenses) continue;
    const held = owner.get(planet) === 1;
    alerts.push({ id: `${held ? "held" : "lost"}-${id}`, at: now, kind: held ? "held" : "lost", title: name(planet), planet });
  }
  for (const planet of before.liberations)
    if (!known.liberations.includes(planet) && !Object.values(known.defenses).includes(planet) && owner.get(planet) === 1)
      alerts.push({ id: `liberated-${planet}-${Math.floor(now / 6e4)}`, at: now, kind: "liberated", title: name(planet), planet });
  return { alerts, known };
}

// modules/helldivers/hub.ts
var shipped = planets_default;
var OFFICIAL = "https://api.live.prod.thehelldiversgame.com/api";
var COMMUNITY = "https://api.helldivers2.dev/raw/api";
var PLANETS = "https://raw.githubusercontent.com/helldivers-2/json/master/planets/planets.json";
var UA = "RaidtechEdge-DiverLink/1.0";
var MINUTE = 6e4;
var STATUS_MS = MINUTE;
var ORDER_MS = 5 * MINUTE;
var DAY_MS = 24 * 60 * MINUTE;
var RETRY_MS = 2 * MINUTE;
var NEWS_BACK_S = 14 * 24 * 3600;
var MAX_ALERTS = 30;
var DEFAULTS = { order: true, defense: true, results: true, onlyOrder: false };
function createDiverLinkModule() {
  let ctx;
  let cache;
  let info;
  let names = shipped;
  let namesAt = 0;
  let known;
  let alerts = [];
  let settings = { ...DEFAULTS };
  let error;
  let timer;
  let busy;
  let offLang;
  let stopped = true;
  const file = (name) => import_node_path.default.join(ctx.dir, name);
  const readJson = (f) => {
    try {
      return JSON.parse(import_node_fs.default.readFileSync(f, "utf8"));
    } catch {
      return void 0;
    }
  };
  const writeJson = (name, value) => {
    try {
      import_node_fs.default.mkdirSync(ctx.dir, { recursive: true });
      import_node_fs.default.writeFileSync(file(name), JSON.stringify(value));
    } catch (e) {
      ctx.log.warn(`cannot save ${name}: ${e.message}`);
    }
  };
  const lang = () => (0, import_i18n.getLang)() === "fr" ? "fr" : "en";
  async function get(route, from) {
    const base = from === "arrowhead" ? OFFICIAL : COMMUNITY;
    const headers = { "Accept-Language": lang() === "fr" ? "fr-FR" : "en-US", "User-Agent": UA, Accept: "application/json" };
    if (from === "community") headers["X-Super-Client"] = "raidtech-edge-diverlink";
    const r = await fetch(`${base}/${route}`, { headers, signal: AbortSignal.timeout(2e4) });
    if (!r.ok) throw new Error(`${route}: HTTP ${r.status}`);
    return await r.json();
  }
  async function both(route) {
    try {
      return { data: await get(route, "arrowhead"), source: "arrowhead" };
    } catch (e) {
      try {
        return { data: await get(route, "community"), source: "community" };
      } catch {
        throw e;
      }
    }
  }
  async function fetchWar(full) {
    const now = Date.now();
    if (!info || now - info.at > DAY_MS) {
      const { data: id } = await both("WarSeason/current/WarID");
      const { data } = await both(`WarSeason/${id.id}/WarInfo`);
      info = { warId: id.id, at: now, data: { planetInfos: data.planetInfos.map((p) => ({ index: p.index, maxHealth: p.maxHealth, sector: p.sector })) } };
      writeJson("warinfo.json", info);
    }
    const warId = info.warId;
    const { data: status, source } = await both(`WarSeason/${warId}/Status`);
    if (!Array.isArray(status?.planetStatus) || typeof status.time !== "number") throw new Error("Status: unexpected answer");
    const epoch = Date.now() - status.time * 1e3;
    const next = { ...cache, source, fetchedAt: Date.now(), epoch, status };
    if (full || !cache?.ordersAt || now - cache.ordersAt > ORDER_MS || cache.lang !== lang()) {
      next.orders = (await both(`v2/Assignment/War/${warId}`)).data;
      next.ordersAt = Date.now();
      next.news = (await both(`NewsFeed/${warId}?fromTimestamp=${Math.max(0, Math.floor(status.time - NEWS_BACK_S))}`)).data;
      next.lang = lang();
    }
    cache = next;
    writeJson("war.json", cache);
    const order = cache.orders?.[0];
    const d = diff(known, status, order, names, lang(), Date.now());
    known = d.known;
    writeJson("known.json", known);
    if (d.alerts.length) {
      alerts = [...alerts.filter((a) => !d.alerts.some((n) => n.id === a.id)), ...d.alerts].slice(-MAX_ALERTS);
      writeJson("alerts.json", alerts);
      for (const a of d.alerts) ctx.log.info(`${a.kind}: ${a.title}`);
    }
    error = void 0;
    void updateNames();
  }
  async function updateNames() {
    if (Date.now() - namesAt < DAY_MS) return;
    namesAt = Date.now();
    try {
      const r = await fetch(PLANETS, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(2e4) });
      if (!r.ok) return;
      const table = compactPlanets(await r.json());
      if (Object.keys(table).length < 100) return;
      names = { ...shipped, ...table };
      writeJson("planets.json", { at: namesAt, table });
    } catch {
    }
  }
  function state() {
    const l = lang();
    const order = cache?.orders?.[0];
    const inOrder = orderPlanets(order);
    const shown = alerts.filter((a) => {
      if (a.kind === "order") return settings.order;
      if (a.kind === "defense" ? !settings.defense : !settings.results) return false;
      return !settings.onlyOrder || a.planet !== void 0 && inOrder.includes(a.planet);
    });
    return {
      source: cache?.source ?? null,
      fetchedAt: cache?.fetchedAt ?? 0,
      error,
      players: cache ? cache.status.planetStatus.reduce((n, p) => n + (p.players || 0), 0) : 0,
      order: cache ? readOrder(order, cache.ordersAt ?? cache.fetchedAt, names, l) : null,
      fronts: cache ? readFronts(cache.status, info?.data, cache.epoch, names, l, inOrder) : [],
      news: cache ? readNews(cache.news, cache.epoch) : [],
      // A planet's name in the Edge's language, whatever it was when the alert came.
      alerts: shown.map((a) => a.planet !== void 0 ? { ...a, title: planetName(names, a.planet, l) } : a),
      settings
    };
  }
  const push = () => ctx.broadcast("state", state());
  function tick(full = false) {
    if (busy) return busy;
    clearTimeout(timer);
    if (stopped) return Promise.resolve();
    busy = fetchWar(full).catch((e) => {
      error = e.message;
      if (!stopped) ctx.log.warn(e.message);
    }).finally(() => {
      busy = void 0;
      if (stopped) return;
      push();
      schedule(error ? RETRY_MS : STATUS_MS);
    });
    return busy;
  }
  function schedule(ms) {
    clearTimeout(timer);
    if (!stopped && ctx.clientCount() > 0) timer = setTimeout(() => void tick(), ms);
  }
  return {
    info: { id: HD_ID, name: "DiverLink", version: "1.0.1" },
    start(context) {
      ctx = context;
      stopped = false;
      const saved = readJson(file("settings.json"));
      if (saved) {
        for (const k of Object.keys(DEFAULTS)) if (typeof saved[k] === "boolean") settings[k] = saved[k];
      }
      const c = readJson(file("war.json"));
      if (c?.status && Array.isArray(c.status.planetStatus) && typeof c.epoch === "number") cache = c;
      const i = readJson(file("warinfo.json"));
      if (i?.data?.planetInfos && typeof i.warId === "number") info = i;
      const n = readJson(file("planets.json"));
      if (n?.table) {
        names = { ...shipped, ...n.table };
        namesAt = n.at;
      }
      known = readJson(file("known.json"));
      alerts = readJson(file("alerts.json"))?.filter((a) => typeof a?.id === "string") ?? [];
      offLang = (0, import_i18n.onLangChange)(() => {
        push();
        void tick(true);
      });
      if (ctx.clientCount() > 0) void tick();
    },
    stop() {
      stopped = true;
      clearTimeout(timer);
      offLang?.();
    },
    onClientsChanged(count) {
      if (stopped) return;
      if (count <= 0) clearTimeout(timer);
      else if (!busy && (!cache || Date.now() - cache.fetchedAt > STATUS_MS)) void tick();
      else if (!busy) schedule(Math.max(1e3, STATUS_MS - (Date.now() - (cache?.fetchedAt ?? 0))));
    },
    async handle(action, payload) {
      const p = payload ?? {};
      switch (action) {
        case "state":
          return state();
        case "refresh":
          await tick(true);
          return state();
        case "settings": {
          for (const k of Object.keys(DEFAULTS)) if (typeof p[k] === "boolean") settings[k] = p[k];
          writeJson("settings.json", settings);
          push();
          return state();
        }
        default:
          throw new import_module.ModuleError((0, import_i18n.tr)(`unknown action "${action}"`, `action inconnue \xAB ${action} \xBB`));
      }
    }
  };
}
