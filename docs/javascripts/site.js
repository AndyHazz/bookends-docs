/* Bookends docs: the home page's live page, the reading bar, the gallery. */
(function () {
  "use strict";
  var B = window.Bookends;
  var RAW = "https://raw.githubusercontent.com/AndyHazz/bookends-presets/main/";
  var COUNTS = "https://bookends-submit.andy-nmc.workers.dev/counts";
  var PULLS = "https://api.github.com/repos/AndyHazz/bookends-presets/pulls?state=open&per_page=30";
  var REFRESH_MS = 120000;
  var BASE = (function () {
    var src = (document.currentScript && document.currentScript.src) || "";
    return src.replace(/javascripts\/[^\/]*$/, "");
  })();
  function inBuilder(preset) { return BASE + "presets/builder/?preset=" + encodeURIComponent(JSON.stringify(preset)); }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  // ------------------------------------------------------------ home: live page
  // Each place in the frame shows a line and the format string that made it.
  // Choosing one puts its line in the box below.
  var PLACES = { tl: "top left", tc: "top centre", tr: "top right", bl: "bottom left", bc: "bottom centre", br: "bottom right" };
  function hero() {
    var page = document.querySelector("[data-be-hero]");
    if (!page || page.dataset.ready) return;
    page.dataset.ready = "1";
    var input = document.getElementById("be-try"), where = document.querySelector("[data-be-where]"), carry = document.querySelector("[data-be-carry]");
    var slots = [].slice.call(page.querySelectorAll("[data-be-line]")), at = "bc";
    function draw() {
      var positions = {};
      slots.forEach(function (slot) {
        var fmt = slot.dataset.beLine, pos = slot.dataset.bePos;
        if (fmt.trim()) positions[pos] = { lines: [fmt] };
        slot.textContent = "";
        slot.setAttribute("aria-pressed", pos === at ? "true" : "false");
        slot.title = "Change the " + PLACES[pos] + " line";
        var s = B.sample(); s.title = "Bookends"; s.author = "for KOReader";
        var node = B.renderLine(fmt, { sample: s });
        var out = el("span", "be-out");
        if (node) out.appendChild(node); else out.appendChild(el("span", "be-hidden-note", fmt.trim() ? "(hidden: nothing to show)" : "(empty)"));
        var code = el("code", "be-src", fmt);
        if (pos[0] === "b") { slot.appendChild(code); slot.appendChild(out); }
        else { slot.appendChild(out); slot.appendChild(code); }
      });
      carry.href = inBuilder({ name: "", positions: positions });
    }
    function choose(pos) { at = pos; where.textContent = PLACES[pos]; input.value = slots.filter(function (x) { return x.dataset.bePos === pos; })[0].dataset.beLine; draw(); }
    function write(v) { slots.forEach(function (x) { if (x.dataset.bePos === at) x.dataset.beLine = v; }); draw(); }
    slots.forEach(function (x) { x.addEventListener("click", function () { choose(x.dataset.bePos); }); });
    input.addEventListener("input", function () { write(input.value); });
    document.querySelectorAll("[data-be-example]").forEach(function (b) {
      b.addEventListener("click", function () { input.value = b.dataset.beExample; write(input.value); input.focus(); });
    });
    choose(at);
    if (window.__beClock) clearInterval(window.__beClock);
    window.__beClock = setInterval(function () { if (document.contains(page)) draw(); else clearInterval(window.__beClock); }, 30000);
  }

  // ------------------------------------------------------------ home: the gallery, in brief
  function strip() {
    var root = document.querySelector("[data-be-strip]");
    if (!root || root.dataset.ready) return;
    root.dataset.ready = "1";
    Promise.all([getJSON(RAW + "index.json"), getJSON(COUNTS).catch(function () { return {}; })]).then(function (r) {
      var all = r[0].presets || [], counts = r[1].counts || {};
      var count = document.querySelector("[data-be-count]");
      if (count) count.textContent = all.length + " so far. These are the most installed.";
      all.slice().sort(function (a, b) { return (counts[b.slug] || 0) - (counts[a.slug] || 0); }).slice(0, 4).forEach(function (p) {
        var a = el("a", "be-g-card"); a.href = BASE + "presets/gallery/?preset=" + encodeURIComponent(p.slug);
        var page = el("div", "be-page be-page--fold"); a.appendChild(page);
        var meta = el("div", "be-g-meta"), n = counts[p.slug];
        meta.appendChild(el("strong", null, p.name));
        meta.appendChild(el("span", null, "by " + (p.author || "unknown") + (n ? ", " + n + " installs" : "")));
        a.appendChild(meta); root.appendChild(a);
        Promise.all([getPreset(p), B.fontsReady()]).then(function (x) { B.renderPreset(page, x[0]); }).catch(function () { page.textContent = "Preview unavailable"; });
      });
    }).catch(function () { root.hidden = true; });
  }

  // ------------------------------------------------------------ home: a taste of the builder
  function demo() {
    var root = document.querySelector("[data-be-demo]");
    if (!root || root.dataset.ready) return;
    root.dataset.ready = "1";
    var pick = { style: "rounded", edge: "bottom", ticks: "level1", size: "16" };
    var page = el("div", "be-page be-page--fold"), side = el("div", "be-demo__side");
    function preset() {
      var low = pick.edge === "bottom", big = +pick.size;
      return {
        name: "", px_scale: 2.06,
        defaults: { font_size: big, margin_top: low ? 24 : 60, margin_bottom: low ? 60 : 24, margin_left: 40, margin_right: 40 },
        positions: { tl: { lines: ["%title"] }, tr: { lines: ["%time_24h"] }, bl: { lines: ["%chap_title"] }, br: { lines: ["%chap_time_left left"] } },
        progress_bars: [{ enabled: true, type: "book", style: pick.style, height: 24, v_anchor: pick.edge, margin_v: 22, margin_left: 40, margin_right: 40, chapter_ticks: pick.ticks }]
      };
    }
    function draw() {
      var p = preset();
      B.fontsReady().then(function () { B.renderPreset(page, p); });
      var open = document.querySelector("[data-be-demo-open]");
      if (open) { open.href = inBuilder(p); open.textContent = "Open this one in the builder"; }
    }
    [["style", "Progress bar", [["rounded", "Rounded"], ["solid", "Solid"], ["bordered", "Bordered"], ["metro", "Metro"], ["wavy", "Wave"], ["pacman", "Pacman"]]],
     ["edge", "Edge", [["top", "Top"], ["bottom", "Bottom"]]],
     ["ticks", "Chapter ticks", [["off", "Off"], ["level1", "Top level"], ["all", "All"]]],
     ["size", "Text size", [["13", "Small"], ["16", "Medium"], ["20", "Large"]]]].forEach(function (c) {
      var row = el("div", "be-demo__row"), set = el("div", "be-g-sorts"); set.setAttribute("role", "group"); set.setAttribute("aria-label", c[1]);
      row.appendChild(el("span", "be-demo__label", c[1]));
      c[2].forEach(function (o) {
        var b = el("button", "be-g-sort", o[1]); b.type = "button"; b.setAttribute("aria-pressed", pick[c[0]] === o[0] ? "true" : "false");
        b.addEventListener("click", function () {
          pick[c[0]] = o[0];
          [].forEach.call(set.children, function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
          draw();
        });
        set.appendChild(b);
      });
      row.appendChild(set); side.appendChild(row);
    });
    root.appendChild(page); root.appendChild(side); draw();
  }

  // ------------------------------------------------------------ reading bar
  // The site's own Bookends: where you are in this page, with a tick for
  // every section, as a book progress bar has for chapters.
  function readingBar() {
    var bar = document.querySelector(".be-status");
    var article = document.querySelector(".md-content__inner");
    if (!article) return;
    if (!bar) {
      bar = el("div", "be-status");
      bar.setAttribute("aria-hidden", "true");
      bar.appendChild(el("span", "be-status__l"));
      var track = el("span", "be-status__track"); track.appendChild(el("span", "be-status__fill"));
      bar.appendChild(track);
      bar.appendChild(el("span", "be-status__r"));
      document.body.appendChild(bar);
      window.addEventListener("scroll", function () { if (window.__beTick) window.__beTick(); }, { passive: true });
      window.addEventListener("resize", function () { if (window.__beLayout) window.__beLayout(); });
    }
    var left = bar.querySelector(".be-status__l"), right = bar.querySelector(".be-status__r");
    var track = bar.querySelector(".be-status__track"), fill = bar.querySelector(".be-status__fill");
    var heads = [], total = 1;
    function layout() {
      track.querySelectorAll("i").forEach(function (t) { t.remove(); });
      total = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      heads = Array.prototype.slice.call(article.querySelectorAll("h2:not([hidden])")).map(function (h) {
        return { top: h.getBoundingClientRect().top + window.scrollY, text: h.firstChild ? h.firstChild.textContent.trim() : "" };
      });
      heads.forEach(function (h) {
        var x = Math.min(1, Math.max(0, (h.top - 120) / total));
        var t = el("i"); t.style.left = (x * 100) + "%"; track.appendChild(t);
      });
      bar.classList.toggle("be-status--short", total < 200);
      tick();
    }
    function tick() {
      var y = window.scrollY, pct = Math.min(1, Math.max(0, y / total));
      fill.style.width = (pct * 100) + "%";
      var cur = "";
      heads.forEach(function (h) { if (h.top - 140 <= y) cur = h.text; });
      var h1 = article.querySelector("h1");
      left.textContent = cur || (h1 ? h1.firstChild.textContent.trim() : "");
      right.textContent = Math.round(pct * 100) + "%";
    }
    window.__beTick = tick; window.__beLayout = layout;
    layout();
    setTimeout(layout, 600); // after images and fonts settle
  }

  // ------------------------------------------------------------ every bar style, drawn
  function barStyles() {
    var root = document.querySelector("[data-be-bars]");
    if (!root || root.dataset.ready) return;
    root.dataset.ready = "1"; root.className = "be-barset"; root.textContent = "";
    [["bordered", "Bordered"], ["solid", "Solid"], ["rounded", "Rounded"], ["metro", "Metro"], ["wavy", "Wave"], ["radial", "Radial"], ["radial_hollow", "Radial hollow"], ["pacman", "Pacman"]].forEach(function (s) {
      var round = /^radial/.test(s[0]), cell = el("div");
      cell.appendChild(B.barSwatch(round ? 40 : 140, round ? 40 : s[0] === "pacman" ? 26 : 16, { style: s[0], fraction: 0.4, zoom: 1.5, ticks: [[0.18, 1, 1], [0.62, 1, 1], [0.85, 1, 1]] }));
      cell.appendChild(el("span", null, s[1]));
      root.appendChild(cell);
    });
  }

  // ------------------------------------------------------------ gallery
  var cache = { presets: {}, index: null, counts: {}, pulls: [], seen: null };
  function getJSON(url) {
    return fetch(url, { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }
  function getPreset(p) {
    if (!cache.presets[p.slug]) {
      cache.presets[p.slug] = fetch(RAW + p.preset_url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }).then(B.parseLua);
    }
    return cache.presets[p.slug];
  }
  function when(iso) {
    var d = new Date(iso); if (isNaN(d)) return "";
    var days = Math.floor((Date.now() - d) / 86400000);
    if (days < 1) return "today"; if (days < 2) return "yesterday";
    if (days < 30) return days + " days ago";
    return d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
  }

  function gallery() {
    var root = document.querySelector("[data-be-gallery]");
    if (!root || root.dataset.ready) return;
    root.dataset.ready = "1";
    root.textContent = "";
    var state = { sort: "latest", q: "", shown: 24 };

    var tools = el("div", "be-g-tools");
    var search = el("input", "be-g-search"); search.type = "search"; search.placeholder = "Search presets by name, author or description";
    search.setAttribute("aria-label", "Search presets");
    var sorts = el("div", "be-g-sorts"); sorts.setAttribute("role", "group"); sorts.setAttribute("aria-label", "Sort presets");
    [["latest", "Latest"], ["popular", "Popular"], ["name", "A to Z"]].forEach(function (s) {
      var b = el("button", "be-g-sort", s[1]); b.type = "button"; b.dataset.sort = s[0];
      b.setAttribute("aria-pressed", s[0] === state.sort ? "true" : "false");
      b.addEventListener("click", function () {
        state.sort = s[0]; state.shown = 24;
        sorts.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        draw();
      });
      sorts.appendChild(b);
    });
    tools.appendChild(search); tools.appendChild(sorts);
    var live = el("p", "be-g-live"); live.setAttribute("aria-live", "polite");
    var pending = el("section", "be-g-pending");
    var grid = el("div", "be-g-grid");
    var more = el("button", "md-button be-g-more", "Show more"); more.type = "button";
    more.addEventListener("click", function () { state.shown += 24; draw(); });
    root.appendChild(tools); root.appendChild(live); root.appendChild(pending); root.appendChild(grid); root.appendChild(more);
    search.addEventListener("input", function () { state.q = search.value.trim().toLowerCase(); state.shown = 24; draw(); });

    // the preset, once the fonts it is measured in are in
    function drawable(p) { return Promise.all([getPreset(p), B.fontsReady()]).then(function (r) { return r[0]; }); }
    var io = "IntersectionObserver" in window ? new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        var p = e.target.__preset;
        drawable(p).then(function (t) { B.renderPreset(e.target, t); e.target.classList.add("is-drawn"); })
          .catch(function () { e.target.classList.add("is-failed"); e.target.textContent = "Preview unavailable"; });
      });
    }, { rootMargin: "300px" }) : null;

    function card(p, isNew) {
      var c = el("button", "be-g-card"); c.type = "button";
      var page = el("div", "be-page be-page--fold"); page.__preset = p;
      c.appendChild(page);
      var meta = el("div", "be-g-meta");
      var name = el("strong", null, p.name); meta.appendChild(name);
      if (isNew) meta.appendChild(el("span", "be-g-new", "New"));
      meta.appendChild(el("span", "be-g-by", "by " + (p.author || "unknown")));
      if (p.description) meta.appendChild(el("span", "be-g-desc", p.description));
      var n = cache.counts[p.slug];
      meta.appendChild(el("span", "be-g-n", (n ? n + (n === 1 ? " install" : " installs") + ", " : "") + "added " + when(p.added)));
      c.appendChild(meta);
      c.addEventListener("click", function () { open(p); });
      if (io) io.observe(page); else drawable(p).then(function (t) { B.renderPreset(page, t); });
      return c;
    }
    // what the search and sort leave, in the order shown
    function matching() {
      var items = cache.index.filter(function (p) {
        if (!state.q) return true;
        return (p.name + " " + (p.author || "") + " " + (p.description || "")).toLowerCase().indexOf(state.q) >= 0;
      });
      if (state.sort === "latest") items.sort(function (a, b) { return a.added < b.added ? 1 : -1; });
      else if (state.sort === "popular") items.sort(function (a, b) { return (cache.counts[b.slug] || 0) - (cache.counts[a.slug] || 0); });
      else items.sort(function (a, b) { return a.name.localeCompare(b.name); });
      return items;
    }
    function draw() {
      if (!cache.index) return;
      var items = matching();
      grid.textContent = "";
      if (!items.length) grid.appendChild(el("p", "be-g-empty", "No preset matches “" + search.value + "”. Try a shorter word, or clear the search."));
      items.slice(0, state.shown).forEach(function (p) { grid.appendChild(card(p, cache.fresh && cache.fresh[p.slug])); });
      more.hidden = items.length <= state.shown;
      more.textContent = "Show more (" + Math.max(0, items.length - state.shown) + " left)";
    }
    function drawPending() {
      pending.textContent = "";
      var prs = cache.pulls.filter(function (pr) { return /preset/i.test(pr.title); });
      if (!prs.length) return;
      pending.appendChild(el("h2", null, "Waiting for review"));
      pending.appendChild(el("p", null, "Sent from a reader's device and not in the gallery yet. Each is checked before it goes in."));
      var ul = el("ul");
      prs.forEach(function (pr) {
        var li = el("li");
        var a = el("a", null, pr.title.replace(/^Add preset:\s*/i, "")); a.href = pr.html_url; a.rel = "noopener";
        li.appendChild(a);
        li.appendChild(document.createTextNode(", sent " + when(pr.created_at)));
        ul.appendChild(li);
      });
      pending.appendChild(ul);
    }
    function load(first) {
      var done = getJSON(RAW + "index.json").then(function (d) {
        var list = d.presets || [];
        var slugs = {}; list.forEach(function (p) { slugs[p.slug] = true; });
        if (cache.seen) {
          var fresh = list.filter(function (p) { return !cache.seen[p.slug]; });
          if (fresh.length) {
            cache.fresh = cache.fresh || {};
            fresh.forEach(function (p) { cache.fresh[p.slug] = true; });
            live.textContent = fresh.length === 1 ? "Just added: " + fresh[0].name + "." : fresh.length + " presets just added.";
          }
        }
        cache.seen = slugs; cache.index = list;
        if (first) live.textContent = list.length + " presets. This page checks for new ones every two minutes while it is open.";
      });
      var counts = getJSON(COUNTS).then(function (d) { cache.counts = d.counts || {}; }).catch(function () {});
      var pulls = getJSON(PULLS).then(function (d) { cache.pulls = Array.isArray(d) ? d : []; }).catch(function () {});
      return Promise.all([done, counts, pulls]).then(function () {
        draw(); drawPending();
        // ?preset=slug opens one, so a preset can be linked to
        var want = first && new URLSearchParams(location.search).get("preset");
        var hit = want && cache.index.filter(function (p) { return p.slug === want; })[0];
        if (hit) open(hit);
      }).catch(function () {
        if (first) { grid.textContent = ""; grid.appendChild(el("p", "be-g-empty", "The gallery list could not be loaded. Check your connection and reload the page, or browse the presets on GitHub.")); }
      });
    }
    grid.appendChild(el("p", "be-g-empty", "Loading the gallery…"));
    load(true);
    if (window.__beGalleryTimer) clearInterval(window.__beGalleryTimer);
    window.__beGalleryTimer = setInterval(function () {
      if (!document.querySelector("[data-be-gallery]")) { clearInterval(window.__beGalleryTimer); return; }
      if (!document.hidden) load(false);
    }, REFRESH_MS);

    // one preset, larger
    var dlg = el("dialog", "be-g-dialog");
    root.appendChild(dlg);
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    function address(slug) {
      var u = new URL(location.href); if (slug) u.searchParams.set("preset", slug); else u.searchParams.delete("preset");
      try { history.replaceState(history.state, "", u); } catch (e) {}
    }
    dlg.addEventListener("close", function () { address(null); });
    var step = null;
    dlg.addEventListener("keydown", function (e) {
      if (step && (e.key === "ArrowLeft" || e.key === "ArrowRight")) { e.preventDefault(); step(e.key === "ArrowRight" ? 1 : -1); }
    });
    function open(p) {
      address(p.slug);
      var items = matching(), i = items.map(function (x) { return x.slug; }).indexOf(p.slug);
      step = function (d, key) { var to = i < 0 ? null : items[i + d]; if (!to) return; open(to); if (key) { var b = dlg.querySelector('[data-step="' + d + '"]'); if (b && !b.disabled) b.focus(); } };
      function turn(d, label) {
        var b = el("button", "be-b-btn", label); b.type = "button"; b.dataset.step = d;
        b.disabled = i < 0 || !items[i + d];
        b.addEventListener("click", function () { step(d, true); });
        return b;
      }
      dlg.textContent = "";
      var close = el("button", "be-b-btn", "Close"); close.type = "button";
      close.addEventListener("click", function () { dlg.close(); });
      var page = el("div", "be-page be-page--large");
      var side = el("div", "be-g-detail");
      side.appendChild(el("h2", null, p.name));
      side.appendChild(el("p", "be-g-by", "by " + (p.author || "unknown") + ", added " + when(p.added)));
      if (p.description) side.appendChild(el("p", null, p.description));
      var n = cache.counts[p.slug];
      if (n) side.appendChild(el("p", "be-g-n", n + (n === 1 ? " install" : " installs")));
      var edit = el("a", "md-button md-button--primary", "Open it in the builder");
      edit.href = BASE + "presets/builder/?from=" + encodeURIComponent(p.slug);
      side.appendChild(el("p")).appendChild(edit);
      side.appendChild(el("h3", null, "Get it on your device"));
      var how = el("p"); how.appendChild(document.createTextNode("Open a book, then go to "));
      how.appendChild(el("strong", null, "Bookends > Preset > Preset library… > Gallery"));
      how.appendChild(document.createTextNode(" and search for this name. Tap it to try it on your own book, then "));
      how.appendChild(el("strong", null, "Install")); how.appendChild(document.createTextNode("."));
      side.appendChild(how);
      var src = el("a", null, "See the preset file on GitHub"); src.rel = "noopener";
      src.href = "https://github.com/AndyHazz/bookends-presets/blob/main/" + p.preset_url;
      side.appendChild(el("p")).appendChild(src);
      side.appendChild(el("p", "be-g-note", "The picture is drawn by this page with a sample book. Fonts, icons and some bar styles differ on a real device."));
      var turns = el("div", "be-g-turns"); turns.appendChild(turn(-1, "Previous")); turns.appendChild(turn(1, "Next")); turns.appendChild(close);
      dlg.appendChild(turns); dlg.appendChild(page); dlg.appendChild(side);
      if (!dlg.open) dlg.showModal();
      dlg.scrollTop = 0;
      drawable(p).then(function (t) { B.renderPreset(page, t); }).catch(function () { page.textContent = "Preview unavailable"; });
    }
  }

  function start() { hero(); strip(); demo(); barStyles(); readingBar(); gallery(); }
  if (window.document$ && window.document$.subscribe) window.document$.subscribe(start);
  else if (document.readyState !== "loading") start();
  else document.addEventListener("DOMContentLoaded", start);
})();
