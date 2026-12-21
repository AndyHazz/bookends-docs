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
      batt: "73%", batt_icon: "", wifi: "", wifi_icon: "",
      light: 18, light_pct: "56%", light_icon: "", warmth: 12, warmth_pct: "50%", warmth_icon: "",
      nightmode: "", mem: "33%", ram: "128M", disk: "2.4G", invert: "",
      format: "EPUB", lang: "en", status: "reading", status_label: "Reading", rating: "",
      plugin_content: "", genre: "Fiction", genres: "Fiction"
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
      if (m[2] === "icon") { var ic = document.createElement("span"); ic.className = "be-icon"; stack[stack.length - 1].appendChild(ic); continue; }
      if (m[1]) { if (stack.length > 1) stack.pop(); continue; }
      var el = document.createElement("span");
      if (m[2] === "b") el.style.fontWeight = "700";
      else if (m[2] === "i") el.style.fontStyle = "italic";
      else if (m[2] === "u") el.style.textTransform = "uppercase";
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
  function barNode(spec, opts) {
    var b = document.createElement("span");
    b.className = "be-bar be-bar--" + ((opts && opts.barStyle) || "bordered");
    var w = /^(\d+)/.exec(spec || ""), h = /v(\d+)/.exec(spec || "");
    var k = (opts && opts.pxScale) || 1;
    if (w) { b.style.flex = "0 0 auto"; b.style.width = (w[1] * k) + "px"; }
    if (h) b.style.height = Math.max(2, h[1] * k) + "px";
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
          var node = renderLine(fmt, { sample: s, pxScale: px, barStyle: at(pos.line_bar_style, idx) });
          if (!node) return;
          // As KOReader sizes a line: the font size is rounded and scaled to
          // device pixels, and the line box is the font's own height plus a
          // small padding above and below (TextWidget's Size.padding.small).
          var nominal = Math.max(1, Math.floor((at(pos.line_font_size, idx) || d.font_size || 14) * scale + 0.5));
          var fdev = Math.ceil(nominal * dev);
          var hdev = Math.ceil(fdev * 1.362) + 2 * Math.ceil(2 * dev);
          node.style.fontSize = fdev * px + "px";
          node.style.lineHeight = hdev * px + "px";
          node.style.height = hdev * px + "px";
          var style = at(pos.line_style, idx) || "";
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
    });
    list(preset.progress_bars).forEach(function (b) {
      if (!b || !b.enabled) return;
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

  window.Bookends = { renderLine: renderLine, renderPreset: renderPreset, parseLua: parseLua, sample: sample };
})();
