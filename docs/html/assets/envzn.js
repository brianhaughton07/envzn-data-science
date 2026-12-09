/* envzn.js: the site's one script (W14, W15, W24). SOURCE, hand-written: the site build copies it to
   docs/site/assets/ and inlines it into the offline bundle. No library.
   Every page reads and works without it. It adds the theme choice, the phone menu, the
   collapsible contents panel, the heading search, tabs, copy buttons and the tour. Anything that only
   makes sense with the script (a tab strip, a copy button) is either created here or shipped
   hidden and revealed here, so a reader without it never meets a control that does nothing. The per-page heading index is the
   global INDEX, written inline by the page before this script loads. */
(function () {
  var root = document.documentElement;
  var KEY = "envzn-theme";

  /* theme: System (no attribute), Light or Dark, remembered per browser when storage allows */
  function setTheme(t) {
    if (t === "system") root.removeAttribute("data-theme"); else root.setAttribute("data-theme", t);
    document.querySelectorAll(".seg button[data-t]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-t") === t));
    });
    try { localStorage.setItem(KEY, t); } catch (e) {}
  }
  var saved = "system";
  try { saved = localStorage.getItem(KEY) || "system"; } catch (e) {}
  if (["system", "light", "dark"].indexOf(saved) < 0) saved = "system";
  document.querySelectorAll(".seg button[data-t]").forEach(function (b) {
    b.addEventListener("click", function () { setTheme(b.getAttribute("data-t")); });
  });
  setTheme(saved);

  /* phone menu: the button just before the site nav opens and closes it */
  document.querySelectorAll("[data-menu]").forEach(function (b) {
    var nav = b.nextElementSibling;
    if (!nav) return;
    b.addEventListener("click", function () {
      var on = nav.classList.toggle("open");
      b.setAttribute("aria-expanded", on ? "true" : "false");
    });
  });

  /* contents panel on narrow screens */
  var side = document.getElementById("side"), st = document.getElementById("sideToggle");
  if (side && st) {
    var tog = function () {
      var on = side.classList.toggle("show");
      st.setAttribute("aria-expanded", on ? "true" : "false");
    };
    st.addEventListener("click", tog);
    st.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tog(); }
    });
  }

  /* heading search over INDEX: [[heading text, href], ...]. The text is already HTML (tags
     stripped, entities kept) because the build reads it from the rendered page, so it is
     inserted as is; escaping it again would show "&amp;". */
  var q = document.getElementById("q"), hits = document.getElementById("hits"),
      list = document.getElementById("navlinks");
  if (q && hits && typeof INDEX !== "undefined") {
    q.addEventListener("input", function () {
      var t = q.value.trim().toLowerCase();
      if (!t) { hits.innerHTML = ""; if (list) list.hidden = false; return; }
      if (list) list.hidden = true;
      var out = [];
      for (var i = 0; i < INDEX.length && out.length < 40; i++) {
        if (INDEX[i][0].toLowerCase().indexOf(t) >= 0) {
          out.push('<li><a href="' + INDEX[i][1] + '">' + INDEX[i][0] + "</a></li>");
        }
      }
      hits.innerHTML = out.join("") || '<li class="none">No heading matches.</li>';
    });
  }

  /* tabs: a [data-tabs] box holds a [role=tablist] of [data-tab] buttons and [data-panel] panels.
     The markup ships every panel visible and the tab strip hidden, so without this script the
     reader sees all the panels one after another. Arrow keys, Home and End move between tabs. */
  document.querySelectorAll("[data-tabs]").forEach(function (box) {
    var list = box.querySelector("[role=tablist]");
    var btns = Array.prototype.slice.call(box.querySelectorAll("[data-tab]"));
    var panels = box.querySelectorAll("[data-panel]");
    if (!list || !btns.length) return;
    function show(b, focus) {
      btns.forEach(function (x) {
        var on = x === b;
        x.setAttribute("aria-selected", on ? "true" : "false");
        x.tabIndex = on ? 0 : -1;
      });
      panels.forEach(function (p) { p.hidden = p.getAttribute("data-panel") !== b.getAttribute("data-tab"); });
      if (focus) b.focus();
    }
    btns.forEach(function (b, i) {
      b.addEventListener("click", function () { show(b, false); });
      b.addEventListener("keydown", function (e) {
        var j = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1
              : e.key === "Home" ? 0 : e.key === "End" ? btns.length - 1 : null;
        if (j === null) return;
        e.preventDefault();
        show(btns[(j + btns.length) % btns.length], true);
      });
    });
    list.hidden = false;
    var first = btns.filter(function (b) { return b.getAttribute("aria-selected") === "true"; })[0] || btns[0];
    show(first, false);
  });

  /* copy buttons. Two kinds: an authored <button data-copy="id"> copies that element's text (the
     homepage's command boxes); and every code block in a document gets one added here. The
     clipboard can refuse (an older browser, an embedded view), so the fallback selects the text
     for the reader to copy by hand, and the button says which happened. */
  function selectText(node) {
    try {
      var r = document.createRange(); r.selectNodeContents(node);
      var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
    } catch (e) {}
  }
  function wireCopy(b, node) {
    b.addEventListener("click", function () {
      var txt = node.textContent;
      function done(msg) { b.textContent = msg; setTimeout(function () { b.textContent = "Copy"; }, 1600); }
      function fallback() { selectText(node); done("Selected"); }
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(function () { done("Copied"); }, fallback);
        } else fallback();
      } catch (e) { fallback(); }
    });
  }
  document.querySelectorAll("[data-copy]").forEach(function (b) {
    var node = document.getElementById(b.getAttribute("data-copy"));
    if (node) { b.hidden = false; wireCopy(b, node); }
  });
  // A signature row on a class page (.m) is a line to read, not a block to paste: no button.
  document.querySelectorAll(".doc pre:not(.m pre)").forEach(function (pre) {
    var wrap = document.createElement("div");
    wrap.className = "codewrap";
    pre.parentNode.insertBefore(wrap, pre);
    wrap.appendChild(pre);
    var b = document.createElement("button");
    b.type = "button"; b.className = "copy"; b.textContent = "Copy";
    b.setAttribute("aria-label", "Copy this code");
    wrap.appendChild(b);
    wireCopy(b, pre.querySelector("code") || pre);
  });

  /* the 2-minute tour (W24): a modal dialog over the homepage. Its slides are in the HTML,
     rendered at build time; this shows one at a time. Every opener ([data-tour]) ships hidden,
     with its <li> in Start here, because without this script it would open nothing. Esc and the
     close button close it, a click on the backdrop closes it, Tab stays inside it, the arrow
     keys page through it, and focus returns to whatever opened it. */
  var tour = document.getElementById("tour");
  if (tour) {
    var dialog = document.getElementById("tourDialog");
    var slides = Array.prototype.slice.call(tour.querySelectorAll("[data-slide]"));
    var step = document.getElementById("tourStep");
    var back = document.getElementById("tourBack"), next = document.getElementById("tourNext");
    var dots = document.getElementById("tourDots");
    var at = 0, opener = null;
    var focusables = function () {
      return Array.prototype.filter.call(
        dialog.querySelectorAll('button,a[href],input,[tabindex]:not([tabindex="-1"])'),
        function (n) { return !n.disabled && n.offsetParent !== null; });
    };
    var show = function (i) {
      at = i;
      slides.forEach(function (sl, k) { sl.hidden = k !== i; });
      step.textContent = "Step " + (i + 1) + " of " + slides.length;
      dialog.setAttribute("aria-labelledby", "tourTitle" + (i + 1));
      back.disabled = i === 0;
      next.disabled = i === slides.length - 1;
      if (dots) Array.prototype.forEach.call(dots.children, function (d, k) { d.className = k === i ? "on" : ""; });
    };
    var open = function () {
      opener = document.activeElement;
      show(0);
      tour.hidden = false;
      next.focus();
    };
    var close = function (restore) {
      tour.hidden = true;
      if (restore !== false && opener && opener.focus) opener.focus();
    };
    document.querySelectorAll("[data-tour]").forEach(function (b) {
      b.hidden = false;
      if (b.parentElement && b.parentElement.tagName === "LI") b.parentElement.hidden = false;
      b.addEventListener("click", open);
    });
    document.getElementById("tourClose").addEventListener("click", function () { close(); });
    back.addEventListener("click", function () { if (at > 0) { show(at - 1); if (at === 0) next.focus(); } });
    next.addEventListener("click", function () {
      if (at < slides.length - 1) {
        show(at + 1);
        if (at === slides.length - 1) { var f = slides[at].querySelector("a[href]"); (f || back).focus(); }
      }
    });
    tour.querySelectorAll("[data-tour-close]").forEach(function (a) {
      a.addEventListener("click", function () { close(false); });
    });
    tour.addEventListener("click", function (e) { if (e.target === tour) close(); });
    tour.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.preventDefault(); close(); return; }
      if (e.key === "ArrowRight" && !next.disabled) { next.click(); return; }
      if (e.key === "ArrowLeft" && !back.disabled) { back.click(); return; }
      if (e.key !== "Tab") return;
      var f = focusables(); if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { last.focus(); e.preventDefault(); }
      else if (!e.shiftKey && document.activeElement === last) { first.focus(); e.preventDefault(); }
    });
  }

  /* the search palette (W34): ⌘K, Ctrl+K or / opens it on any page, over assets/search.json
     (written by docs/build_search_index.py, fetched on first open). Its button and dialog ship
     hidden and are revealed here. Ranking, best first: the whole label matches; a method's name
     matches (lookup finds X->lookup); a prefix; a substring of the label; a substring of the
     detail. Ties go to the kind order below, then the shorter label, then the alphabet, so the
     interface (Dictionary->lookup) comes before the classes that implement it. */
  var pal = document.getElementById("pal");
  if (pal) {
    var pin = document.getElementById("palInput"), plist = document.getElementById("palResults");
    var KIND = { type: 0, guide: 1, keyword: 2, operator: 3, primitive: 4, error: 5, warning: 6, method: 7 };
    var entries = null, loading = null, sel = 0, hits = [], palOpener = null;
    var esc = function (t) {
      return String(t).replace(/[&<>"]/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
      });
    };
    var load = function () {
      if (loading) return loading;
      loading = fetch("assets/search.json").then(function (r) {
        if (!r.ok) throw new Error(r.status);
        return r.json();
      }).then(function (d) { entries = d.entries; draw(); }, function () { entries = false; draw(); });
      return loading;
    };
    var rank = function (q) {
      var out = [];
      entries.forEach(function (e) {
        var n = e[1].toLowerCase(), tail = n.indexOf("->") > 0 ? n.split("->").pop() : n, t = -1;
        if (n === q) t = 0;
        else if (tail === q) t = 1;
        else if (n.indexOf(q) === 0 || tail.indexOf(q) === 0) t = 2;
        else if (n.indexOf(q) >= 0) t = 3;
        else if (e[2].toLowerCase().indexOf(q) >= 0) t = 4;
        if (t >= 0) out.push([t, e]);
      });
      out.sort(function (a, b) {
        return a[0] - b[0] || KIND[a[1][0]] - KIND[b[1][0]] || a[1][1].length - b[1][1].length ||
          (a[1][1] < b[1][1] ? -1 : a[1][1] > b[1][1] ? 1 : 0);
      });
      return out.slice(0, 12).map(function (x) { return x[1]; });
    };
    var mark = function (label, q) {
      var i = label.toLowerCase().indexOf(q);
      if (!q || i < 0) return esc(label);
      return esc(label.slice(0, i)) + "<mark>" + esc(label.slice(i, i + q.length)) + "</mark>" +
        esc(label.slice(i + q.length));
    };
    var draw = function () {
      var q = pin.value.trim().toLowerCase();
      if (entries === null) { plist.innerHTML = '<li class="empty">Loading the index…</li>'; return; }
      if (entries === false) {
        plist.innerHTML = '<li class="empty">The search index could not be loaded. It is fetched ' +
          "from the site, so it needs the pages served over http, not opened as files.</li>";
        return;
      }
      if (!q) {
        hits = [];
        plist.innerHTML = '<li class="empty">Search every type, method, keyword, operator, primitive ' +
          "and error code. Try <code>lookup</code>, <code>E2080</code>, <code>WHEN</code> or " +
          "<code>-&gt;</code>.</li>";
        pin.removeAttribute("aria-activedescendant");
        return;
      }
      hits = rank(q);
      if (sel >= hits.length) sel = 0;
      plist.innerHTML = hits.length ? hits.map(function (e, i) {
        var diag = e[0] === "error" || e[0] === "warning";
        return '<li role="option" id="palOpt' + i + '" data-i="' + i + '" aria-selected="' + (i === sel) + '"' +
          (e[3] ? "" : ' aria-disabled="true"') + '><span class="kind' + (diag ? " diagnostic" : "") + '">' +
          esc(e[0]) + '</span><span class="nm">' + mark(e[1], q) + '</span><span class="ds">' +
          esc(e[2]) + "</span></li>";
      }).join("") : '<li class="empty">Nothing matches “' + esc(pin.value.trim()) + '”.</li>';
      if (hits.length) {
        pin.setAttribute("aria-activedescendant", "palOpt" + sel);
        var on = document.getElementById("palOpt" + sel);
        if (on && on.scrollIntoView) on.scrollIntoView({ block: "nearest" });
      } else pin.removeAttribute("aria-activedescendant");
    };
    var go = function (e) { if (e && e[3]) location.href = e[3]; };
    var openPal = function () {
      palOpener = document.activeElement;
      pal.hidden = false;
      sel = 0;
      pin.value = "";
      draw();
      pin.focus();
      load();
    };
    var closePal = function () {
      pal.hidden = true;
      if (palOpener && palOpener.focus) palOpener.focus();
    };
    document.querySelectorAll("[data-palette]").forEach(function (b) {
      b.hidden = false;
      b.addEventListener("click", openPal);
    });
    pin.addEventListener("input", function () { sel = 0; draw(); });
    pin.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { sel = Math.min(sel + 1, Math.max(hits.length - 1, 0)); draw(); e.preventDefault(); }
      else if (e.key === "ArrowUp") { sel = Math.max(sel - 1, 0); draw(); e.preventDefault(); }
      else if (e.key === "Enter") { go(hits[sel]); e.preventDefault(); }
    });
    plist.addEventListener("click", function (e) {
      var li = e.target.closest("li[data-i]");
      if (li) { sel = +li.getAttribute("data-i"); draw(); go(hits[sel]); }
    });
    pal.addEventListener("click", function (e) { if (e.target === pal) closePal(); });
    pal.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.preventDefault(); closePal(); return; }
      if (e.key === "Tab") { e.preventDefault(); pin.focus(); }   // the input is the dialog's one stop
    });
    document.addEventListener("keydown", function (e) {
      if (!pal.hidden || (tour && !tour.hidden)) return;
      var tag = (e.target.tagName || "").toLowerCase();
      var typing = tag === "input" || tag === "textarea" || tag === "select" || e.target.isContentEditable;
      if ((e.key === "/" && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) ||
          ((e.metaKey || e.ctrlKey) && (e.key || "").toLowerCase() === "k")) {
        e.preventDefault();
        openPal();
      }
    });
  }
})();
