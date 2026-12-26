/* Bookends docs: the preset builder. An editor for the six positions, the
   page's margins and the progress bars, with the gallery's own preview engine
   drawing the result as you type. It reads and writes the plugin's preset
   files, so a preset from the gallery or from a device opens here too. */
(function () {
  "use strict";
  var B = window.Bookends;
  var RAW = "https://raw.githubusercontent.com/AndyHazz/bookends-presets/main/";
  var BASE = (function () {
    var src = (document.currentScript && document.currentScript.src) || "";
    return src.replace(/javascripts\/[^\/]*$/, "");
  })();
  var STORE = "bookends-builder-1", PAIRED = "bookends-builder-paired", OPENED = "bookends-builder-opened";
  var INSTALL = "https://bookends-submit.andy-nmc.workers.dev/install";
  var POS = [["tl", "Top left"], ["tc", "Top centre"], ["tr", "Top right"], ["bl", "Bottom left"], ["bc", "Bottom centre"], ["br", "Bottom right"]];
  var MAX_BARS = 8;
  // short side of the screen in pixels; the plugin's scale is this over 600
  var SCREENS = [
    [600, "600 px wide (6 inch, 167 ppi)"], [758, "758 px wide (6 inch, 212 ppi)"],
    [1072, "1072 px wide (6 inch, 300 ppi: Kobo Clara, Kindle 11)"],
    [1236, "1236 px wide (6.8 inch: Kindle Paperwhite 5)"],
    [1264, "1264 px wide (7 inch: Kobo Libra, Kindle Oasis, Paperwhite 6)"],
    [1404, "1404 px wide (10.3 inch: Kobo Elipsa)"], [1440, "1440 px wide (8 inch: Kobo Sage, Forma)"],
    [1860, "1860 px wide (10.2 inch: Kindle Scribe)"]
  ];
  var STOPS = [["start", "Start"], ["lines", "Lines"], ["bars", "Bars"], ["page", "Page"], ["keep", "Keep it"]];
  var FACES = [["", "Your default font"], ["@family:ui", "KOReader's interface font"], ["@family:serif", "Serif"], ["@family:sans-serif", "Sans-serif"],
    ["@family:monospace", "Monospace"], ["@family:cursive", "Cursive"], ["@family:fantasy", "Fantasy"]];
  var FILTERS = [["", "Every page"], ["odd", "Odd pages"], ["even", "Even pages"]];
  var BAR_STYLES = [["solid", "Solid"], ["bordered", "Bordered"], ["rounded", "Rounded"], ["metro", "Metro"], ["wavy", "Wave"], ["radial", "Radial"], ["radial_hollow", "Radial hollow"], ["pacman", "Pacman"]];
  var LINE_BAR_STYLES = [["", "Bordered"]].concat(BAR_STYLES.filter(function (s) { return s[0] !== "bordered"; }));
  function named(list, v) { var f = list.filter(function (o) { return o[0] === v; })[0]; return f ? f[1] : v; }
  var ANCHORS = [["bottom", "Bottom"], ["top", "Top"], ["left", "Left"], ["right", "Right"]];
  var TICKS = [["off", "Off"], ["level1", "Top level"], ["level2", "Top 2 levels"], ["all", "All levels"]];
  var LINE_BAR_TYPES = [["", "Chapter"], ["book", "Book"], ["book_ticks", "Book, top-level chapter ticks"], ["book_ticks2", "Book, top 2 levels of ticks"], ["book_ticks_all", "Book, all chapter ticks"]];

  function h(tag, attrs, kids) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else if (k.slice(0, 2) === "on") n.addEventListener(k.slice(2), v);
      else if (k in n && k !== "list" && k !== "type") n[k] = v;
      else n.setAttribute(k, v === true ? "" : v);
    });
    (kids || []).forEach(function (c) { if (c != null) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return n;
  }
  function clone(v) { return v == null ? v : JSON.parse(JSON.stringify(v)); }
  function at(t, idx) { return t ? (Array.isArray(t) ? t[idx - 1] : t[idx]) : undefined; }
  function list(t) {
    if (!t) return [];
    if (Array.isArray(t)) return t;
    return Object.keys(t).filter(function (k) { return /^\d+$/.test(k); }).sort(function (a, b) { return a - b; }).map(function (k) { return t[k]; });
  }

  // ---------------------------------------------------------------- the model
  // A line carries its own settings (f: the preset's line_* fields by name), so
  // moving or removing a line moves them with it. Anything in an opened file
  // that this page has no control for is kept and written back out.
  function blank() {
    var m = { name: "", author: "", description: "", screen: 1236, sel: "bc", pos: {}, bars: [], extra: {},
      defaults: { font_size: 14, font_scale: 100, margin_top: 10, margin_bottom: 10, margin_left: 18, margin_right: 18, overlap_gap: 50, truncation_priority: "center" } };
    POS.forEach(function (p) { m.pos[p[0]] = { lines: [], extra: {} }; });
    return m;
  }
  function starter() {
    return fromPreset({
      defaults: blank().defaults,
      positions: {
        tl: { lines: ["%author ⋮ %title"], line_font_size: { 1: 12 } },
        tc: { lines: ["%time_12h · %weekday_short %date"], line_font_size: { 1: 14 }, line_style: { 1: "bold" } },
        tr: { lines: ["%chap_title"], line_style: { 1: "bold" } },
        bl: { lines: ["⏳ %session_time session"] },
        bc: { lines: ["Page %page_num of %page_count"], line_font_size: { 1: 16 } },
        br: { lines: ["%batt_icon %wifi"], line_font_size: { 1: 10 } }
      }
    });
  }
  function fromPreset(p) {
    var m = blank();
    m.name = typeof p.name === "string" ? p.name : "";
    m.author = typeof p.author === "string" ? p.author : "";
    m.description = typeof p.description === "string" ? p.description : "";
    if (p.defaults && typeof p.defaults === "object") m.defaults = Object.assign({}, m.defaults, clone(p.defaults));
    var made = +p.px_scale;
    // Text scale and width only part when a DPI is set on the device. px_screen
    // records the width; without it (false) the width is worked out from the scale.
    if (made >= 0.5 && made <= 6) {
      var scr = p.px_screen && typeof p.px_screen === "object" ? p.px_screen : {}, wide = +scr.w;
      if (wide >= 300 && wide <= 6000) {
        m.screen = Math.round(wide); m.px_screen = clone(scr);
        if (Math.abs(made * 600 / wide - 1) > 0.02) m.px_scale = made;
      } else { m.screen = Math.round(made * 600); m.px_screen = false; }
    }
    POS.forEach(function (pp) {
      var src = (p.positions || {})[pp[0]]; if (!src || typeof src !== "object") return;
      var out = m.pos[pp[0]];
      out.lines = list(src.lines).map(function (t) { return { text: String(t == null ? "" : t), f: {} }; });
      Object.keys(src).forEach(function (k) {
        if (k === "lines") return;
        if (/^line_/.test(k) && src[k] && typeof src[k] === "object") {
          out.lines.forEach(function (ln, i) { var v = at(src[k], i + 1); if (v != null) ln.f[k] = clone(v); });
        } else out.extra[k] = clone(src[k]);
      });
    });
    m.bars = list(p.progress_bars).filter(function (b) { return b && typeof b === "object"; }).slice(0, MAX_BARS).map(clone);
    // older files keep bar colours at the top level; put them on each bar, as the plugin does
    var old = Object.assign({}, p.bar_colors || {});
    if (p.tick_height_pct != null) old.tick_height_pct = p.tick_height_pct;
    if (p.tick_width_multiplier != null) old.tick_width_multiplier = p.tick_width_multiplier;
    delete old.read_height_pct; delete old.unread_height_pct;
    if (Object.keys(old).length) m.bars.forEach(function (b) { if (b.enabled) b.colors = Object.assign({}, old, b.colors && typeof b.colors === "object" ? b.colors : {}); });
    Object.keys(p).forEach(function (k) {
      if (["name", "author", "description", "defaults", "positions", "progress_bars", "px_scale", "px_screen", "schema_version", "bar_colors", "tick_height_pct", "tick_width_multiplier", "enabled", "gallery"].indexOf(k) < 0) m.extra[k] = clone(p[k]);
    });
    // One shared background key means "both rows"; edit them as two and fold them back on the way out.
    if (m.extra.background_color != null) {
      ["background_color_top", "background_color_bottom"].forEach(function (k) { if (m.extra[k] == null) m.extra[k] = clone(m.extra.background_color); });
      delete m.extra.background_color;
    }
    var first = POS.filter(function (pp) { return m.pos[pp[0]].lines.length; })[0];
    m.sel = first ? first[0] : "bc";
    return m;
  }
  function toPreset(m) {
    var p = Object.assign({}, clone(m.extra));
    if (p.background_color_top && JSON.stringify(p.background_color_top) === JSON.stringify(p.background_color_bottom)) {
      p.background_color = p.background_color_top;
      delete p.background_color_top; delete p.background_color_bottom;
    }
    if (m.name.trim()) p.name = m.name.trim();
    if (m.author.trim()) p.author = m.author.trim();
    if (m.description.trim()) p.description = m.description.trim();
    p.defaults = clone(m.defaults);
    p.positions = {};
    POS.forEach(function (pp) {
      var src = m.pos[pp[0]], out = Object.assign({}, clone(src.extra));
      out.lines = src.lines.map(function (ln) { return ln.text; });
      src.lines.forEach(function (ln, i) {
        Object.keys(ln.f).forEach(function (k) {
          var v = ln.f[k]; if (v == null || v === "") return;
          (out[k] = out[k] || {})[i + 1] = clone(v);
        });
      });
      p.positions[pp[0]] = out;
    });
    p.progress_bars = clone(m.bars);
    // an empty colours table would switch on "Custom colours" for the bar
    p.progress_bars.forEach(function (b) { if (b.colors && !Object.keys(b.colors).length) delete b.colors; });
    p.px_scale = m.px_scale || Math.round(m.screen / 600 * 1000) / 1000;
    if (m.px_screen !== false) p.px_screen = clone(m.px_screen) || { w: m.screen };
    p.schema_version = 5;
    return p;
  }

  // ---------------------------------------------------------------- Lua out
  function luaString(s) {
    return '"' + String(s).replace(/[\\"]/g, "\\$&").replace(/\n/g, "\\n").replace(/\r/g, "\\r")
      .replace(/[\u0000-\u001f\u007f]/g, function (c) { return "\\" + ("00" + c.charCodeAt(0)).slice(-3); }) + '"';
  }
  function toLua(v, ind) {
    ind = ind || "";
    if (v === null || v === undefined) return "nil";
    if (typeof v === "boolean") return v ? "true" : "false";
    if (typeof v === "number") return isFinite(v) ? String(v) : "0";
    if (typeof v === "string") return luaString(v);
    var inner = ind + "    ", out = [];
    if (Array.isArray(v)) v.forEach(function (x) { out.push(inner + toLua(x, inner) + ","); });
    else Object.keys(v).sort(function (a, b) {
      var na = /^\d+$/.test(a), nb = /^\d+$/.test(b);
      return na && nb ? a - b : na ? -1 : nb ? 1 : a < b ? -1 : a > b ? 1 : 0;
    }).forEach(function (k) {
      if (v[k] === null || v[k] === undefined) return;
      var key = /^\d+$/.test(k) ? "[" + k + "]" : /^[A-Za-z_]\w*$/.test(k) ? k : "[" + luaString(k) + "]";
      out.push(inner + key + " = " + toLua(v[k], inner) + ",");
    });
    return out.length ? "{\n" + out.join("\n") + "\n" + ind + "}" : "{}";
  }
  function fileText(m) {
    return "-- Bookends preset: " + (m.name.trim() || "Untitled").replace(/[\r\n]/g, " ") + "\nreturn " + toLua(toPreset(m)) + "\n";
  }
  function fileName(m) {
    return ((m.name.trim() || "preset").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "preset") + ".lua";
  }

  // ---------------------------------------------------------------- the page
  function builder() {
    var root = document.querySelector("[data-be-builder]");
    if (!root || root.dataset.ready) return;
    root.dataset.ready = "1";
    root.textContent = "";

    var m, saved = null, before = null;   // before: what an opened link replaced
    try { saved = JSON.parse(localStorage.getItem(STORE) || "null"); if (saved && saved.pos && saved.defaults) m = Object.assign(blank(), saved); } catch (e) {}
    if (!m) m = starter();

    // The gallery is another page: what is framed by an e-reader's page has to
    // still know it on the way back from there.
    var framed = false;
    if (window.parent !== window) {
      framed = new URLSearchParams(location.search).get("device") === "1";
      try { if (framed) sessionStorage.setItem(PAIRED, "1"); else framed = sessionStorage.getItem(PAIRED) === "1"; } catch (e) {}
    }
    var link = { on: false, connected: false, reason: null, origin: null, n: 0, waiting: {}, pinged: 0, framed: framed };
    var devBox = h("div", { class: "be-b-dev" });
    // The page background: a setting on the e-reader, not part of the preset.
    var bg = { asked: false, available: null, images: [], image: "", file: null, pic: null, canvas: null, key: "",
      s: { page_bg_scaling: "auto", page_bg_night: "invert", page_bg_area: "page", page_bg_edge: "soft", page_bg_brightness: 0, page_bg_contrast: 0 } };
    var bgBox = h("section", { class: "be-b-sec" });
    var page = h("div", { class: "be-page be-b-page" });
    var mark = h("span", { class: "be-b-mark", "aria-hidden": "true" });
    var caption = h("p", { class: "be-b-cap" });
    var back = h("button", { type: "button", class: "be-b-link", text: "Go back to what I had", hidden: true, onclick: function () { m = before; before = null; back.hidden = true; done("Your preset is back."); } });
    var status = h("p", { class: "be-b-toast", role: "status" });
    var left = h("div", { class: "be-b-left" }, [h("div", { class: "be-b-stage" }, [page, mark]), caption, back]);
    var right = h("div", { class: "be-b-right", role: "tabpanel", id: "be-b-panel" });
    var quick = h("button", { type: "button", class: "be-b-btn be-b-main be-b-quick", text: "Send", title: "Send to your e-reader", hidden: true, onclick: function () { send(); } });

    // Five stops on a line, as the site's own sections are.
    var stop = "lines", places = null;
    var tabs = h("div", { class: "be-b-stops", role: "tablist", "aria-label": "Parts of the preset" }, STOPS.map(function (s) {
      return h("button", { type: "button", class: "be-b-stop", role: "tab", id: "be-b-stop-" + s[0], "aria-controls": "be-b-panel", "data-stop": s[0], text: s[1], onclick: function () { go(s[0]); } });
    }));
    tabs.addEventListener("keydown", function (e) {
      var i = STOPS.map(function (s) { return s[0]; }).indexOf(stop), n = STOPS.length;
      var j = e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowLeft" ? (i + n - 1) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
      if (j < 0) return;
      e.preventDefault(); go(STOPS[j][0]); tabs.children[j].focus();
    });
    var rail = h("div", { class: "be-b-rail" }, [tabs, quick]);
    var side = h("div", { class: "be-b-side" }, [rail, right]);
    root.appendChild(h("div", { class: "be-b" }, [left, side]));
    root.appendChild(status);
    function markStops() {
      [].forEach.call(tabs.children, function (b) { var on = b.dataset.stop === stop; b.setAttribute("aria-selected", on ? "true" : "false"); b.tabIndex = on ? 0 : -1; });
      right.setAttribute("aria-labelledby", "be-b-stop-" + stop);
      left.classList.toggle("is-lines", stop === "lines");
    }
    // Moving to another stop starts it at its top, under whatever is pinned.
    function go(to) {
      stop = to; build();
      var head = document.querySelector(".md-header"), top = head && head.offsetParent !== null ? head.offsetHeight : 0, grid = left.parentNode.getBoundingClientRect().top;
      if (narrow.matches) { if (left.classList.contains("is-folded")) window.scrollTo(0, window.scrollY + grid - top + lost()); }
      else if (grid < top) window.scrollTo(0, window.scrollY + grid - top - 16);
    }

    // On a narrow screen the whole preview scrolls away until only its foot is
    // left, then the middle of the page folds out: the top and bottom rows stay
    // pinned under the header. The band keeps its place in the page (the height
    // it lost is given back as a margin), so nothing below it jumps.
    var FOLD = 0.3, narrow = window.matchMedia("(max-width: 60em)"), foldQueued = false;
    function lost() { return Math.round(page.clientWidth * 4 / 3 * (1 - FOLD)); }
    function fold() {
      foldQueued = false;
      // on a narrow screen the stops are pinned with the page
      var home = narrow.matches ? left : side;
      if (rail.parentNode !== home) home.insertBefore(rail, home === side ? right : null);
      var on = left.classList.contains("is-folded");
      if (!narrow.matches) {
        left.style.top = left.style.marginBottom = "";
        if (on) { left.classList.remove("is-folded"); draw(); }
        return;
      }
      var head = document.querySelector(".md-header"), top = head && head.offsetParent !== null ? head.offsetHeight : 0;
      var cut = lost(), want = left.parentNode.getBoundingClientRect().top <= top - cut + 1;
      left.style.top = (want ? top : top - cut) + "px";
      left.style.marginBottom = want ? cut + "px" : "";
      if (want !== on) { left.classList.toggle("is-folded", want); draw(); }
    }
    function foldSoon() { if (!foldQueued) { foldQueued = true; requestAnimationFrame(fold); } }
    window.addEventListener("scroll", foldSoon, { passive: true });
    window.addEventListener("resize", function () { foldSoon(); growAll(); });
    foldSoon();

    var drawQueued = false;
    function store() { try { localStorage.setItem(STORE, JSON.stringify(m)); } catch (e) {} }
    function changed() {
      store();
      mirror();
      // at most once a minute: the e-reader stays up while the preset is being worked on
      if (link.origin && Date.now() - link.pinged > 60000) { link.pinged = Date.now(); window.parent.postMessage({ bookends: "active" }, link.origin); }
      if (drawQueued) return;
      drawQueued = true;
      requestAnimationFrame(function () { drawQueued = false; draw(); });
    }
    function draw() {
      mark.dataset.at = m.sel;
      caption.textContent = m.name.trim() || "Untitled preset";
      B.fontsReady().then(function () {
        if (places) places();
        try { B.renderPreset(page, toPreset(m)); } catch (e) { page.textContent = "This preset could not be drawn."; return; }
        var under = bgCanvas();
        if (under) page.insertBefore(under, page.firstChild);
        // six places to tap, over the drawn lines
        POS.forEach(function (pp) {
          var z = h("button", { type: "button", class: "be-b-zone be-b-zone--" + pp[0] + (m.sel === pp[0] ? " is-sel" : ""), "aria-label": "Edit " + pp[1].toLowerCase(), title: pp[1],
            onclick: function () { m.sel = pp[0]; go("lines"); changed(); } });
          page.appendChild(z);
        });
      });
    }

    // ---- small controls
    // Four arrows that nudge a line a pixel at a time, ten when held, as the
    // line editor on the e-reader does.
    function dpad(f, i) {
      var out = h("span", { class: "be-b-padout", "aria-live": "polite" });
      var reset = h("button", { type: "button", class: "be-b-padreset", text: "Put it back", onclick: function () { f.line_h_nudge = f.line_v_nudge = undefined; show(); changed(); } });
      function show() {
        var x = f.line_h_nudge || 0, y = f.line_v_nudge || 0, parts = [];
        if (x) parts.push(Math.abs(x) + " px " + (x > 0 ? "right" : "left"));
        if (y) parts.push(Math.abs(y) + " px " + (y > 0 ? "down" : "up"));
        out.textContent = parts.length ? parts.join(", ") : "Not moved";
        reset.hidden = !parts.length;
      }
      function step(key, d) { f[key] = ((f[key] || 0) + d) || undefined; show(); changed(); }
      function arrow(cls, label, key, sign) {
        var timer = null, held = false;
        var b = h("button", { type: "button", class: "be-b-btn be-b-chev be-b-chev-" + cls + " be-b-pad-" + cls, title: label + " (hold for 10)", "aria-label": "Move line " + (i + 1) + " " + label.toLowerCase() });
        function stop() { clearTimeout(timer); timer = null; }
        b.addEventListener("pointerdown", function () { held = false; stop(); timer = setTimeout(function () { held = true; step(key, sign * 10); }, 450); });
        ["pointerup", "pointerleave", "pointercancel"].forEach(function (e) { b.addEventListener(e, stop); });
        b.addEventListener("contextmenu", function (e) { e.preventDefault(); });
        b.addEventListener("click", function (e) { if (held) { held = false; return; } step(key, sign * (e.shiftKey ? 10 : 1)); });
        return b;
      }
      show();
      return h("div", { class: "be-b-nudge" }, [
        h("div", { class: "be-b-pad", role: "group", "aria-label": "Nudge line " + (i + 1) }, [
          arrow("u", "Up", "line_v_nudge", -1), arrow("l", "Left", "line_h_nudge", -1),
          arrow("r", "Right", "line_h_nudge", 1), arrow("d", "Down", "line_v_nudge", 1)
        ]),
        h("div", { class: "be-b-padside" }, [h("span", { class: "be-b-padlabel", text: "Nudge" }), out, h("small", { text: "Tap for 1 pixel, hold for 10." }), reset])
      ]);
    }

    function field(label, control, hint) {
      var w = h("label", { class: "be-b-f" }, [h("span", { text: label }), control]);
      if (hint) w.appendChild(h("small", { text: hint }));
      return w;
    }
    function num(get, set, o) {
      o = o || {};
      var i = h("input", { type: "number", inputMode: "numeric", value: get() == null ? "" : get(), placeholder: o.placeholder == null ? "" : String(o.placeholder), min: o.min, max: o.max, step: o.step || 1 });
      i.addEventListener("input", function () { var v = i.value.trim(); set(v === "" || isNaN(+v) ? undefined : +v); changed(); });
      return i;
    }
    function select(options, get, set, rebuild) {
      var s = h("select");
      var cur = get() == null ? "" : String(get());
      var known = options.some(function (o) { return o[0] === cur; });
      (known ? options : options.concat([[cur, cur]])).forEach(function (o) { s.appendChild(h("option", { value: o[0], text: o[1], selected: o[0] === cur })); });
      s.addEventListener("change", function () { set(s.value === "" ? undefined : s.value); if (rebuild) build(); changed(); });
      return s;
    }
    function check(label, get, set, rebuild) {
      var c = h("input", { type: "checkbox", checked: !!get() });
      c.addEventListener("change", function () { set(c.checked); if (rebuild) build(); changed(); });
      return h("label", { class: "be-b-c" }, [c, h("span", { text: label })]);
    }
    function button(label, fn, cls) { return h("button", { type: "button", class: "be-b-btn" + (cls ? " " + cls : ""), text: label, onclick: fn }); }
    function hexOf(v, def) {
      if (v && typeof v === "object") {
        if (v.hex) return (v.hex[0] === "#" ? v.hex : "#" + v.hex).toLowerCase();
        if (v.grey != null) { var g = Math.max(0, Math.min(255, v.grey | 0)).toString(16); g = g.length < 2 ? "0" + g : g; return "#" + g + g + g; }
      }
      return def;
    }
    // A colour that may be left to the plugin: the swatch is struck through
    // until it is chosen, and Clear gives it back.
    function shade(label, obj, key, def, unset) {
      var c = h("input", { type: "color", "aria-label": label });
      var out = h("span", { class: "be-b-shadeout" });
      var clear = h("button", { type: "button", class: "be-b-link", text: "Clear", "aria-label": "Clear the colour: " + label, onclick: function () { delete obj[key]; show(); changed(); c.focus(); } });
      var box = h("span", { class: "be-b-swatch" }, [c]);
      function show() {
        var on = obj[key] != null && obj[key] !== false;
        c.value = hexOf(obj[key], def);
        box.classList.toggle("is-unset", !on);
        out.textContent = on ? c.value.toUpperCase() : (unset || "Default");
        clear.hidden = !on;
      }
      function take() {
        var x = c.value, r = x.slice(1, 3), g = x.slice(3, 5), b = x.slice(5, 7);
        obj[key] = r === g && g === b ? { grey: parseInt(r, 16) } : { hex: x.toUpperCase() };
        show(); changed();
      }
      c.addEventListener("input", take);
      c.addEventListener("click", function () { if (box.classList.contains("is-unset")) take(); });
      show();
      return h("div", { class: "be-b-shade" }, [box, h("div", {}, [h("span", { class: "be-b-lab", text: label }), h("span", { class: "be-b-shadeline" }, [out, clear])])]);
    }
    // Bar styles, chosen by what they look like.
    function styleTiles(options, get, set, name) {
      var row = h("div", { class: "be-b-tiles", role: "group", "aria-label": name });
      options.forEach(function (o) {
        var st = o[0] || "bordered", round = /^radial/.test(st);
        var b = h("button", { type: "button", class: "be-b-tile", "aria-pressed": (get() || options[0][0]) === o[0] ? "true" : "false", onclick: function () {
          set(o[0] || undefined);
          [].forEach.call(row.children, function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
          changed();
        } }, [B.barSwatch(round ? 22 : 72, round ? 22 : st === "pacman" ? 18 : 12, { style: st, fraction: 0.4, zoom: 1.5 }), h("span", { text: o[1] })]);
        row.appendChild(b);
      });
      return row;
    }
    // A line's own field grows with what is typed in it.
    function grow(t) { t.style.height = "auto"; if (t.scrollHeight) t.style.height = t.scrollHeight + t.offsetHeight - t.clientHeight + "px"; }
    function growAll() { [].forEach.call(right.querySelectorAll(".be-b-text"), grow); }

    // ---- token picker
    var tokens = null, tokenTarget = null;
    var dlg = h("dialog", { class: "be-g-dialog be-b-tokens" });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    root.appendChild(dlg);
    function openTokens(input, ln) {
      tokenTarget = { input: input, ln: ln };
      var q = h("input", { type: "search", class: "be-g-search", placeholder: "Search: page, battery, time left…", "aria-label": "Search tokens" });
      var chips = h("div", { class: "be-g-sorts", role: "group", "aria-label": "Kind of token" });
      var rows = h("div", { class: "be-b-tokenlist" });
      var chip = "";
      function fill() {
        rows.textContent = "";
        if (!tokens) { rows.appendChild(h("p", { text: "Loading the token list…" })); return; }
        var needle = q.value.trim().toLowerCase(), n = 0;
        tokens.tokens.forEach(function (t) {
          if (chip && t[2] !== chip) return;
          if (needle && (t[0] + " " + t[1]).toLowerCase().indexOf(needle) < 0) return;
          n++;
          var live = h("span", { class: "be-b-live" });
          var node = null; try { node = B.renderLine(t[0], { sample: B.sample() }); } catch (e) {}
          // a bare condition shows whether it holds, not the dots between its tags
          if (/\]\.\.\.\[\/if\]$/.test(t[0])) live.textContent = node ? "True now" : "Not true now";
          else if (t[0] === "%spacer") live.textContent = "Fills the gap";
          else if (node) live.appendChild(node); else live.textContent = "Hidden now";
          rows.appendChild(h("button", { type: "button", class: "be-b-token", onclick: function () { insert(t[0]); } },
            [h("strong", { text: t[1] }), h("code", { text: t[0] }), live]));
        });
        if (!n) rows.appendChild(h("p", { text: "No token matches. Try a shorter word." }));
      }
      function drawChips() {
        chips.textContent = "";
        [["", "All"]].concat(tokens ? tokens.chips : []).forEach(function (c) {
          chips.appendChild(h("button", { type: "button", class: "be-g-sort", text: c[1], "aria-pressed": c[0] === chip ? "true" : "false",
            onclick: function () { chip = c[0]; drawChips(); fill(); } }));
        });
      }
      q.addEventListener("input", fill);
      dlg.textContent = "";
      dlg.appendChild(h("div", { class: "be-b-tokenhead" }, [h("h2", { text: "Add a token" }), button("Close", function () { dlg.close(); })]));
      dlg.appendChild(h("p", { class: "be-g-note", text: "A token is a word starting with % that Bookends replaces with something live. The right-hand column shows it with the sample book." }));
      dlg.appendChild(q); dlg.appendChild(chips); dlg.appendChild(rows);
      drawChips(); fill();
      dlg.showModal(); q.focus();
      if (!tokens) fetch(BASE + "assets/tokens.json").then(function (r) { return r.json(); }).then(function (d) { tokens = d; drawChips(); fill(); })
        .catch(function () { rows.textContent = "The token list could not be loaded. The full list is on the Tokens page."; });
    }
    // ---- icon picker: the plugin's Icons library, group for group. A search
    // looks through every icon, as it does there.
    var icons = null;
    function openIcons(input, ln) {
      tokenTarget = { input: input, ln: ln };
      var q = h("input", { type: "search", class: "be-g-search", placeholder: "Search: book, clock, arrow…", "aria-label": "Search icons" });
      var chips = h("div", { class: "be-g-sorts", role: "group", "aria-label": "Kind of icon" });
      var grid = h("div", { class: "be-b-tokenlist be-b-icons" });
      var chip = "reading", found = [], shown = 0;
      // A few hundred at a time: all of them at once is slow on a phone.
      function more() {
        found.slice(shown, shown + 240).forEach(function (it) {
          grid.appendChild(h("button", { type: "button", class: "be-b-icon", tabindex: grid.children.length ? -1 : 0, title: it[2] ? it[1] + ", " + it[2] : it[1], "aria-label": it[1], onclick: function () { insert(it[2] || it[0]); } },
            [h("span", { class: "be-b-glyph", "aria-hidden": "true", text: it[0] }), h("span", { class: "be-b-iconname", text: it[1] })]));
        });
        shown = Math.min(found.length, shown + 240);
      }
      function fill() {
        grid.textContent = ""; grid.scrollTop = 0; shown = 0;
        if (!icons) { grid.appendChild(h("p", { text: "Loading the icons…" })); return; }
        var words = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean), seen = {};
        if (words.length) {
          // hand-named ones (arrows, blocks) are only in their own groups
          found = [].concat.apply([], icons.groups.map(function (g) { return g.items; })).filter(function (it) {
            var name = it[1].toLowerCase(), key = it[2] || it[0];
            if (seen[key] || !words.every(function (w) { return name.indexOf(w) >= 0; })) return false;
            return (seen[key] = true);
          });
        } else found = icons.groups.filter(function (g) { return g.key === chip; })[0].items;
        if (!found.length) { grid.appendChild(h("p", { text: "No icon matches. Try a shorter word." })); return; }
        more();
      }
      function drawChips() {
        chips.textContent = "";
        (icons ? icons.groups : []).forEach(function (g) {
          chips.appendChild(h("button", { type: "button", class: "be-g-sort", text: g.label, "aria-pressed": g.key === chip && !q.value.trim() ? "true" : "false",
            onclick: function () { chip = g.key; q.value = ""; drawChips(); fill(); } }));
        });
      }
      q.addEventListener("input", function () { drawChips(); fill(); });
      grid.addEventListener("scroll", function () { if (shown < found.length && grid.scrollTop + grid.clientHeight > grid.scrollHeight - 400) more(); });
      // One stop for Tab, then the arrow keys.
      grid.addEventListener("keydown", function (e) {
        var all = grid.children, i = [].indexOf.call(all, document.activeElement);
        if (i < 0) return;
        var across = 1; while (across < all.length && all[across].offsetTop === all[0].offsetTop) across++;
        var step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: across, ArrowUp: -across }[e.key];
        if (!step) return;
        e.preventDefault();
        if (i + step >= all.length && shown < found.length) more();
        var to = all[i + step];
        if (to) { all[i].tabIndex = -1; to.tabIndex = 0; to.focus(); }
      });
      dlg.textContent = "";
      dlg.appendChild(h("div", { class: "be-b-tokenhead" }, [h("h2", { text: "Add an icon" }), button("Close", function () { dlg.close(); })]));
      dlg.appendChild(h("p", { class: "be-g-note", text: "Dynamic icons change with your e-reader, like the battery. For an SVG icon of your own, type [icon=name]." }));
      dlg.appendChild(q); dlg.appendChild(chips); dlg.appendChild(grid);
      drawChips(); fill();
      dlg.showModal(); if (!narrow.matches) q.focus();
      if (!icons) fetch(BASE + "assets/icons.json").then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (d) { icons = d; drawChips(); fill(); })
        .catch(function () { grid.textContent = "The icons could not be loaded."; });
    }
    function insert(text) {
      var i = tokenTarget.input, a = i.selectionStart == null ? i.value.length : i.selectionStart, b = i.selectionEnd == null ? a : i.selectionEnd;
      // %batt_icon put in front of "B" would be read as %batt_iconB
      if (/%\w+$/.test(text) && /^\w/.test(i.value.slice(b))) text += " ";
      i.value = i.value.slice(0, a) + text + i.value.slice(b);
      tokenTarget.ln.text = i.value;
      dlg.close(); i.focus(); i.setSelectionRange(a + text.length, a + text.length);
      i.dispatchEvent(new Event("input"));
    }

    // ---- the editor
    function group(title, note, kids) {
      var sec = h("section", { class: "be-b-sec" }, [h("h2", { text: title }), note ? h("p", { class: "be-g-note", text: note }) : null].concat(kids || []));
      right.appendChild(sec);
      return sec;
    }
    function build() {
      var keep = document.activeElement && right.contains(document.activeElement) ? document.activeElement.dataset.k : null;
      right.textContent = ""; places = null;
      markStops();
      ({ start: buildStart, lines: buildLines, bars: buildBars, page: buildPage, keep: buildKeep })[stop]();
      growAll();
      if (keep) { var again = right.querySelector('[data-k="' + keep + '"]'); if (again) again.focus(); }
      if (window.__beLayout) window.__beLayout();
    }

    function buildStart() {
      var file = h("input", { type: "file", accept: ".lua,text/plain", hidden: true });
      file.addEventListener("change", function () {
        var f = file.files[0]; if (!f) return;
        f.text().then(function (t) { load(B.parseLua(t), "Opened " + f.name + "."); }).catch(function () { say("That file could not be read as a Bookends preset."); });
        file.value = "";
      });
      function way(title, text, fn, href) {
        return h(href ? "a" : "button", { type: href ? null : "button", href: href, class: "be-b-way", onclick: fn }, [h("strong", { text: title }), h("span", { text: text })]);
      }
      group("Start from", "This replaces what is on the page now.", [h("div", { class: "be-b-ways" }, [
        way("The Bookends default", "A line in each of the six places, as a new install has.", function () { if (sure()) { m = starter(); done("Started from the Bookends default."); } }),
        way("A blank page", "Nothing on it yet.", function () { if (sure()) { m = blank(); done("Started from a blank page."); } }),
        way("A gallery preset", "Choose one another reader has shared, then open it in the builder.", null, BASE + "presets/gallery/"),
        way("A preset file…", "A .lua file from your device or this computer.", function () { file.click(); })
      ]), file]);
    }

    function buildLines() {
      var pos = m.pos[m.sel], label = named(POS, m.sel);
      var grid = h("div", { class: "be-b-grid", role: "group", "aria-label": "Place on the page" }), outs = {};
      POS.forEach(function (pp) {
        outs[pp[0]] = h("span", { class: "be-b-posout" });
        grid.appendChild(h("button", { type: "button", class: "be-b-posbtn", "aria-pressed": m.sel === pp[0] ? "true" : "false", "data-k": "pos-" + pp[0],
          onclick: function () { m.sel = pp[0]; build(); changed(); } }, [h("strong", { text: pp[1] }), outs[pp[0]]]));
      });
      // each place shows what it holds
      places = function () {
        POS.forEach(function (pp) {
          var out = outs[pp[0]], lines = m.pos[pp[0]].lines, first = null;
          out.textContent = "";
          lines.some(function (ln) { try { first = B.renderLine(ln.text, { sample: B.sample() }); } catch (e) {} return first; });
          out.classList.toggle("is-empty", !first);
          if (first) out.appendChild(first); else out.textContent = lines.length ? "Nothing to show" : "Empty";
          if (first && lines.length > 1) out.appendChild(h("small", { text: "+" + (lines.length - 1) }));
        });
      };
      right.appendChild(grid);
      var sec = group(label, pos.lines.length ? null : "Nothing here yet. Add a line, then type words and tokens in it.");
      pos.lines.forEach(function (ln, i) { sec.appendChild(lineRow(pos, ln, i, label)); });
      sec.appendChild(button("Add a line", function () {
        pos.lines.push({ text: "", f: {} }); build(); changed();
        var ins = right.querySelectorAll(".be-b-text"); if (ins.length) ins[ins.length - 1].focus();
      }, "be-b-add"));
      places();
    }

    function buildBars() {
      var on = m.bars.filter(function (b) { return b.enabled; }), off = m.bars.filter(function (b) { return !b.enabled; });
      var sec = group("Bars along an edge", "These run along an edge of the page, behind the text. For a bar inside a line, type %bar in the line.");
      on.forEach(function (b) { sec.appendChild(barRow(b, m.bars.indexOf(b))); });
      if (m.bars.length < MAX_BARS || off.length) sec.appendChild(button("Add a bar", function () {
        if (m.bars.length < MAX_BARS) m.bars.push({ enabled: true, type: "book", style: "solid", height: 10, v_anchor: "bottom", margin_v: 0, margin_left: 0, margin_right: 0, chapter_ticks: "off" });
        else off[0].enabled = true;
        build(); changed();
      }, "be-b-add"));
      if (off.length) sec.appendChild(h("details", { class: "be-b-more be-b-offs" }, [
        h("summary", {}, [h("span", { text: off.length === 1 ? "1 bar switched off" : off.length + " bars switched off" }), h("span", { class: "be-b-pm", "aria-hidden": "true" })]),
        h("div", {}, off.map(function (b) {
          return h("div", { class: "be-b-off" }, [
            h("span", { text: "Bar " + (m.bars.indexOf(b) + 1) + ": " + named(BAR_STYLES, b.style || "solid").toLowerCase() + ", " + (b.type === "chapter" ? "chapter" : "book") + ", " + named(ANCHORS, b.v_anchor || "bottom").toLowerCase() + " edge" }),
            button("Switch on", function () { b.enabled = true; build(); changed(); }),
            button("Remove", function () { m.bars.splice(m.bars.indexOf(b), 1); build(); changed(); })
          ]);
        }))
      ]));
    }

    function buildPage() {
      var d = m.defaults;
      function val(key, def, o) { return num(function () { return d[key]; }, function (v) { d[key] = v == null ? def : v; }, o); }
      // A preset made on a screen that isn't in the list, or with a DPI set, keeps its own.
      var made = { screen: m.screen, px_scale: m.px_scale, px_screen: m.px_screen }, sizes = SCREENS.map(function (s) { return [String(s[0]), s[1]]; });
      var listed = !m.px_scale && sizes.some(function (s) { return s[0] === String(m.screen); }), dpi = m.px_screen && +m.px_screen.dpi;
      if (!listed) sizes.unshift(["own", "As this preset was made: " + (m.px_screen ? "" : "about ") + m.screen + " px wide" + (dpi ? ", DPI set to " + dpi : "")]);
      group("Your screen", null, [
        field("Closest match", select(sizes, function () { return listed ? String(m.screen) : "own"; }, function (v) {
          if (v === "own") Object.assign(m, made); else { m.screen = +v || 1236; m.px_scale = null; m.px_screen = null; }
        })),
        h("p", { class: "be-g-note be-b-after", text: "Text grows with the screen, but margins, bar sizes and nudges are counted in its pixels. With the nearest screen chosen, the page here is spaced as your device will space it." })
      ]);
      group("Text", null, [h("div", { class: "be-b-even" }, [
        field("Size", val("font_size", 14, { min: 4, max: 60 })),
        field("Scale all text, %", val("font_scale", 100, { min: 25, max: 300, step: 5 })),
        field("Gap between places", val("overlap_gap", 50, { min: 0 })),
        field("If lines collide, keep", select([["center", "The centre"], ["sides", "The sides"]], function () { return d.truncation_priority || "center"; }, function (v) { d.truncation_priority = v; }))
      ])]);
      // margins, laid out as the page they belong to
      function edge(cls, label, key, def) { var f = field(label, val(key, def)); f.className += " be-b-m-" + cls; return f; }
      group("Margins", null, [h("div", { class: "be-b-margins" }, [
        edge("t", "Top", "margin_top", 10), edge("l", "Left", "margin_left", 18), h("span", { class: "be-b-m-page", "aria-hidden": "true" }), edge("r", "Right", "margin_right", 18), edge("b", "Bottom", "margin_bottom", 10)
      ])]);
      group("Colours", "On a black and white screen a colour shows as the nearest grey.", [h("div", { class: "be-b-shades" }, [
        shade("Text", m.extra, "text_color", "#000000", "The book's"),
        shade("Icons", m.extra, "symbol_color", "#000000", "Same as text"),
        shade("Behind the top row", m.extra, "background_color_top", "#dddddd", "None"),
        shade("Behind the bottom row", m.extra, "background_color_bottom", "#dddddd", "None")
      ])]);
      right.appendChild(bgBox);
      drawBackground();
    }

    function buildKeep() {
      function text(key, ph, max) {
        var i = h("input", { type: "text", value: m[key], placeholder: ph, maxLength: max, "data-k": "meta-" + key });
        i.addEventListener("input", function () { m[key] = i.value; changed(); });
        return i;
      }
      group("Name it", null, [
        h("div", { class: "be-b-even be-b-two" }, [field("Name", text("name", "My preset", 60)), field("Made by", text("author", "Your name", 40))]),
        field("Description", text("description", "One line about it", 140))
      ]);
      group("Send it to your e-reader", null, [devBox]);
      drawDevice();
      var how = h("p", { class: "be-g-note" }, ["Copy the file to your device's ", h("code", { text: "koreader/settings/bookends_presets" }), " folder, restart KOReader, and find it under ",
        h("strong", { text: "Bookends > Preset > Preset library…" }), ". Your work is also kept in this browser until you start again."]);
      group("Save it as a file", null, [h("div", { class: "be-b-actions" }, [
        button("Download the preset file", function () {
          var a = h("a", { href: URL.createObjectURL(new Blob([fileText(m)], { type: "text/plain" })), download: fileName(m) });
          document.body.appendChild(a); a.click(); a.remove(); count();
          say("Downloaded " + fileName(m) + ".");
        }, link.framed ? "" : "be-b-main"),
        button("Copy it as text", function () {
          (navigator.clipboard ? navigator.clipboard.writeText(fileText(m)) : Promise.reject()).then(function () { count(); say("Copied."); }, function () { say("Copying is not allowed here. Use the download instead."); });
        })
      ]), how]);
    }

    function tool(cls, glyph, label, off, fn) { return h("button", { type: "button", class: "be-b-btn be-b-sq" + cls, text: glyph, title: label, "aria-label": label, disabled: off, onclick: fn }); }

    function lineRow(pos, ln, i, label) {
      var f = ln.f, n = "line " + (i + 1);
      var input = h("textarea", { class: "be-b-text", rows: 1, value: ln.text, autocapitalize: "off", autocomplete: "off",
        placeholder: "Page %page_num", "aria-label": label + ", " + n, "data-k": "line-" + i });
      input.spellcheck = false;
      var barBox = h("div", { class: "be-b-barin" }, [
        h("p", { class: "be-b-sub", text: "The %bar in this line" }),
        styleTiles(LINE_BAR_STYLES, function () { return f.line_bar_style === "bordered" ? "" : f.line_bar_style; }, function (v) { f.line_bar_style = v; }, "Bar style"),
        h("div", { class: "be-b-even be-b-two" }, [
          field("Shows", select(LINE_BAR_TYPES, function () { return f.line_bar_type; }, function (v) { f.line_bar_type = v; })),
          field("Height in pixels", num(function () { return f.line_bar_height; }, function (v) { f.line_bar_height = v; }, { placeholder: "As the text", min: 1 }))
        ])
      ]);
      function hasBar() { return /%bar(?![a-z_])/.test(ln.text); }
      barBox.hidden = !hasBar();
      input.addEventListener("keydown", function (e) { if (e.key === "Enter") e.preventDefault(); });
      input.addEventListener("input", function () {
        if (/[\r\n]/.test(input.value)) input.value = input.value.replace(/\s*[\r\n]+\s*/g, " ");
        ln.text = input.value; barBox.hidden = !hasBar(); grow(input); changed();
      });
      function mv(d) { var j = i + d; if (j < 0 || j >= pos.lines.length) return; pos.lines.splice(j, 0, pos.lines.splice(i, 1)[0]); build(); changed(); }
      function face(word) {
        var b = h("button", { type: "button", class: "be-b-btn be-b-sq be-b-" + word, title: word === "bold" ? "Bold" : "Italic", "aria-label": (word === "bold" ? "Bold, " : "Italic, ") + n,
          onclick: function () {
            var st = f.line_style || "", bold = /bold/.test(st), it = /italic/.test(st);
            if (word === "bold") bold = !bold; else it = !it;
            f.line_style = (bold ? "bold" : "") + (it ? "italic" : "") || undefined;
            show(); changed();
          } });
        function show() { b.setAttribute("aria-pressed", new RegExp(word).test(f.line_style || "") ? "true" : "false"); }
        show(); return b;
      }
      var extras = ["line_h_nudge", "line_v_nudge", "line_page_filter", "line_uppercase"].filter(function (k) { return f[k] != null && f[k] !== "" && f[k] !== false; }).length;
      var more = h("details", { class: "be-b-more", open: extras > 0 }, [
        h("summary", {}, [
          h("span", { text: "Position and pages" }),
          extras ? h("span", { class: "be-b-count", text: extras + " set" }) : null,
          h("span", { class: "be-b-pm", "aria-hidden": "true" })
        ]),
        h("div", { class: "be-b-morein" }, [
          dpad(f, i),
          h("div", { class: "be-b-stack" }, [
            field("Show on", select(FILTERS, function () { return f.line_page_filter; }, function (v) { f.line_page_filter = v; })),
            check("In capitals", function () { return f.line_uppercase; }, function (v) { f.line_uppercase = v || undefined; })
          ])
        ])
      ]);
      return h("div", { class: "be-b-line" }, [
        h("div", { class: "be-b-linetop" }, [input, h("span", { class: "be-b-adds" }, [button("Token…", function () { openTokens(input, ln); }), button("Icon…", function () { openIcons(input, ln); })])]),
        h("div", { class: "be-b-bar1" }, [
          field("Size", num(function () { return f.line_font_size; }, function (v) { f.line_font_size = v; }, { placeholder: m.defaults.font_size, min: 4, max: 60 })),
          field("Font", select(FACES, function () { return f.line_font_face; }, function (v) { f.line_font_face = v; })),
          h("span", { class: "be-b-set" }, [face("bold"), face("italic")]),
          h("span", { class: "be-b-set be-b-tools" }, [
            tool(" be-b-chev be-b-chev-u", "", "Move " + n + " up", i === 0, function () { mv(-1); }),
            tool(" be-b-chev be-b-chev-d", "", "Move " + n + " down", i === pos.lines.length - 1, function () { mv(1); }),
            tool("", "×", "Remove " + n, false, function () { pos.lines.splice(i, 1); build(); changed(); })
          ])
        ]),
        barBox,
        more
      ]);
    }

    function barRow(b, i) {
      b.colors = b.colors && typeof b.colors === "object" && !Array.isArray(b.colors) ? b.colors : {};
      var side = b.v_anchor === "left" || b.v_anchor === "right", radial = /^radial/.test(b.style || "");
      var dirs = side ? [["", "Top to bottom"], ["btt", "Bottom to top"]] : [["", "Left to right"], ["rtl", "Right to left"]];
      return h("div", { class: "be-b-line" }, [
        h("div", { class: "be-b-linetop" }, [
          h("h3", { text: "Bar " + (i + 1) }),
          h("span", { class: "be-b-set2" }, [
            button("Switch off", function () { b.enabled = false; build(); changed(); }),
            button("Remove", function () { m.bars.splice(i, 1); build(); changed(); })
          ])
        ]),
        styleTiles(BAR_STYLES, function () { return b.style || "solid"; }, function (v) {
          var was = /^radial/.test(b.style || ""); b.style = v; if (was !== /^radial/.test(v)) build();
        }, "Style of bar " + (i + 1)),
        h("div", { class: "be-b-even" }, [
          field("Shows", select([["book", "The book"], ["chapter", "The chapter"]], function () { return b.type || "book"; }, function (v) { b.type = v; }, true)),
          field("Edge", select(ANCHORS, function () { return b.v_anchor || "bottom"; }, function (v) { b.v_anchor = v; delete b.direction; }, true)),
          field(radial ? "Size" : "Thickness", num(function () { return b.height; }, function (v) { b.height = v == null ? 20 : v; }, { min: 1, placeholder: radial ? 60 : 20 })),
          field("Fills", select(dirs, function () { var d = b.direction; return d === "ltr" || d === "ttb" ? "" : d; }, function (v) { if (v) b.direction = v; else delete b.direction; })),
          field("From the edge", num(function () { return b.margin_v; }, function (v) { b.margin_v = v || 0; })),
          field(side ? "Top inset" : "Left inset", num(function () { return b.margin_left; }, function (v) { b.margin_left = v || 0; })),
          field(side ? "Bottom inset" : "Right inset", num(function () { return b.margin_right; }, function (v) { b.margin_right = v || 0; })),
          (b.type || "book") === "book" ? field("Chapter ticks", select(TICKS, function () { return b.chapter_ticks || "off"; }, function (v) { b.chapter_ticks = v; })) : null
        ]),
        h("div", { class: "be-b-shades" }, [
          shade("Read part", b.colors, "fill", "#555555"),
          shade("Unread part", b.colors, "bg", "#aaaaaa")
        ])
      ]);
    }

    function sure() {
      var has = POS.some(function (pp) { return m.pos[pp[0]].lines.length; }) || m.bars.length;
      return !has || window.confirm("Replace what is on the page now?");
    }
    // A message over the foot of the screen. One that ends in an ellipsis is
    // still going on, so it stays until the next.
    var sayTimer = null;
    function say(t) {
      clearTimeout(sayTimer);
      status.textContent = t; status.classList.toggle("is-on", !!t);
      if (t && !/…$/.test(t)) sayTimer = setTimeout(function () { status.classList.remove("is-on"); }, Math.max(4000, t.length * 80));
    }
    function done(t) { if (stop === "start") stop = "lines"; build(); changed(); say(t); }
    // slug: the gallery preset this is, when it is one
    // of: the e-reader's own preset this is, which Send then updates
    function load(preset, t, slug, of) {
      m = fromPreset(preset);
      if (typeof of === "string" && of) m.of = of;
      if (typeof slug === "string" && /^[a-z0-9-]{1,64}$/.test(slug)) m.gallery = slug;
      done(t);
    }
    // A gallery preset that is kept (sent, downloaded or copied, changed or not)
    // adds one to its install count, as Install in the plugin's gallery does.
    // Once for each time it is opened; only its slug is sent. text/plain, so the
    // browser asks no permission first (the Worker's answer to that is an error).
    function count() {
      var was = m, slug = m.gallery;
      if (!slug) return;
      delete was.gallery; store();
      fetch(INSTALL, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ slug: slug }), keepalive: true, credentials: "omit" })
        .then(function (r) { if (!r.ok) throw new Error(r.status); })
        .catch(function () { was.gallery = slug; if (was === m) store(); });
    }

    // The e-reader. Bookends > Preset > Build on a phone or computer… serves a
    // small page that frames this one and passes presets between it and the
    // device. That page keeps the pairing code; nothing here reaches the device.
    // Opened on its own, this page can only hand its preset over by moving the
    // browser to the device's address.
    function ask(msg, ms) {
      return new Promise(function (res) {
        var id = ++link.n;
        link.waiting[id] = res;
        msg.id = id;
        window.parent.postMessage(msg, link.origin);
        setTimeout(function () { if (link.waiting[id]) { delete link.waiting[id]; res({ ok: false, error: "Your e-reader did not answer." }); } }, ms || 15000);
      });
    }
    // A new pairing starts from the preset the e-reader is showing. Once for
    // each pairing: a reload, a trip to the gallery or typing a new code keeps
    // what is being worked on here.
    function openCurrent() {
      if (link.opened) return;
      link.opened = link.opening = true;
      var was = JSON.stringify(m);
      ask({ bookends: "fetch" }).then(function (r) {
        link.opening = false;
        if (!r.ok || !r.preset || typeof r.preset !== "object") { link.opened = false; return; }
        opened(); link.shown = look(fromPreset(r.preset));   // on its page already
        if (was !== JSON.stringify(m)) { mirror(); return; }   // already being edited
        arrive(r.preset, "Opened “" + (r.preset.name || "the current preset") + "” from your e-reader.", null, r.preset.name);
        if (before && JSON.stringify(toPreset(before)) === JSON.stringify(toPreset(m))) { before = null; back.hidden = true; }
      });
    }
    // While connected, the e-reader's page follows this one. Nothing is saved
    // there until Send. One at a time, half a second after the last change: an
    // e-ink page takes a while to draw.
    function look(of) {
      var p = toPreset(of || m);
      delete p.name; delete p.author; delete p.description;
      return JSON.stringify(p);
    }
    function mirror() {
      if (!link.live || !link.connected || link.opening || link.drawing || link.sending) return;
      clearTimeout(link.timer);
      link.timer = setTimeout(function () {
        if (!link.connected || link.drawing || link.sending) return;
        var now = look();
        if (now === link.shown) return;
        link.drawing = true;
        ask({ bookends: "preview", preset: toPreset(m) }).then(function () {
          // One it would not take is not sent again until it changes.
          link.drawing = false;
          link.shown = link.connected ? now : null;
          if (look() !== link.shown) mirror();
        });
      }, 500);
    }
    function opened() {
      link.opened = true;
      try { sessionStorage.setItem(OPENED, link.session); } catch (e) {}
    }
    var MENU = "Bookends > Preset > Build on a phone or computer…";
    function steps(items) {
      return h("ol", { class: "be-b-steps" }, items.map(function (it) { return h("li", {}, Array.isArray(it) ? it : [it]); }));
    }
    // Nothing goes to the e-reader without a name: it would be one of many
    // "Phone preset"s there, and later in the gallery.
    function askName(then) {
      var name = h("input", { type: "text", placeholder: "Name", maxLength: 60, autocomplete: "off", "aria-label": "Name", enterKeyHint: "send" });
      var hint = h("p", { class: "be-g-note", text: "It is listed under this name on your e-reader, and in the gallery if you share it." });
      dlg.textContent = "";
      dlg.appendChild(h("form", { class: "be-b-naming" }, [
        h("div", { class: "be-b-tokenhead" }, [h("h2", { text: "Name your preset" }), button("Cancel", function () { dlg.close(); })]),
        hint,
        h("div", { class: "be-b-namerow" }, [name, h("button", { type: "submit", class: "be-b-btn be-b-main", text: "Send" })])
      ]));
      dlg.querySelector("form").addEventListener("submit", function (e) {
        e.preventDefault();
        if (!name.value.trim()) { name.focus(); return; }
        m.name = name.value.trim();
        dlg.close(); build(); changed(); then();
      });
      dlg.showModal(); name.focus();
    }
    function send() {
      if (!m.name.trim()) { askName(send); return; }
      say("Sending…");
      var sent = m, now = look(), name = m.name.trim();
      link.sending = true;
      ask({ bookends: "send", preset: Object.assign(toPreset(m), { replaces: m.of }) }, 75000).then(function (r) {
        link.sending = false;
        link.shown = r.ok ? now : null;
        mirror();
        if (r.ok && sent === m) {
          count();
          // From now on this is that preset, under the name it was given there.
          if (typeof r.name === "string" && r.name) {
            m.of = r.name;
            if (m.name.trim() === name && name !== r.name) { m.name = r.name; build(); draw(); }
            store();
          }
        }
        var failed = !link.connected ? "Not sent: your e-reader is not connected. How to connect again is under “Keep it”." : (r.error || "Your e-reader did not take it.");
        if (!r.ok) { say(failed); return; }
        var good = "Sent. “" + (r.name || "Your preset") + "” is now on your e-reader's page.";
        if (!bgUnsent()) { say(good); return; }
        link.sending = true;
        return bgPass("bg-send").then(function (b) {
          link.sending = false;
          if (b.ok) { bg.saved = bg.shown = b.look; bg.up = null; }
          say(b.ok ? "Sent. “" + (r.name || "Your preset") + "” and the page background are saved on your e-reader." : good + " The background was not saved: " + (b.error || "your e-reader did not answer") + ".");
          if (b.ok && bg.image && bg.picOf !== bg.image) { bg.picOf = bg.image; askPicture(); }
          mirror(); mirrorBg();
        });
      });
    }
    function drawDevice() {
      devBox.textContent = "";
      var on = link.on && link.connected;
      quick.hidden = !on;
      devBox.className = "be-b-dev" + (on ? " is-on" : "");
      if (link.origin) {
        devBox.appendChild(h("h3", { text: on ? "Your e-reader is connected" : link.reason === "code" ? "Your e-reader needs its code" : "Your e-reader has stopped listening" }));
        if (!on) {
          devBox.appendChild(h("p", { text: link.reason === "code"
            ? "Type the code shown on your e-reader in the bar at the top of this page."
            : "It stops after ten minutes without use, and when it sleeps. Your work here is kept. To connect again:" }));
          if (link.reason !== "code") devBox.appendChild(steps([
            ["On your e-reader, open ", h("strong", { text: MENU })],
            "Type the new code it shows in the bar at the top of this page, or scan its QR code again."
          ]));
        }
        devBox.appendChild(h("div", { class: "be-b-actions" }, [
          button(on ? "Send to your e-reader" : "Try sending again", send, "be-b-main"),
          on ? button("Open what is on your e-reader", function () {
            if (!sure()) return;
            say("Asking your e-reader…");
            ask({ bookends: "fetch" }).then(function (r) {
              if (r.ok && r.preset && typeof r.preset === "object") { link.shown = look(fromPreset(r.preset)); load(r.preset, "Opened “" + (r.preset.name || "the current preset") + "” from your e-reader.", null, r.preset.name); askBackground(); }
              else say(r.error || "Your e-reader did not answer.");
            });
          }) : null
        ]));
        if (on) devBox.appendChild(h("p", { class: "be-g-note", text: "Your changes show on your e-reader as you make them. " + "Send saves them: a preset opened from your e-reader is updated, and a new one goes in its library. To keep both, change the name first." + " If you stop without sending, the page goes back to how it was." }));
        return;
      }
      if (link.framed) { devBox.appendChild(h("p", { class: "be-g-note", text: "Looking for your e-reader…" })); return; }
      var addr = h("input", { type: "text", placeholder: "192.168.1.20:8775", inputMode: "decimal", autocomplete: "off", "aria-label": "The address shown on your e-reader" });
      var code = h("input", { type: "text", placeholder: "Code", inputMode: "numeric", maxLength: 8, autocomplete: "off", "aria-label": "The code shown on your e-reader", class: "be-b-code" });
      var form = h("form", { class: "be-b-connect" }, [addr, code, h("button", { type: "submit", class: "be-b-btn be-b-main", text: "Connect" })]);
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var a = addr.value.trim().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
        var c = code.value.replace(/\D/g, "");
        if (!/^\d{1,3}(\.\d{1,3}){3}(:\d{2,5})?$/.test(a)) { say("That address doesn't look right. It is four numbers with dots, like 192.168.1.20:8775."); addr.focus(); return; }
        if (!c) { say("Type the code shown on your e-reader too."); code.focus(); return; }
        if (a.indexOf(":") < 0) a += ":8775";
        var packed = btoa(unescape(encodeURIComponent(JSON.stringify(Object.assign(toPreset(m), { gallery: m.gallery }))))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
        location.href = "http://" + a + "/#" + c + "&p=" + packed;
      });
      devBox.appendChild(steps([
        ["On your e-reader, open ", h("strong", { text: MENU })],
        "Put this phone or computer on the same Wi-Fi as the e-reader.",
        ["Type the address and code it shows, and this preset goes with you:", form]
      ]));
      devBox.appendChild(h("p", { class: "be-g-note", text: "This page then opens from your e-reader, with buttons to send. Scanning its QR code works too, and starts from the preset your e-reader is using. Needs Bookends 6 or later." }));
    }
    // ---- the page background
    var BG_CHOICES = {
      page_bg_scaling: [["auto", "Automatic"], ["stretch", "Stretch"], ["fill", "Fill and crop"], ["tile", "Tile"]],
      page_bg_area: [["page", "Whole image"], ["text", "Behind the text"]],
      page_bg_edge: [["soft", "Soft"], ["hard", "Hard"]],
      page_bg_night: [["invert", "Invert"], ["keep", "Leave as it is"]]
    };
    // The background follows live as the preset does, and Send saves both. A
    // Bookends from before that (6.0.0) gets it on Send only.
    function bgLook() { return JSON.stringify([bg.s, bg.file ? "::new" : bg.image, !!bg.none]); }
    function bgUnsent() { return !!bg.available && bgLook() !== bg.saved; }
    // kind: "bg-try" draws it, "bg-send" saves it. The answer's look is what the
    // e-reader now has, whatever has been changed here since.
    function bgPass(kind) {
      var settings = Object.assign({}, bg.s), f = bg.file, none = !!bg.none;
      var was = bgLook();
      if (f) { /* the e-reader names it */ }
      else if (bg.image) settings.image = bg.image;
      else if (bg.none || !bg.elsewhere) settings.none = true;
      return (f ? f.arrayBuffer() : Promise.resolve(null)).then(function (bytes) {
        return ask({ bookends: kind, settings: settings, file: bytes ? { name: f.name, bytes: bytes } : null }, 75000);
      }).then(function (r) {
        r.look = JSON.stringify([JSON.parse(was)[0], f ? (r.ok && r.name) || "::new" : settings.image || "", none]);
        if (r.ok && f) {
          bg.up = { name: r.name, file: f };
          if (bg.file === f && r.name) {
            bg.image = r.name; bg.file = null; bg.elsewhere = null;
            if (bg.images.indexOf(r.name) < 0) { bg.images.push(r.name); bg.images.sort(); }
            drawBackground();
          }
        }
        return r;
      });
    }
    function askPicture() {
      if (link.bgLive) ask({ bookends: "bg-image" }, 75000).then(function (i) { if (i.ok && i.bytes) setPicture(new Blob([i.bytes], { type: i.type || "image/png" })); });
      else askBackground();
    }
    function mirrorBg() {
      if (!link.bgLive || !link.connected || !bg.available || bg.drawing || link.sending) return;
      clearTimeout(bg.timer);
      bg.timer = setTimeout(function () {
        if (!link.connected || bg.drawing || link.sending || bgLook() === bg.shown) return;
        var file = bg.file, want = bg.image;
        bg.drawing = true;
        if (file) say("Sending the image…");
        bgPass("bg-try").then(function (r) {
          bg.drawing = false;
          bg.shown = link.connected ? r.look : null;
          if (!r.ok && link.connected) say(r.error || "Your e-reader did not take that background.");
          else if (file) say("“" + file.name + "” is on the page. Send keeps it.");
          // One of the e-reader's own images: now that it is in use, show it here too.
          if (r.ok && want && !file && bg.picOf !== want) ask({ bookends: "bg-image" }, 75000).then(function (i) {
            if (i.ok && i.bytes && bg.image === want) { bg.picOf = want; setPicture(new Blob([i.bytes], { type: i.type || "image/png" })); }
          });
          if (bgLook() !== bg.shown) mirrorBg();
        });
      }, 500);
    }
    function setPicture(blob) {
      bg.pic = null; bg.key = "";
      if (!blob) { draw(); return; }
      var img = new Image();
      img.onload = function () { bg.pic = img; draw(); };
      img.onerror = function () { say("That image could not be shown here."); draw(); };
      img.src = URL.createObjectURL(blob);
    }
    // The image as the e-reader lays it under the page, in the screen's own
    // pixels and in greys: the same scaling rule, median-centred contrast and
    // text-area fade as the plugin's bookends_page_background.lua.
    function bgCanvas() {
      var img = bg.pic;
      if (!img || !img.naturalWidth) { bg.canvas = null; return null; }
      var W = m.screen, H = Math.round(W * 4 / 3), o = bg.s;
      var key = [img.src, W, o.page_bg_scaling, o.page_bg_brightness, o.page_bg_contrast, o.page_bg_area, o.page_bg_edge].join("|");
      if (bg.canvas && bg.key === key) return bg.canvas;
      var c = h("canvas", { class: "be-bgimg" });
      c.width = W; c.height = H;
      var x = c.getContext("2d", { willReadFrequently: true });
      x.fillStyle = "#fff"; x.fillRect(0, 0, W, H);
      var iw = img.naturalWidth, ih = img.naturalHeight, mode = o.page_bg_scaling;
      if (mode === "auto") mode = iw * 2 <= W && ih * 2 <= H ? "tile" : "stretch";
      if (mode === "stretch") x.drawImage(img, 0, 0, W, H);
      else if (mode === "fill") {
        var sc = Math.max(W / iw, H / ih), cw = Math.max(1, Math.min(iw, Math.round(W / sc))), ch = Math.max(1, Math.min(ih, Math.round(H / sc)));
        x.drawImage(img, Math.floor((iw - cw) / 2), Math.floor((ih - ch) / 2), cw, ch, 0, 0, W, H);
      } else for (var ty = 0; ty < H; ty += ih) for (var tx = 0; tx < W; tx += iw) x.drawImage(img, tx, ty);
      var data = x.getImageData(0, 0, W, H), p = data.data, n = W * H, i, v;
      var hist = new Uint32Array(256), grey = new Uint8Array(n);
      for (i = 0; i < n; i++) { v = (p[i * 4] * 77 + p[i * 4 + 1] * 150 + p[i * 4 + 2] * 29) >> 8; grey[i] = v; hist[v]++; }
      function at(share) { var acc = 0; for (var g = 0; g < 256; g++) { acc += hist[g]; if (acc >= n * share) return g; } return 255; }
      var b = (+o.page_bg_brightness || 0) / 100, con = +o.page_bg_contrast || 0;
      var lut = null;
      if (b || con) {
        var med = at(0.5), lo = at(0.1), hi = at(0.9), spread = at(0.995) - at(0.005), k = 1 + con / 100, centre = med;
        if (con > 0) {
          var full = spread > 0 ? 110 / spread : 2;
          k = 1 + con / 100 * (Math.max(2, Math.min(6, full)) - 1);
          var l2 = med + (lo - med) * k, h2 = med + (hi - med) * k;
          if (h2 > 255) centre -= Math.min(h2 - 255, Math.max(0, l2));
          else if (l2 < 0) centre += Math.min(-l2, 255 - h2);
        }
        lut = new Int16Array(256);
        for (i = 0; i < 256; i++) {
          v = Math.max(0, Math.min(255, centre + (i - med) * k));
          v = b > 0 ? v + (255 - v) * b : v * (1 + b);
          lut[i] = Math.round(v) - i;
        }
      }
      var colx = null, rowy = null;
      if (lut && o.page_bg_area === "text") {
        // the sample page's margins: 7% at the sides, 13% top and bottom
        var soft = o.page_bg_edge !== "hard";
        var ramp = function (q, a0, a1, fade) {
          if (q >= a0 && q < a1) return 256;
          if (!soft) return 0;
          var d = q < a0 ? a0 - q : q - a1 + 1;
          if (d > fade) return 0;
          var t = 1 - d / (fade + 1);
          return Math.round(256 * t * t * (3 - 2 * t));
        };
        var mx = Math.round(W * 0.07), my = Math.round(H * 0.13), rx = Math.floor(mx / 3), ry = Math.floor(my / 3);
        colx = new Uint16Array(W); rowy = new Uint16Array(H);
        for (i = 0; i < W; i++) colx[i] = ramp(i, mx - rx, W - mx + rx, mx - rx);
        for (i = 0; i < H; i++) rowy[i] = ramp(i, my - ry, H - my + ry, my - ry);
      }
      for (i = 0; i < n; i++) {
        v = grey[i];
        if (lut) {
          var cov = colx ? (colx[i % W] * rowy[(i / W) | 0]) >> 8 : 256;
          if (cov) v += (lut[v] * cov + 128) >> 8;
        }
        p[i * 4] = p[i * 4 + 1] = p[i * 4 + 2] = v; p[i * 4 + 3] = 255;
      }
      x.putImageData(data, 0, 0);
      bg.canvas = c; bg.key = key;
      return c;
    }
    function askBackground() {
      bg.asked = true;
      ask({ bookends: "bg-get" }, 75000).then(function (r) {
        if (!r.ok) { bg.asked = false; drawBackground(); return; }
        bg.available = !!r.available;
        bg.images = Array.isArray(r.images) ? r.images.filter(function (f) { return typeof f === "string"; }) : [];
        bg.max = +r.max || 8 * 1024 * 1024;
        if (r.settings && typeof r.settings === "object") Object.keys(bg.s).forEach(function (k) { if (r.settings[k] != null) bg.s[k] = r.settings[k]; });
        bg.image = typeof r.image === "string" && !r.elsewhere ? r.image : "";
        bg.elsewhere = r.elsewhere ? r.image : null;
        bg.file = null; bg.none = false; bg.picOf = bg.image;
        bg.saved = bg.shown = bgLook();
        drawBackground();
        setPicture(r.bytes ? new Blob([r.bytes], { type: r.type || "image/png" }) : null);
      });
    }
    function drawBackground() {
      bgBox.textContent = "";
      bgBox.appendChild(h("h2", { text: "Page background" }));
      var on = link.on && link.connected;
      if (!on || !bg.available) {
        bgBox.appendChild(h("p", { class: "be-g-note", text: on && bg.available === false
          ? "The Bookends on your e-reader has no page backgrounds. They need Bookends 6 or later."
          : on ? "Asking your e-reader…"
          : "A paper texture or a border behind the text of the page. It is a setting on your e-reader, not part of the preset, so it is chosen with the e-reader connected. How to connect is under “Keep it”." }));
        return;
      }
      function redo() { draw(); mirrorBg(); }
      function pick(key, label, hint, off) {
        var sel = h("select", { disabled: !!off });
        BG_CHOICES[key].forEach(function (o) { sel.appendChild(h("option", { value: o[0], text: o[1], selected: bg.s[key] === o[0] })); });
        sel.addEventListener("change", function () { bg.s[key] = sel.value; if (key === "page_bg_area") drawBackground(); redo(); });
        return field(label, sel, hint);
      }
      function level(key, label) {
        var i = h("input", { type: "number", min: -100, max: 100, step: 5, value: bg.s[key] || 0 });
        i.addEventListener("input", function () { var v = Math.max(-100, Math.min(100, Math.round(+i.value || 0))); bg.s[key] = v; redo(); });
        return field(label, i, "-100 to 100");
      }
      var which = h("select");
      var opts = [["", "None"]].concat(bg.images.map(function (f) { return [f, f.replace(/\.[^.]+$/, "")]; }));
      if (bg.elsewhere) opts.push(["::keep", bg.elsewhere + " (from another folder)"]);
      if (bg.file) opts.push(["::new", "New: " + bg.file.name]);
      var cur = bg.file ? "::new" : bg.elsewhere && !bg.image && !bg.none ? "::keep" : bg.image;
      opts.forEach(function (o) { which.appendChild(h("option", { value: o[0], text: o[1], selected: o[0] === cur })); });
      which.addEventListener("change", function () {
        var v = which.value;
        if (v === "::new") return;
        bg.file = null; bg.none = v === "";
        if (v === "::keep") { bg.image = ""; askBackground(); return; }
        bg.image = v;
        bg.picOf = "";
        setPicture(null);
        drawBackground();
        mirrorBg();
        if (v && !link.bgLive) say("“" + v.replace(/\.[^.]+$/, "") + "” is on your e-reader. It shows here once it is the one in use: press Send to see it on the page.");
      });
      var file = h("input", { type: "file", accept: "image/png,image/jpeg,image/webp,image/gif,image/bmp", hidden: true });
      file.addEventListener("change", function () {
        var f = file.files && file.files[0];
        if (!f) return;
        if (f.size > bg.max) { say("That image is too big: " + Math.round(f.size / 1048576) + " MB. Your e-reader takes up to " + Math.round(bg.max / 1048576) + " MB."); return; }
        bg.file = f; bg.none = false; bg.picOf = "";
        setPicture(f);
        drawBackground();
        mirrorBg();
        if (!link.bgLive) say("“" + f.name + "” is shown here. Send puts it on your e-reader.");
      });
      bgBox.appendChild(h("div", { class: "be-b-row be-b-imgrow" }, [field("Image", which), file, button("Upload an image…", function () { file.click(); })]));
      var has = !!(bg.file || bg.image || cur === "::keep");
      var off = has ? "" : " is-off";
      bgBox.appendChild(h("div", { class: "be-b-even be-b-two" + off }, [
        pick("page_bg_scaling", "Scaling", "Automatic tiles a small image and stretches a large one"),
        pick("page_bg_night", "At night", "For an image with no .dark version")
      ]));
      bgBox.appendChild(h("p", { class: "be-b-sub", text: "Brightness and contrast" }));
      bgBox.appendChild(h("div", { class: "be-b-even" + off }, [
        level("page_bg_brightness", "Brightness"),
        level("page_bg_contrast", "Contrast"),
        pick("page_bg_area", "Applied to"),
        pick("page_bg_edge", "Edge", null, bg.s.page_bg_area !== "text")
      ]));
      bgBox.appendChild(h("p", { class: "be-g-note", text: "A setting of your e-reader, not part of the preset. Send saves it as well. The preview is in greys, as an e-ink screen shows it, and by day. For reflowable books (EPUB and the like), not PDF or comics. An uploaded image is kept in your e-reader's backgrounds folder." }));
    }

    if (link.framed) {
      document.documentElement.classList.add("be-embedded");
      window.addEventListener("message", function (e) {
        if (e.source !== window.parent || !/^http:\/\/(localhost|\d{1,3}(\.\d{1,3}){3})(:\d+)?$/.test(e.origin)) return;
        var d = e.data;
        if (!d || typeof d !== "object") return;
        if (d.bookends === "hello") {
          link.on = true; link.origin = e.origin;
          link.session = String(d.session || "");
          link.live = !!d.live; link.bgLive = !!d.bgLive;
          try { link.opened = sessionStorage.getItem(OPENED) === link.session; } catch (e) {}
          if (d.preset && typeof d.preset === "object") { opened(); load(d.preset, "Your preset came with you.", d.preset.gallery); }
          else drawDevice();
        } else if (d.bookends === "state") {
          var was = link.connected;
          link.connected = !!d.connected; link.reason = d.reason || null;
          drawDevice();
          if (link.connected && !bg.asked) askBackground(); else drawBackground();
          if (!was && link.connected) {
            link.shown = null;
            // A fresh pairing shows what is saved, and no longer has an image that was not sent.
            if (bg.asked && bgUnsent()) {
              bg.shown = null;
              if (bg.up && bg.up.name === bg.image) { bg.file = bg.up.file; bg.image = ""; }
              mirrorBg();
            }
          }
          if (link.connected) { openCurrent(); mirror(); }
          if (was !== link.connected) say(link.connected ? "Connected to your e-reader." : "Your e-reader is not connected. How to connect again is under “Keep it”.");
        } else if (d.bookends === "reply" && link.waiting[d.id]) {
          var f = link.waiting[d.id];
          delete link.waiting[d.id];
          f(d.result && typeof d.result === "object" ? d.result : {});
        }
      });
      window.parent.postMessage({ bookends: "ready" }, "*");
    }

    build(); draw();
    if ("ResizeObserver" in window) new ResizeObserver(function () { changed(); }).observe(page);

    // Links into the builder: ?from=slug opens a gallery preset, ?preset= one
    // made on another page of this site, ?line= adds a line to what is here.
    // What was being worked on can be put back.
    function arrive(preset, t, slug, of) {
      if (saved) { before = clone(m); back.hidden = false; }
      load(preset, t, slug, of);
    }
    var asked = new URLSearchParams(location.search), from = asked.get("from"), given = asked.get("preset"), line = asked.get("line");
    if (from || given || line) try { history.replaceState(null, "", location.pathname); } catch (e) {}
    if (from && /^[\w-]+$/.test(from)) {
      fetch(RAW + "presets/" + from + ".lua").then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
        .then(function (t) { var p = B.parseLua(t); arrive(p, "Opened “" + (p.name || from) + "” from the gallery.", from); })
        .catch(function () { say("That gallery preset could not be opened."); });
    } else if (given) {
      try { var made = JSON.parse(given); if (!made || typeof made !== "object" || Array.isArray(made)) throw new Error("not a preset"); arrive(made, "Your layout came with you."); }
      catch (e) { say("That layout could not be opened."); }
    } else if (line) {
      if (!saved) m = blank();
      m.pos[m.sel].lines.push({ text: line, f: {} });
      go("lines"); changed(); say("Added to " + named(POS, m.sel).toLowerCase() + ".");
    }
  }

  window.BookendsBuilder = { fromPreset: fromPreset, toPreset: toPreset, toLua: toLua, fileText: fileText };
  if (window.document$ && window.document$.subscribe) window.document$.subscribe(builder);
  else if (document.readyState !== "loading") builder();
  else document.addEventListener("DOMContentLoaded", builder);
})();
