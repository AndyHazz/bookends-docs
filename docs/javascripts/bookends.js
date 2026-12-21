/* Bookends docs: a small copy of the plugin's line language, enough to draw
   a line or a whole preset in the browser. Used by the home page's "try a
   line" box, the gallery, and the reading bar at the foot of every page.
   It is an approximation of the plugin, not a port: it knows the common
   tokens, the [if] conditions, the b/i/u/c tags and simple bars. */
(function () {
  "use strict";

  // ---------------------------------------------------------------- sample book
  function sample() {
    var now = new Date();
    var h = now.getHours(), m = now.getMinutes();
    var p2 = function (n) { return (n < 10 ? "0" : "") + n; };
    var days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    var daysLong = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    var mon = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    var monLong = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    var t24 = p2(h) + ":" + p2(m);
    var t12 = ((h % 12) || 12) + ":" + p2(m) + (h < 12 ? " AM" : " PM");
    return {
      title: "The Great Gatsby", author: "F. Scott Fitzgerald", authors: "F. Scott Fitzgerald",
      series: "", series_name: "", series_num: "", filename: "The_Great_Gatsby",
      chap_title: "Chapter 3", chap_title_1: "Chapter 3", chap_title_2: "", chap_title_3: "",
      chap_title_num: "3", chap_title_name: "", chap_num: 3, chap_count: 9,
      page_num: 42, page_count: 218, pages_left: 176,
      book_pct: "19%", book_pct_left: "81%", chap_pct: "37%", chap_pct_left: "63%",
      chap_read: 7, chap_pages: 19, chap_pages_left: 12,
      chap_time_left: "14m", book_time_left: "3h 45m",
      chap_time_left_h: 0, chap_time_left_m: 14, book_time_left_h: 3, book_time_left_m: 45,
      chap_time_left_eta: t24, book_time_left_eta: t24, book_finish_date: "09 Jun",
      book_read_time: "2h 30m", session_time: "23m", session_pages: 14, session_pages_advanced: 14,
      pages_today: 32, time_today: "1h 15m", pages_today_book: 18, time_today_book: "40m",
      speed: 42, avg_page_time: "1m 12s", streak: 7, book_streak: 3, books_finished: 24,
      highlights: 3, notes: 1, bookmarks: 2, annotations: 6,
      time: t24, time_24h: t24, time_12h: t12,
      date: now.getDate() + " " + mon[now.getMonth()],
      date_long: now.getDate() + " " + monLong[now.getMonth()] + " " + now.getFullYear(),
      date_numeric: p2(now.getDate()) + "/" + p2(now.getMonth() + 1) + "/" + now.getFullYear(),
      weekday: daysLong[now.getDay()], weekday_short: days[now.getDay()],
      batt: "73%", batt_icon: "\uE77F", wifi: "\uECA8", wifi_icon: "\uECA8",
      light: 18, light_pct: "56%", light_icon: "\uEDE6", warmth: 12, warmth_pct: "50%", warmth_icon: "\uE20A",
      nightmode: "\uEC98", mem: "33%", ram: "128M", disk: "2.4G", invert: "",
      format: "EPUB", lang: "en", status: "reading", status_label: "Reading", rating: "",
      plugin_content: "", genre: "Fiction", genres: "Fiction",
      // where each chapter starts, for the tick marks on a book bar
      chapter_starts: [1, 19, 36, 55, 77, 101, 127, 151, 183]
    };
  }
  // what [if:...] sees: numbers without their signs, plus a few states
  function conditionState(s) {
    var c = {};
    Object.keys(s).forEach(function (k) {
      var v = s[k];
      c[k] = (typeof v === "string" && /^\d+%$/.test(v)) ? parseInt(v, 10) : v;
    });
    c.wifi = "on"; c.connected = "yes"; c.charging = "no"; c.light = "on"; c.night = "off";
    c.page = s.page_num % 2 ? "odd" : "even"; c.chap_page = s.chap_read % 2 ? "odd" : "even";
    c.day = s.weekday_short; c.invert = "no"; c.full_width = "yes";
    c.chap_time_left = 14; c.book_time_left = 225; c.session = 23; c.session_time = 23;
    return c;
  }

  // ---------------------------------------------------------------- conditions
  function truthy(v) { return !(v === undefined || v === null || v === "" || v === 0 || v === "0" || v === "off" || v === "no" || v === false); }
  function toNum(v) {
    if (typeof v === "number") return v;
    var t = /^(\d{1,2}):(\d{2})$/.exec(v);
    if (t) return parseInt(t[1], 10) * 60 + parseInt(t[2], 10);
    return /^-?\d+(\.\d+)?$/.test(v) ? parseFloat(v) : NaN;
  }
  function evalCond(src, st) {
    var toks = src.match(/\(|\)|"[^"]*"|[^\s()]+/g) || [], i = 0;
    function atom() {
      var t = toks[i++];
      if (t === undefined) return false;
      if (t === "(") { var v = or(); i++; return v; }
      if (t === "not") return !atom();
      var m = /^([\w{}@.-]+?)(!=|<=|>=|=|<|>)(.*)$/.exec(t);
      if (!m) return truthy(stateOf(st, t));
      var rhs = m[3];
      if (rhs === "" && toks[i] && toks[i][0] === '"') rhs = toks[i++];
      if (rhs[0] === '"') rhs = rhs.slice(1, -1);
      else if (rhs[0] === "@") rhs = st[rhs.slice(1)] === undefined ? "" : st[rhs.slice(1)];
      var lhs = stateOf(st, m[1]);
      if (lhs === undefined) return m[2] === "!=";
      if (m[2] === "=") return String(lhs) === String(rhs);
      if (m[2] === "!=") return String(lhs) !== String(rhs);
      var a = toNum(lhs), b = toNum(rhs);
      if (isNaN(a) || isNaN(b)) return false;
      return m[2] === "<" ? a < b : m[2] === ">" ? a > b : m[2] === "<=" ? a <= b : a >= b;
    }
    function and() { var v = atom(); while (toks[i] === "and") { i++; var r = atom(); v = v && r; } return v; }
    function or() { var v = and(); while (toks[i] === "or") { i++; var r = and(); v = v || r; } return v; }
    return or();
  }
  function applyIfs(text, st) {
    // innermost first, until none are left
    var re = /\[if:([^\]]+)\]((?:(?!\[if:|\[\/if\])[\s\S])*)\[\/if\]/, m, guard = 0;
    while ((m = re.exec(text)) && guard++ < 200) {
      var parts = m[2].split("[else]");
      var out = evalCond(m[1], st) ? parts[0] : (parts[1] || "");
      text = text.slice(0, m.index) + out + text.slice(m.index + m[0].length);
    }
    return text;
  }

  // The plugin's older names, still common in the gallery: one-letter tokens
  // (%A, %T, %c) and the v4 condition names. Same tables as bookends_tokens.lua.
  var TOKEN_ALIAS = {
    A: "author", T: "title", S: "series", C: "chap_title", J: "chap_count", j: "chap_num",
    p: "book_pct", P: "chap_pct", c: "page_num", t: "page_count", L: "pages_left", l: "chap_pages_left",
    g: "chap_read", G: "chap_pages", k: "time_12h", K: "time_24h", d: "date", D: "date_long", n: "date_numeric",
    w: "weekday", a: "weekday_short", R: "session_time", s: "session_pages", r: "speed", E: "book_read_time",
    h: "chap_time_left", H: "book_time_left", b: "batt", B: "batt_icon", W: "wifi", V: "invert",
    f: "light", F: "warmth", m: "mem", M: "ram", v: "disk", N: "filename", i: "lang", o: "format",
    q: "highlights", Q: "notes", x: "bookmarks", X: "annotations"
  };
  var STATE_ALIAS = {
    chapters: "chap_count", chapter: "chap_num", chapter_pct: "chap_pct", chapter_title: "chap_title",
    chapter_title_1: "chap_title_1", chapter_title_2: "chap_title_2", chapter_title_3: "chap_title_3",
    percent: "book_pct", pages: "session_pages"
  };
  function stateOf(st, k) { return st[STATE_ALIAS.hasOwnProperty(k) ? STATE_ALIAS[k] : k]; }

  // ---------------------------------------------------------------- one line
  var BAR = "\u0000";
  // Returns a DOM node for the line, or null when the plugin would hide it.
  function renderLine(fmt, opts) {
    opts = opts || {};
    var s = opts.sample || sample(), st = conditionState(s);
    var text = applyIfs(String(fmt), st);
    var sawToken = false, allEmpty = true, hasBar = false, barSpec = null;
    text = text.replace(/%(?:<([a-z_0-9]+)(\{[^}]*\})?>|([a-z_][a-z_0-9]*)(\{[^}]*\})?)/gi, function (all, n1, b1, n2, b2) {
      var name = n1 || n2;
      if (name === "bar") { hasBar = true; barSpec = (b1 || b2 || "").replace(/[{}]/g, ""); return BAR; }
      if (name === "spacer") return "\u0001";
      if (name.length === 1 && TOKEN_ALIAS.hasOwnProperty(name)) name = TOKEN_ALIAS[name];
      else if (/^C\d$/.test(name)) name = "chap_title_" + name.charAt(1);
      sawToken = true;
      var v = s[name];
      if (v === undefined) { // unknown here: a longer name may start with a known one
        return "";
      }
      if (!(v === "" || v === 0)) allEmpty = false;
      else if (/^(page|chap|book|time|session|speed|batt|date|weekday)/.test(name)) allEmpty = false;
      return String(v);
    });
    // 1 highlight(s) > 1 highlight
    text = text.replace(/(\d+)(\D*?)\(s\)/g, function (all, n, mid) { return n + mid + (n === "1" ? "" : "s"); });
    if (sawToken && allEmpty && !hasBar) return null;
    if (!text.replace(/[\s\u0000\u0001]/g, "") && !hasBar) return null;

    var line = document.createElement("div");
    line.className = "be-line";
    var stack = [line];
    var re = /\[(\/?)(b|i|u|c|font|icon)(?:=([^\]]*))?\]|\u0000|\u0001/g, last = 0, m;
    function put(t) { if (t) stack[stack.length - 1].appendChild(document.createTextNode(t)); }
    while ((m = re.exec(text))) {
      put(text.slice(last, m.index)); last = re.lastIndex;
      if (m[0] === BAR) { stack[stack.length - 1].appendChild(barNode(barSpec, opts)); continue; }
      if (m[0] === "\u0001") { var sp = document.createElement("span"); sp.className = "be-spacer"; stack[stack.length - 1].appendChild(sp); line.classList.add("be-line--wide"); continue; }
      if (m[2] === "icon") {
        // KOReader's own icons are drawn; any other name is an icon the author
        // added to their device, and the plugin draws nothing without the file.
        var iname = (m[3] || "").trim();
        if (ICONS.indexOf(" " + iname + " ") >= 0) {
          var ic = document.createElement("img"); ic.className = "be-icon"; ic.alt = "";
          ic.src = ICON_BASE + iname + ".svg"; stack[stack.length - 1].appendChild(ic);
        }
        continue;
      }
      if (m[1]) { if (stack.length > 1) stack.pop(); continue; }
      var el = document.createElement("span");
      if (m[2] === "b") el.style.fontWeight = "700";
      else if (m[2] === "i") el.style.fontStyle = "italic";
      else if (m[2] === "u") el.style.textTransform = "uppercase";
      else if (m[2] === "font" && m[3]) { var fs = fontStack(m[3]); if (fs) el.style.fontFamily = fs; }
      else if (m[2] === "c" && m[3]) {
        if (/^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(m[3])) el.style.color = m[3];
        else if (/^\d+$/.test(m[3])) el.style.opacity = String(Math.max(0.12, Math.min(100, +m[3]) / 100));
      }
      stack[stack.length - 1].appendChild(el); stack.push(el);
    }
    put(text.slice(last));
    if (hasBar) line.classList.add("be-line--wide");
    return line;
  }
  // ---------------------------------------------------------------- fonts
  // A line's font is a family the reader maps to a font of their own in
  // KOReader ("@family:serif"), so there is no one right answer. Serif gets
  // Noto Serif, which KOReader ships; UI and sans-serif get the UI font, Noto
  // Sans; cursive and fantasy have no stock font and stay on the UI font, as
  // they do on a device where the reader has not chosen one.
  // ---- Icons ----------------------------------------------------------------
  // The icons KOReader ships (resources/icons/mdlight), copied to assets/icons.
  var ICON_BASE = (function () {
    var src = (document.currentScript && document.currentScript.src) || "";
    return src.replace(/javascripts\/[^\/]*$/, "") + "assets/icons/";
  })();
  var ICONS = " align.auto align.center align.justify align.left align.right appbar.contrast appbar.crop appbar.filebrowser appbar.menu appbar.navigation appbar.pagefit appbar.pageview appbar.pokeball appbar.rotation appbar.search appbar.settings appbar.textsize appbar.tools appbar.typeset back.top.rtl back.top bookmark book.opened cancel check chevron.first chevron.last chevron.left chevron.right chevron.up close column.one column.three column.two control.collapse control.expand.alpha control.expand cre.render.partial cre.render.ready cre.render.reload.alpha cre.render.reload cre.render.working direction.BTLR direction.BTRL direction.LRBT direction.LRTB direction.RLBT direction.RLTB direction.TBLR direction.TBRL dogear.abandoned.rtl dogear.abandoned dogear.alpha dogear.complete.rtl dogear.complete dogear.opaque dogear.reading edit exit home info move.down move.up notice-info notice-question notice-warning plus position.marker position.marker.top rotation.0UR rotation.180UD rotation.90CCW rotation.90CW rotation.L.0UR rotation.L.180UD rotation.L.90CCW rotation.L.90CW rotation.P.0UR rotation.P.180UD rotation.P.90CCW rotation.P.90CW star.empty star.full star.white texture-box triangle wifi.open.0 wifi.open.100 wifi.open.25 wifi.open.50 wifi.open.75 wifi.secure.0 wifi.secure.100 wifi.secure.25 wifi.secure.50 wifi.secure.75 wifi zoom.column zoom.content zoom.manual zoom.page zoom.row ";

  var SYMBOLS = '"KOReader Symbols", "FreeSans Symbols", "FreeSerif Symbols"';
  var STACKS = {
    serif: '"Noto Serif", ' + SYMBOLS + ', serif',
    monospace: '"IBM Plex Mono", ' + SYMBOLS + ', monospace'
  };
  function fontStack(face) {
    if (typeof face !== "string" || !face) return "";
    var fam = /^@family:(.+)$/.exec(face);
    if (fam) return STACKS[fam[1]] || "";
    // a font by name, from a [font=Name] tag
    if (/mono/i.test(face)) return STACKS.monospace;
    if (/serif/i.test(face) && !/sans/i.test(face)) return STACKS.serif;
    return "";
  }
  // Resolves once the fonts the previews are measured in have loaded, so a
  // line's width is not taken from a fallback font.
  var fontsPromise = null;
  function fontsReady() {
    if (fontsPromise) return fontsPromise;
    if (!document.fonts || !document.fonts.load) return (fontsPromise = Promise.resolve());
    var want = [];
    ['"Noto Sans"', '"Noto Serif"'].forEach(function (f) {
      ["", "italic ", "700 ", "italic 700 "].forEach(function (st) { want.push(document.fonts.load(st + "16px " + f)); });
    });
    want.push(document.fonts.load('16px "KOReader Symbols"', "\uECA8"));
    var done = Promise.all(want).catch(function () {});
    // never hold the page up for a font that will not come
    fontsPromise = Promise.race([done, new Promise(function (r) { setTimeout(r, 4000); })]);
    return fontsPromise;
  }

  // ---------------------------------------------------------------- bars
  // The plugin's paintProgressBar for the solid, bordered, rounded, metro and
  // wave styles, drawn on a canvas in device pixels with the same whole-pixel
  // arithmetic. Radial and Pacman bars are still drawn with CSS.
  var GREY = { black: "#000", g5: "#555", dark: "#888", grey: "#aaa", white: "#fff" };
  var CANVAS_STYLES = { solid: 1, bordered: 1, rounded: 1, metro: 1, wavy: 1 };
  // a stored colour: {hex}, {grey}, a grey level, or false for "none"
  function colour(v, def) {
    if (v === undefined || v === null) return def;
    if (v === false || v === true) return null;
    if (typeof v === "object") {
      if (v.hex) return /^#?[0-9a-f]{6}$/i.test(v.hex) ? (v.hex[0] === "#" ? v.hex : "#" + v.hex) : def;
      if (v.grey != null) v = v.grey; else return def;
    }
    if (typeof v !== "number") return def;
    if (v >= 255) return null;
    v = Math.max(0, Math.floor(v));
    return "rgb(" + v + "," + v + "," + v + ")";
  }
  function paintBar(ctx, x, y, w, h, fraction, ticks, style, vertical, reverse, colors) {
    if (w < 1 || h < 1) return;
    var F = Math.floor;
    colors = colors || {};
    fraction = Math.max(0, Math.min(1, fraction || 0));
    var cFill = colors.fill !== undefined ? colors.fill : colors.metro_fill;
    var cBg = colors.bg !== undefined ? colors.bg : colors.track;
    var cTick = colors.tick, cBorder = colors.border, cInvert = colors.invert;
    var invertRead = colors.invert_read_ticks !== false;
    var tickPct = colors.tick_height_pct || 100;
    function pr(rx, ry, rw, rh, c) {
      if (!c || rw <= 0 || rh <= 0) return;
      ctx.fillStyle = c;
      if (vertical) ctx.fillRect(ry, rx, rh, rw); else ctx.fillRect(rx, ry, rw, rh);
    }
    function round(rx, ry, rw, rh, c, r) { // a filled rounded rectangle, screen axes
      if (!c || rw <= 0 || rh <= 0) return;
      r = Math.max(0, Math.min(r, rw / 2, rh / 2));
      ctx.fillStyle = c; ctx.beginPath();
      ctx.moveTo(rx + r, ry); ctx.arcTo(rx + rw, ry, rx + rw, ry + rh, r); ctx.arcTo(rx + rw, ry + rh, rx, ry + rh, r);
      ctx.arcTo(rx, ry + rh, rx, ry, r); ctx.arcTo(rx, ry, rx + rw, ry, r); ctx.closePath(); ctx.fill();
    }
    function circle(cx, cy, r, c) { // abstract axes, as the plugin's paintCircle
      if (vertical) round(cy, cx, r * 2, r * 2, c, r); else round(cx, cy, r * 2, r * 2, c, r);
    }
    var length = vertical ? h : w, thickness = vertical ? w : h;
    var ox = vertical ? y : x, oy = vertical ? x : y;
    var readThick = thickness, unreadThick = colors.unread_height != null ? colors.unread_height : readThick;
    unreadThick = Math.max(0, Math.min(readThick, unreadThick));
    var unreadOy = oy + F((readThick - unreadThick) / 2);
    function eachTick(len, fn) {
      (ticks || []).forEach(function (t) {
        var frac = reverse ? 1 - t[0] : t[0], pos = F(len * frac);
        if (pos > 0 && pos < len) fn(pos, t[1] || 1, t[2] || 1);
      });
    }

    if (style === "metro") {
      var lineThick = Math.max(3, F(thickness * 0.2)), startR = F(thickness / 2), dotR = Math.max(4, F(thickness * 0.35));
      var lineY = oy + F((thickness - lineThick) / 2);
      var uLineThick = unreadThick === readThick ? lineThick : Math.max(1, F(lineThick * unreadThick / readThick));
      var uLineY = oy + F((thickness - uLineThick) / 2);
      var mTickPct = F(tickPct * 0.35);
      var inset = startR, lineOx = ox + inset, lineLen = length - 2 * inset;
      if (lineLen < 1) { lineLen = length; lineOx = ox; inset = 0; }
      var lineFill = F(lineLen * fraction);
      var mRead = colour(cFill, GREY.dark), mUnread = colour(cBg, GREY.dark);
      if (lineFill > 0) pr(lineOx + (reverse ? lineLen - lineFill : 0), lineY, lineFill, lineThick, mRead);
      if (lineLen - lineFill > 0 && uLineThick > 0 && unreadThick > 0) pr(lineOx + (reverse ? 0 : lineFill), uLineY, lineLen - lineFill, uLineThick, mUnread);
      var mTickH = Math.max(1, F(thickness * mTickPct / 100)), centreY = oy + F(thickness / 2);
      eachTick(lineLen, function (pos, tw, depth) {
        var above = reverse ? depth > 1 : depth <= 1;
        if (vertical) above = !above;
        var isRead = reverse ? pos >= lineLen - lineFill : pos <= lineFill;
        var tc = isRead ? mRead : mUnread;
        if (above) pr(lineOx + pos, centreY - mTickH, lineThick, mTickH, tc); else pr(lineOx + pos, centreY, lineThick, mTickH, tc);
      });
      var startCx = reverse ? lineOx + lineLen - startR : lineOx - startR;
      circle(startCx, oy, startR, mRead || mUnread);
      if (startR - lineThick > 0) circle(startCx + lineThick, oy + lineThick, startR - lineThick, GREY.white);
      circle(reverse ? lineOx - startR : lineOx + lineLen - startR, oy, startR, mUnread);
      var posOn = reverse ? lineLen - lineFill : lineFill;
      circle(lineOx + posOn - dotR, oy + F((thickness - dotR * 2) / 2), dotR, colour(cTick, GREY.black));
      return;
    }

    if (style === "wavy") {
      var wFill = colour(cFill, GREY.dark), wTrack = colour(cBg, GREY.grey), wDot = colour(cTick, GREY.black);
      var amp = F(thickness * 0.35), ribbonH = Math.max(3, F(thickness * 0.4)), halfRibbon = F(ribbonH / 2);
      var uRibbonH = unreadThick === readThick ? ribbonH : Math.max(1, F(ribbonH * unreadThick / readThick)), uHalf = F(uRibbonH / 2);
      var mid = oy + F(thickness / 2), twoPi = 2 * Math.PI;
      var targetWl = Math.max(20, F(thickness * 2.5));
      var halfCycles = Math.max(1, F((length - 1) / (targetWl / 2) + 0.5));
      if (halfCycles % 2 === 0) halfCycles++;
      var wavelength = 2 * (length - 1) / halfCycles, sign = reverse ? 1 : -1;
      var fillLen = F(length * fraction), fillStart = reverse ? length - fillLen : 0, fillEnd = fillStart + fillLen;
      var waveY = function (i) { return mid + F(amp * sign * Math.sin(twoPi * i / wavelength)); };
      var cap = function (cx, cy, c) { if (vertical) round(cy - halfRibbon, cx - halfRibbon, halfRibbon * 2, halfRibbon * 2, c, halfRibbon); else round(cx - halfRibbon, cy - halfRibbon, halfRibbon * 2, halfRibbon * 2, c, halfRibbon); };
      cap(ox, waveY(0), (0 >= fillStart && 0 < fillEnd) ? wFill : wTrack);
      cap(ox + length - 1, waveY(length - 1), (length - 1 >= fillStart && length - 1 < fillEnd) ? wFill : wTrack);
      for (var i = 0; i < length; i++) {
        var inF = i >= fillStart && i < fillEnd, c = inF ? wFill : wTrack;
        if (!inF && unreadThick === 0) c = null;
        pr(ox + i, waveY(i) - (inF ? halfRibbon : uHalf), 1, inF ? ribbonH : uRibbonH, c);
      }
      eachTick(length, function (pos, tw) {
        var inF = pos >= fillStart && pos < fillEnd, th = Math.max(1, F((inF ? ribbonH : uRibbonH) * tickPct / 100));
        if (!wDot) return;
        pr(ox + pos, waveY(pos) - F(th / 2), tw, th, (invertRead && inF) ? colour(cInvert, GREY.white) : wDot);
      });
      if (wDot) {
        var wr = Math.max(4, F(thickness * 0.35)), pi = Math.max(0, Math.min(length - 1, reverse ? length - fillLen : fillLen));
        circle(ox + pi - wr, waveY(pi) - wr, wr, wDot);
      }
      return;
    }

    if (style === "solid") {
      var sFill = colour(cFill, GREY.g5), sBg = colour(cBg, GREY.grey);
      if (unreadThick > 0) pr(ox, unreadOy, length, unreadThick, sBg);
      var sLen = F(length * fraction), sStart = reverse ? length - sLen : 0;
      if (sLen > 0) pr(ox + sStart, oy, sLen, thickness, sFill);
      var sTick = colour(cTick, GREY.black);
      eachTick(length, function (pos, tw) {
        if (!sTick) return;
        var inF = pos >= sStart && pos < sStart + sLen;
        var th = Math.max(1, F((inF ? readThick : unreadThick) * tickPct / 100));
        pr(ox + pos, oy + F((thickness - th) / 2), tw, th, (invertRead && inF) ? colour(cInvert, GREY.white) : sTick);
      });
      return;
    }

    // bordered, and rounded
    var bFill = colour(cFill, GREY.dark), bBg = colour(cBg, GREY.white), bLine = colour(cBorder, GREY.black);
    var border = colors.border_thickness != null ? colors.border_thickness : 1;
    border = Math.max(0, Math.min(border, F(thickness / 2)));
    var radius = style === "rounded" ? F((vertical ? w : h) / 2) : 0;
    var padding = Math.max(1, F(thickness * 0.1)), ins = border + padding;
    var innerOx = ox + ins, innerOy = oy + ins, innerLen = length - 2 * ins, innerThick = thickness - 2 * ins;
    var bLen = F(Math.max(0, innerLen) * fraction);
    if (radius > 0) {
      round(x, y, w, h, bLine || bBg, radius);
      if (bLine && border > 0) round(x + border, y + border, w - 2 * border, h - 2 * border, bBg || GREY.white, Math.max(0, radius - border));
      else round(x, y, w, h, bBg, radius);
      var ir = Math.max(0, radius - ins), ix = x + ins, iy = y + ins, iw = w - 2 * ins, ih = h - 2 * ins;
      if (iw > 0 && ih > 0 && bLen > 0) {
        if (vertical) round(ix, reverse ? iy + ih - bLen : iy, iw, bLen, bFill, ir);
        else round(reverse ? ix + iw - bLen : ix, iy, bLen, ih, bFill, ir);
      }
    } else {
      pr(ox, oy, length, thickness, bBg);
      if (innerLen > 0 && innerThick > 0 && bLen > 0) pr(reverse ? innerOx + innerLen - bLen : innerOx, innerOy, bLen, innerThick, bFill);
      if (bLine && border > 0) {
        ctx.fillStyle = bLine;
        ctx.fillRect(x, y, w, border); ctx.fillRect(x, y + h - border, w, border);
        ctx.fillRect(x, y, border, h); ctx.fillRect(x + w - border, y, border, h);
      }
    }
    if (innerLen > 0 && innerThick > 0) {
      var bStart = reverse ? innerLen - bLen : 0, clipR = radius > 0 ? Math.max(0, radius - ins) : 0, bTick = colour(cTick, GREY.black);
      eachTick(innerLen, function (pos, tw) {
        if (!bTick) return;
        var inF = pos >= bStart && pos < bStart + bLen;
        var th = Math.max(1, F(innerThick * tickPct / 100));
        if (clipR > 0) {
          var edge = Math.min(pos, innerLen - pos);
          if (edge < clipR) th = Math.min(th, 2 * F(Math.sqrt(Math.max(0, clipR * clipR - (clipR - edge) * (clipR - edge)))));
        }
        if (th > 0) pr(innerOx + pos, innerOy + F((innerThick - th) / 2), tw, th, (invertRead && inF) ? colour(cInvert, bBg) : bTick);
      });
    }
  }
  // Chapter ticks as the plugin builds them: {fraction, width, depth}.
  function sampleTicks(s, level, multiplier) {
    if (!level || level === "off") return [];
    var m = multiplier || 2, total = s.page_count || 1, out = [];
    (s.chapter_starts || []).forEach(function (p) {
      var f = p / total;
      if (p > 1 && f > 0 && f < 1) out.push([f, Math.max(1, m - 1), 1]);
    });
    return out;
  }
  function fractionOf(s, type) { return type === "chapter" ? (parseInt(s.chap_pct, 10) || 0) / 100 : (s.page_num || 0) / (s.page_count || 1); }
  // A canvas holding one bar. w and h are device pixels; k turns them into
  // preview pixels. The canvas is a little larger than the bar, because end
  // caps, dots and tall ticks may reach past its rectangle.
  function barCanvas(w, h, k, cfg) {
    var pad = Math.ceil(Math.min(w, h) / 2) + 2, c = document.createElement("canvas");
    c.width = w + 2 * pad; c.height = h + 2 * pad; c.className = "be-barc";
    c.style.width = c.width * k + "px"; c.style.height = c.height * k + "px";
    c.style.margin = (-pad * k) + "px"; c.dataset.pad = pad * k;
    var ctx = c.getContext("2d");
    if (ctx) { ctx.translate(pad, pad); paintBar(ctx, 0, 0, w, h, cfg.fraction, cfg.ticks, cfg.style, cfg.vertical, cfg.reverse, cfg.colors); }
    c.setAttribute("role", "img"); c.setAttribute("aria-label", "Progress bar, " + Math.round(cfg.fraction * 100) + "%");
    return c;
  }
  // Inline bars are drawn once the row has its final widths.
  function paintInlineBars(root, k) {
    [].forEach.call(root.querySelectorAll(".be-bar--canvas"), function (span) {
      var cfg = span.__bar; if (!cfg) return;
      var w = Math.floor(span.getBoundingClientRect().width / k + 0.01);
      span.textContent = "";
      if (w >= 1) span.appendChild(barCanvas(w, cfg.h, k, cfg));
    });
  }

  function barNode(spec, opts) {
    var b = document.createElement("span");
    b.className = "be-bar be-bar--" + ((opts && opts.barStyle) || "bordered");
    var w = /^(\d+)/.exec(spec || ""), h = /v(\d+)/.exec(spec || "");
    var k = (opts && opts.pxScale) || 1;
    if (w) { b.style.flex = "0 0 auto"; b.style.width = (w[1] * k) + "px"; }
    if (h) b.style.height = Math.max(2, h[1] * k) + "px";
    var bar = opts && opts.bar;
    if (bar && CANVAS_STYLES[bar.style]) {
      var hd = h ? +h[1] : bar.h;
      b.className = "be-bar--canvas";
      b.style.height = hd * k + "px";
      b.__bar = { h: hd, style: bar.style, fraction: bar.fraction, ticks: bar.ticks, reverse: bar.reverse, colors: bar.colors, vertical: false };
      return b;
    }
    var f = document.createElement("span"); f.style.width = "37%"; b.appendChild(f);
    return b;
  }

  // ---------------------------------------------------------------- Lua tables
  // Reads the `return { ... }` of a preset file: strings, numbers, booleans,
  // nested tables, `[2] = x` keys. Anything else stops the parse.
  function parseLua(src) {
    var i = src.indexOf("return");
    if (i < 0) throw new Error("no table");
    i += 6;
    function ws() {
      for (;;) {
        while (i < src.length && /\s/.test(src[i])) i++;
        if (src[i] === "-" && src[i + 1] === "-") { while (i < src.length && src[i] !== "\n") i++; } else break;
      }
    }
    function str() {
      var q = src[i++], out = "";
      while (i < src.length && src[i] !== q) {
        if (src[i] === "\\") {
          var c = src[++i];
          if (c === "n") out += "\n"; else if (c === "t") out += "\t";
          else if (/\d/.test(c)) { var d = /^\d{1,3}/.exec(src.slice(i))[0]; out += String.fromCharCode(+d); i += d.length - 1; }
          else out += c;
          i++;
        } else out += src[i++];
      }
      i++;
      // the file is UTF-8 with \ddd byte escapes: put the bytes back together
      if (/[\u0080-ÿ]/.test(out)) { try { out = decodeURIComponent(escape(out)); } catch (e) {} }
      return out;
    }
    function value() {
      ws();
      var c = src[i];
      if (c === "{") return table();
      if (c === '"' || c === "'") return str();
      var m = /^(true|false|nil|0x[0-9a-f]+|-?\d+(?:\.\d+)?(?:e[+-]?\d+)?)/i.exec(src.slice(i, i + 40));
      if (!m) throw new Error("bad value at " + i);
      i += m[0].length;
      return m[0] === "true" ? true : m[0] === "false" ? false : m[0] === "nil" ? null : Number(m[0]);
    }
    function table() {
      i++;
      var arr = [], obj = {}, named = false, n = 0;
      for (;;) {
        ws();
        if (src[i] === "}") { i++; break; }
        var m;
        if (src[i] === "[") {
          i++; var k = value(); ws(); i++; ws(); i++;
          obj[k] = value(); named = true;
        } else if ((m = /^([A-Za-z_]\w*)\s*=(?!=)/.exec(src.slice(i, i + 80)))) {
          i += m[0].length; obj[m[1]] = value(); named = true;
        } else { obj[++n] = value(); arr.push(obj[n]); }
        ws();
        if (src[i] === "," || src[i] === ";") i++;
      }
      return named ? obj : arr;
    }
    return value();
  }
  function at(t, idx) { return t ? (Array.isArray(t) ? t[idx - 1] : t[idx]) : undefined; }
  function list(t) {
    if (!t) return [];
    if (Array.isArray(t)) return t;
    return Object.keys(t).filter(function (k) { return /^\d+$/.test(k); }).sort(function (a, b) { return a - b; }).map(function (k) { return t[k]; });
  }

  // ---------------------------------------------------------------- a whole preset
  var FILLER = "In my younger and more vulnerable years my father gave me some advice that I’ve been turning over in my mind ever since. “Whenever you feel like criticizing any one,” he told me, “just remember that all the people in this world haven’t had the advantages that you’ve had.” He didn’t say any more, but we’ve always been unusually communicative in a reserved way, and I understood that he meant a great deal more than that. In consequence, I’m inclined to reserve all judgments, a habit that has opened up many curious natures to me and also made me the victim of not a few veteran bores.";
  // Draws `preset` (a parsed table) into `el`, a .be-page box of any width.
  function renderPreset(el, preset) {
    var W = el.clientWidth || 300;
    // Margins, bars and nudges are stored in device pixels. A preset that records
    // the screen scale it was made at (px_scale, short side / 600) is drawn at
    // that scale; the rest are drawn as a 1236px-wide screen shows them.
    var made = +preset.px_scale;
    var dev = made >= 0.5 && made <= 6 ? made : 2.06;   // the device's scale: short side / 600
    var px = W / (dev * 600);   // one device pixel, in preview pixels
    el.textContent = "";
    var d = preset.defaults || {};
    var scale = (d.font_scale || 100) / 100;
    var body = document.createElement("div"); body.className = "be-body"; body.textContent = FILLER + " " + FILLER; el.appendChild(body);
    var s = sample();
    ["t", "b"].forEach(function (row) {
      var boxes = {};
      var edge = (row === "t" ? (d.margin_top == null ? 10 : d.margin_top) : (d.margin_bottom == null ? 10 : d.margin_bottom)) * px;
      ["l", "c", "r"].forEach(function (col) {
        var pos = (preset.positions || {})[row + col];
        if (!pos || pos.disabled) return;
        var box = document.createElement("div");
        box.className = "be-pos be-pos--" + row + " be-pos--" + col;
        box.style[row === "t" ? "top" : "bottom"] = (edge + (pos.v_offset || 0) * px) + "px";
        var side = (col === "l" ? d.margin_left : d.margin_right); side = (side == null ? 18 : side) * px;
        if (col === "l") box.style.left = (side + (pos.h_offset || 0) * px) + "px";
        if (col === "r") box.style.right = (side + (pos.h_offset || 0) * px) + "px";
        if (col === "c") { box.style.left = "50%"; box.style.translate = "-50% 0"; }
        list(pos.lines).forEach(function (fmt, k) {
          var idx = k + 1;
          var filter = at(pos.line_page_filter, idx);
          if (filter === "odd" && s.page_num % 2 === 0) return;
          if (filter === "even" && s.page_num % 2 === 1) return;
          // As KOReader sizes a line: the font size is rounded and scaled to
          // device pixels, and the line box is the font's own height plus a
          // small padding above and below (TextWidget's Size.padding.small).
          var nominal = Math.max(1, Math.floor((at(pos.line_font_size, idx) || d.font_size || 14) * scale + 0.5));
          var fdev = Math.ceil(nominal * dev);
          var hdev = Math.ceil(fdev * 1.362) + 2 * Math.ceil(2 * dev);
          // An inline bar: as tall as the font unless the line says otherwise,
          // a chapter bar unless its type names the book.
          var btype = at(pos.line_bar_type, idx) || "", bticks = at(pos.line_bar_chapter_ticks, idx);
          var isBook = /^book/.test(btype);
          var tickLevel = btype === "book" ? bticks : /^book_ticks/.test(btype) ? "all" : null;
          var node = renderLine(fmt, { sample: s, pxScale: px, barStyle: at(pos.line_bar_style, idx), bar: {
            style: at(pos.line_bar_style, idx) || "bordered", h: at(pos.line_bar_height, idx) || fdev,
            fraction: fractionOf(s, isBook ? "book" : "chapter"), ticks: isBook ? sampleTicks(s, tickLevel) : [],
            reverse: at(pos.line_bar_direction, idx) === "rtl",
            colors: Object.assign({}, at(pos.line_bar_colors, idx) || {}, { unread_height: at(pos.line_bar_unread_height, idx) })
          } });
          if (!node) return;
          var tallest = node.querySelector(".be-bar--canvas");
          if (tallest && tallest.__bar.h > hdev) hdev = tallest.__bar.h;
          node.style.fontSize = fdev * px + "px";
          node.style.lineHeight = hdev * px + "px";
          node.style.height = hdev * px + "px";
          var style = at(pos.line_style, idx) || "";
          var stack = fontStack(at(pos.line_font_face, idx));
          if (stack) node.style.fontFamily = stack;
          if (/bold/.test(style)) node.style.fontWeight = "700";
          if (/italic/.test(style)) node.style.fontStyle = "italic";
          if (at(pos.line_uppercase, idx)) node.style.textTransform = "uppercase";
          var hn = (at(pos.line_h_nudge, idx) || 0) * px, vn = (at(pos.line_v_nudge, idx) || 0) * px;
          if (hn || vn) node.style.transform = "translate(" + hn + "px," + vn + "px)";
          box.appendChild(node);
        });
        if (box.childNodes.length) { el.appendChild(box); boxes[col] = { box: box, off: side + (pos.h_offset || 0) * px }; }
      });
      limitRow(boxes, W, (d.overlap_gap == null ? 50 : d.overlap_gap) * px, d.truncation_priority || "center",
        (d.margin_left == null ? 18 : d.margin_left) * px, (d.margin_right == null ? 18 : d.margin_right) * px);
      paintInlineBars(el, px);
    });
    // Older files keep bar colours and tick sizes at the top level; the plugin
    // moves them onto each enabled bar when it reads the file (its
    // barColorsToPerBar). A bar's own values win.
    var old = Object.assign({}, preset.bar_colors || {});
    if (preset.tick_height_pct != null) old.tick_height_pct = preset.tick_height_pct;
    if (preset.tick_width_multiplier != null) old.tick_width_multiplier = preset.tick_width_multiplier;
    delete old.read_height_pct; delete old.unread_height_pct;
    list(preset.progress_bars).forEach(function (b) {
      if (!b || !b.enabled) return;
      if (Object.keys(old).length) {
        var own = (b.colors && typeof b.colors === "object") ? b.colors : {};
        b = Object.assign({}, b, { colors: Object.assign({}, old, own) });
      }
      var bar = document.createElement("div");
      var anchor = b.v_anchor || "bottom", vert = anchor === "left" || anchor === "right";
      bar.className = "be-full be-bar be-bar--" + (b.style || "solid") + (vert ? " be-full--v" : "");
      var radial = /^radial/.test(b.style || "");
      var th = Math.max(1.5, (b.height || (radial ? 60 : 20)) * px);
      var pct = b.type === "chapter" ? 37 : 19;
      // as computeBarRect: a side bar reads margin_left/right as its top and
      // bottom insets; a radial bar is a square centred along the long axis
      var a0 = (b.margin_left || 0) * px, a1 = (b.margin_right || 0) * px, mv = (b.margin_v || 0) * px;
      var H = el.clientHeight || W * 4 / 3, span = (vert ? H : W) - a0 - a1;
      if (radial) {
        var sidePx = Math.min(th, span), start = a0 + (span - sidePx) / 2;
        bar.style.width = bar.style.height = sidePx + "px";
        bar.style[vert ? "top" : "left"] = start + "px"; bar.style[anchor] = mv + "px";
        bar.style.setProperty("--be-pct", pct + "%");
        el.appendChild(bar); return;
      }
      if (CANVAS_STYLES[b.style || "solid"]) {
        // the bar's rectangle in device pixels, as computeBarRect, then the
        // plugin's own painter on a canvas of that size
        var Wd = Math.round(W / px), Hd = Math.round(H / px), td = b.height || 20, m0 = b.margin_left || 0, m1 = b.margin_right || 0, mvd = b.margin_v || 0;
        var rw = vert ? td : Wd - m0 - m1, rh = vert ? Hd - m0 - m1 : td;
        var rx = vert ? (anchor === "left" ? mvd : Wd - mvd - td) : m0, ry = vert ? m0 : (anchor === "top" ? mvd : Hd - mvd - td);
        if (rw < 1 || rh < 1) return;
        var dir = b.direction || (vert ? "ttb" : "ltr"), cols = Object.assign({}, b.colors || {});
        if (b.unread_height != null) cols.unread_height = b.unread_height;
        var cv = barCanvas(rw, rh, px, {
          style: b.style || "solid", fraction: fractionOf(s, b.type), vertical: dir === "ttb" || dir === "btt", reverse: dir === "rtl" || dir === "btt",
          ticks: b.type === "book" ? sampleTicks(s, b.chapter_ticks, cols.tick_width_multiplier) : [], colors: cols
        });
        cv.style.position = "absolute"; cv.style.left = rx * px + "px"; cv.style.top = ry * px + "px";
        el.appendChild(cv); return;
      }
      if (vert) {
        bar.style.width = th + "px"; bar.style.height = "auto"; bar.style[anchor] = mv + "px";
        bar.style.top = a0 + "px"; bar.style.bottom = a1 + "px";
      } else {
        bar.style.height = th + "px"; bar.style[anchor] = mv + "px";
        bar.style.left = a0 + "px"; bar.style.right = a1 + "px";
      }
      var f = document.createElement("span");
      f.style[vert ? "height" : "width"] = pct + "%";
      bar.appendChild(f); el.appendChild(bar);
    });
  }

  // The plugin's calculateRowLimits, in preview pixels: how wide the left,
  // centre and right positions of one row may be before they are cut with an
  // ellipsis. Widths are the text's own; a bar or spacer has none.
  function textWidth(box) {
    var w = 0, r = document.createRange();
    [].forEach.call(box.children, function (line) {
      var lw = 0;
      if (line.classList.contains("be-line--wide")) {
        [].forEach.call(line.childNodes, function (n) {
          if (n.nodeType === 1 && /be-bar|be-spacer/.test(n.className)) return;
          r.selectNode(n); lw += r.getBoundingClientRect().width;
        });
      } else { r.selectNodeContents(line); lw = r.getBoundingClientRect().width; }
      if (lw > w) w = lw;
    });
    return w;
  }
  function rowLimits(lw, cw, rw, W, gap, off, priority, lo, ro) {
    var L = {}, half, eff;
    if (cw == null && lw != null && rw != null) {
      eff = Math.max(0, W / 2 - gap / 2 - off);
      if (lw <= eff && rw <= eff) return L;
      if (lw <= eff) L.r = Math.max(0, W - gap - 2 * off - lw);
      else if (rw <= eff) L.l = Math.max(0, W - gap - 2 * off - rw);
      else { L.l = eff; L.r = eff; }
      return L;
    }
    if (priority === "sides") {
      var la = lw != null ? Math.min(lw, Math.max(0, W - off)) : 0, ra = rw != null ? Math.min(rw, Math.max(0, W - off)) : 0;
      if (la > 0 && ra > 0) {
        half = Math.max(0, W / 2 - gap / 2 - off);
        if (la > half) { L.l = half; la = half; }
        if (ra > half) { L.r = half; ra = half; }
      }
      if (cw != null) { var cm = Math.max(0, W - 2 * (Math.max(la, ra) + off + gap)); if (cw > cm) L.c = cm; }
      return L;
    }
    if (cw != null) {
      var cmax = Math.max(0, W - 2 * gap);
      if (cw > cmax) { L.c = cmax; cw = cmax; }
      var side = Math.max(0, (W - cw) / 2 - gap);
      if (lw != null && lw > side - off) L.l = Math.max(0, side - off);
      if (rw != null && rw > side - off) L.r = Math.max(0, side - off);
    } else {
      var room = Math.max(0, W - lo - ro);
      if (lw != null && rw == null && lw > room) L.l = room;
      if (rw != null && lw == null && rw > room) L.r = room;
    }
    return L;
  }
  function limitRow(b, W, gap, priority, ml, mr) {
    var w = {}, elastic = {};
    ["l", "c", "r"].forEach(function (k) {
      if (!b[k]) return;
      w[k] = textWidth(b[k].box);
      elastic[k] = !!b[k].box.querySelector(".be-line--wide");
    });
    var lo = b.l ? b.l.off : ml, ro = b.r ? b.r.off : mr;
    var L = rowLimits(w.l, w.c, w.r, W, gap, Math.max(lo, ro), priority, lo, ro);
    ["l", "c", "r"].forEach(function (k) {
      if (!b[k]) return;
      var box = b[k].box, lim = L[k];
      // a line alone on its row is still held inside the margins
      if (lim == null) { var room = k === "c" ? W - 2 * Math.max(ml, mr) : W - ml - mr - (b[k].off - (k === "l" ? ml : mr)); if (w[k] > room) lim = room; }
      if (elastic[k]) {
        // a bar or spacer fills the room the neighbours leave
        var lt = (w.l || 0) + (b.l ? lo : 0), rt = (w.r || 0) + (b.r ? ro : 0), avail;
        if (k === "c") avail = W - 2 * (Math.max(lt, rt) + (lt || rt ? gap : Math.max(ml, mr)));
        else if (b.c) avail = (W - (elastic.c ? 0 : w.c)) / 2 - gap - b[k].off;
        else avail = W - b[k].off - (k === "l" ? (b.r ? rt + gap : mr) : (b.l ? lt + gap : ml));
        box.style.width = Math.max(0, avail) + "px";
      } else if (lim != null) { box.style.maxWidth = lim + "px"; box.classList.add("be-pos--cut"); }
    });
  }

  window.Bookends = { renderLine: renderLine, renderPreset: renderPreset, parseLua: parseLua, sample: sample, fontsReady: fontsReady };
})();
