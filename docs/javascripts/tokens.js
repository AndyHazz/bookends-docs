/* Bookends docs: finding tokens. The reference page's tables get a search box
   and tokens you can tap to make up a line; the home page gets a short search
   of the same list. Without JavaScript the tables stand on their own. */
(function () {
  "use strict";
  var B = window.Bookends;
  var BASE = (function () {
    var src = (document.currentScript && document.currentScript.src) || "";
    return src.replace(/javascripts\/[^\/]*$/, "");
  })();
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function words(q) { return q.trim().toLowerCase().split(/\s+/).filter(Boolean); }
  function has(text, needles) { text = text.toLowerCase(); return needles.every(function (w) { return text.indexOf(w) >= 0; }); }
  function idOf(token) { var m = /^%([a-z0-9_]+)/.exec(token); return m ? "t-" + m[1] : null; }
  function live(token) {
    var node = null;
    try { node = B.renderLine(token, { sample: B.sample() }); } catch (e) {}
    return node;
  }

  // ------------------------------------------------------------ home: a short search
  var START = ["%chap_title", "%book_pct", "%chap_time_left", "%session_time", "%streak", "%batt"];
  var list = null;
  function finder() {
    var root = document.querySelector("[data-be-finder]");
    if (!root || root.dataset.ready) return;
    root.dataset.ready = "1";
    var q = el("input", "be-g-search be-f-search"); q.type = "search";
    q.placeholder = "Search: chapter, battery, time left…"; q.setAttribute("aria-label", "Search tokens");
    var rows = el("div", "be-f-rows"), note = el("p", "be-g-live"); note.setAttribute("role", "status");
    root.appendChild(q); root.appendChild(rows); root.appendChild(note);
    function fill() {
      if (!list) return;
      var w = words(q.value);
      var found = w.length ? list.filter(function (t) { return has(t[0] + " " + t[1], w); })
        : START.map(function (s) { return list.filter(function (t) { return t[0] === s; })[0]; }).filter(Boolean);
      rows.textContent = "";
      found.slice(0, 6).forEach(function (t) {
        var a = el("a", "be-f-row"); a.href = BASE + "reference/tokens/#" + idOf(t[0]);
        a.appendChild(el("code", null, t[0]));
        a.appendChild(el("span", "be-f-desc", t[1]));
        var out = el("span", "be-f-live"), node = live(t[0]);
        if (node) out.appendChild(node); else out.textContent = "Hidden now";
        a.appendChild(out); rows.appendChild(a);
      });
      note.textContent = !w.length ? "" : !found.length ? "No token matches. Try a shorter word." : found.length > 6 ? "6 of " + found.length + " matches." : found.length + (found.length === 1 ? " match." : " matches.");
    }
    q.addEventListener("input", fill);
    if (list) return fill();
    fetch(BASE + "assets/tokens.json").then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (d) {
      list = d.tokens.filter(function (t) { return t[2] !== "ifelse" && t[2] !== "templates" && idOf(t[0]); });
      return B.fontsReady();
    }).then(fill).catch(function () { note.textContent = "The token list could not be loaded."; });
  }

  // ------------------------------------------------------------ the reference page
  function reference() {
    var root = document.querySelector("[data-be-tokens]");
    if (!root || root.dataset.ready) return;
    root.dataset.ready = "1";
    var article = document.querySelector(".md-content__inner");
    var bar = el("div", "be-t-bar");
    var q = el("input", "be-g-search"); q.type = "search"; q.placeholder = "Search: chapter, battery, time left…"; q.setAttribute("aria-label", "Search tokens");
    var note = el("p", "be-g-live"); note.setAttribute("role", "status");
    var hint = "Choose a token to put it in a line and see what it shows.";
    note.textContent = hint;
    bar.appendChild(q); root.appendChild(bar); root.appendChild(note);

    // Each h2 and what follows it, down to the next
    var sections = [], cur = null;
    [].forEach.call(article.children, function (n) {
      if (n.tagName === "H2") { cur = { head: n, parts: [], rows: [] }; sections.push(cur); return; }
      if (!cur || n.tagName === "FOOTER" || n.tagName === "HR") return;
      cur.parts.push(n);
      var table = n.tagName === "TABLE" ? n : n.querySelector && n.querySelector("table");
      if (!table) return;
      table.dataset.beTokens = "table";
      [].forEach.call(table.tBodies[0].rows, function (r) { cur.rows.push(r); });
      n.__table = true;
    });
    sections.forEach(function (s) {
      s.rows.forEach(function (r) {
        [].forEach.call(r.cells[0].querySelectorAll("code"), function (c) {
          var token = c.textContent, id = idOf(token);
          if (id && !r.id) r.id = id;
          var b = el("button", "be-t-token"); b.type = "button"; b.title = "Put " + token + " in a line";
          c.parentNode.replaceChild(b, c); b.appendChild(c);
          b.addEventListener("click", function () { add(token); });
        });
      });
    });

    function filter() {
      var w = words(q.value), n = 0;
      article.classList.toggle("is-searching", w.length > 0);
      sections.forEach(function (s) {
        var any = false;
        s.rows.forEach(function (r) { var ok = !w.length || has(r.textContent, w); r.hidden = !ok; if (ok) { any = true; n++; } });
        s.parts.forEach(function (p) {
          if (p.__table) p.hidden = !s.rows.some(function (r) { return !r.hidden && p.contains(r); });
          // a note under a table stays when it is about what was searched for
          else { var on = !w.length || has(p.textContent, w); p.hidden = !on; if (on && w.length) any = true; }
        });
        s.head.hidden = !any;
      });
      note.textContent = !w.length ? hint : n ? n + (n === 1 ? " token matches." : " tokens match.") : "No token matches. Try a shorter word.";
      if (window.__beLayout) window.__beLayout();
    }
    q.addEventListener("input", filter);

    // the line being made, at the foot of the screen
    var tray = el("div", "be-t-tray"); tray.hidden = true; tray.setAttribute("role", "region"); tray.setAttribute("aria-label", "Your line");
    var out = el("div", "be-t-out"); out.setAttribute("role", "status");
    var line = el("input", "be-t-line"); line.type = "text"; line.spellcheck = false; line.autocomplete = "off"; line.setAttribute("autocapitalize", "off"); line.setAttribute("aria-label", "Your line");
    var copy = el("button", "be-b-btn", "Copy"); copy.type = "button";
    var go = el("a", "be-b-btn be-b-main", "Add to the builder");
    var clear = el("button", "be-b-btn", "Clear"); clear.type = "button";
    var acts = el("div", "be-t-acts"); acts.appendChild(copy); acts.appendChild(go); acts.appendChild(clear);
    tray.appendChild(out); tray.appendChild(line); tray.appendChild(acts); root.appendChild(tray);
    function show() {
      out.textContent = "";
      var node = live(line.value);
      if (node) out.appendChild(node); else out.appendChild(el("span", "be-hidden-note", line.value ? "Hidden: nothing to show" : "Your line shows here"));
      go.href = BASE + "presets/builder/?line=" + encodeURIComponent(line.value);
      copy.textContent = "Copy";
    }
    function add(token) {
      var v = line.value, a = tray.hidden || line.selectionStart == null ? v.length : line.selectionStart, b = tray.hidden || line.selectionEnd == null ? v.length : line.selectionEnd;
      var gap = a > 0 && !/\s$/.test(v.slice(0, a)) ? " " : "";
      line.value = v.slice(0, a) + gap + token + v.slice(b);
      tray.hidden = false; document.body.classList.add("has-be-tray");
      a += gap.length + token.length; line.setSelectionRange(a, a);
      show();
    }
    line.addEventListener("input", show);
    copy.addEventListener("click", function () {
      function ok() { copy.textContent = "Copied"; }
      function select() { line.focus(); line.select(); }
      if (navigator.clipboard) navigator.clipboard.writeText(line.value).then(ok, select); else { select(); try { if (document.execCommand("copy")) ok(); } catch (e) {} }
    });
    clear.addEventListener("click", function () { line.value = ""; tray.hidden = true; document.body.classList.remove("has-be-tray"); q.focus({ preventScroll: true }); });

    // the rows get their names here, so a link to one is followed here too
    var to = /^#t-/.test(location.hash) && document.getElementById(location.hash.slice(1));
    if (to) { to.classList.add("is-target"); requestAnimationFrame(function () { to.scrollIntoView({ block: "center" }); }); }
  }

  function start() { document.body.classList.remove("has-be-tray"); finder(); reference(); }
  if (window.document$ && window.document$.subscribe) window.document$.subscribe(start);
  else if (document.readyState !== "loading") start();
  else document.addEventListener("DOMContentLoaded", start);
})();
