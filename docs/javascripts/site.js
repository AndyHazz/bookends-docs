/* Bookends docs: the home page's live page, the reading bar, the gallery. */
(function () {
  "use strict";
  var B = window.Bookends;
  var RAW = "https://raw.githubusercontent.com/AndyHazz/bookends-presets/main/";
  var COUNTS = "https://bookends-submit.andy-nmc.workers.dev/counts";
  var PULLS = "https://api.github.com/repos/AndyHazz/bookends-presets/pulls?state=open&per_page=30";
  var REFRESH_MS = 120000;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  // ------------------------------------------------------------ home: live page
  // Each corner of the frame shows a line and the format string that made it.
  function hero() {
    var page = document.querySelector("[data-be-hero]");
    if (!page || page.dataset.ready) return;
    page.dataset.ready = "1";
    var input = document.getElementById("be-try");
    function draw() {
      page.querySelectorAll("[data-be-line]").forEach(function (slot) {
        var fmt = slot.dataset.beLine;
        if (slot.dataset.beFrom === "try" && input) fmt = input.value;
        slot.textContent = "";
        var s = B.sample(); s.title = "Bookends"; s.author = "for KOReader";
        var node = B.renderLine(fmt, { sample: s });
        var out = el("div", "be-out");
        if (node) out.appendChild(node); else out.appendChild(el("span", "be-hidden-note", "(hidden: nothing to show)"));
        var code = el("code", "be-src", fmt);
        if (slot.dataset.bePos && slot.dataset.bePos[0] === "b") { slot.appendChild(code); slot.appendChild(out); }
        else { slot.appendChild(out); slot.appendChild(code); }
      });
    }
    draw();
    if (input) input.addEventListener("input", draw);
    document.querySelectorAll("[data-be-example]").forEach(function (b) {
      b.addEventListener("click", function () { input.value = b.dataset.beExample; draw(); input.focus(); });
    });
    if (!window.__beClock) window.__beClock = setInterval(function () {
      var p = document.querySelector("[data-be-hero]");
      if (p) { p.dataset.ready = ""; hero(); }
    }, 30000);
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
      heads = Array.prototype.slice.call(article.querySelectorAll("h2")).map(function (h) {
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
      var page = el("div", "be-page"); page.__preset = p;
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
    function draw() {
      if (!cache.index) return;
      var items = cache.index.filter(function (p) {
        if (!state.q) return true;
        return (p.name + " " + (p.author || "") + " " + (p.description || "")).toLowerCase().indexOf(state.q) >= 0;
      });
      if (state.sort === "latest") items.sort(function (a, b) { return a.added < b.added ? 1 : -1; });
      else if (state.sort === "popular") items.sort(function (a, b) { return (cache.counts[b.slug] || 0) - (cache.counts[a.slug] || 0); });
      else items.sort(function (a, b) { return a.name.localeCompare(b.name); });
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
      return Promise.all([done, counts, pulls]).then(function () { draw(); drawPending(); }).catch(function () {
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
    function open(p) {
      dlg.textContent = "";
      var close = el("button", "be-g-close", "Close"); close.type = "button";
      close.addEventListener("click", function () { dlg.close(); });
      var page = el("div", "be-page be-page--large");
      var side = el("div", "be-g-detail");
      side.appendChild(el("h2", null, p.name));
      side.appendChild(el("p", "be-g-by", "by " + (p.author || "unknown") + ", added " + when(p.added)));
      if (p.description) side.appendChild(el("p", null, p.description));
      var n = cache.counts[p.slug];
      if (n) side.appendChild(el("p", "be-g-n", n + (n === 1 ? " install" : " installs")));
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
      dlg.appendChild(close); dlg.appendChild(page); dlg.appendChild(side);
      dlg.showModal();
      drawable(p).then(function (t) { B.renderPreset(page, t); }).catch(function () { page.textContent = "Preview unavailable"; });
    }
  }

  function start() { hero(); readingBar(); gallery(); }
  if (window.document$ && window.document$.subscribe) window.document$.subscribe(start);
  else if (document.readyState !== "loading") start();
  else document.addEventListener("DOMContentLoaded", start);
})();
