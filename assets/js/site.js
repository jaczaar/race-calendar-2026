/* Jacques Zaarour, v5 site behaviour. Vanilla, no dependencies. */
(function () {
  "use strict";
  var doc = document.documentElement;
  doc.classList.remove("no-js");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var hasIO = "IntersectionObserver" in window;

  /* ---------- Nav: hide on scroll down, show on scroll up ---------- */
  var nav = document.querySelector(".nav");
  if (nav) {
    var lastY = window.scrollY, ticking = false;
    document.body.classList.add("nav-visible");
    var onScroll = function () {
      var y = window.scrollY;
      var delta = y - lastY;
      nav.classList.toggle("is-scrolled", y > 8);
      if (y < 80) show();
      else if (delta > 6) hide();
      else if (delta < -6) show();
      if (Math.abs(delta) > 6) lastY = y;
      ticking = false;
    };
    var hide = function () { nav.classList.add("is-hidden"); document.body.classList.remove("nav-visible"); };
    var show = function () { nav.classList.remove("is-hidden"); document.body.classList.add("nav-visible"); };
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
    }, { passive: true });
    nav.addEventListener("focusin", show);
  }

  /* ---------- Scroll reveal ---------- */
  var revealEls = document.querySelectorAll(".rv, .rv-scale, .pb, .dest");
  if (reduce.matches || !hasIO) {
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-in"); rio.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    revealEls.forEach(function (el) { rio.observe(el); });
  }

  /* ---------- Lazy play videos when on screen ---------- */
  var vids = document.querySelectorAll("video[data-autoplay]");
  vids.forEach(function (v) { v.muted = true; v.setAttribute("muted", ""); });
  var tryPlay = function (v) {
    var p = v.play();
    if (p && p.catch) p.catch(function () {});
  };
  if (hasIO && !reduce.matches) {
    var vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) tryPlay(v);
        else if (!v.paused) v.pause();
      });
    }, { threshold: 0.35 });
    vids.forEach(function (v) { vio.observe(v); });
  }
  // Reduced motion: posters stay still; clips play only when tapped (lightbox).

  /* ---------- Endurance: race filter ---------- */
  var filterBar = document.querySelector("[data-filters]");
  if (filterBar) {
    var rows = document.querySelectorAll(".races tbody tr[data-type]");
    var years = document.querySelectorAll(".races tbody tr.yr");
    filterBar.addEventListener("click", function (ev) {
      var btn = ev.target.closest("button[data-f]");
      if (!btn) return;
      filterBar.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
      var f = btn.getAttribute("data-f");
      rows.forEach(function (r) { r.classList.toggle("is-hidden", f !== "all" && r.getAttribute("data-type") !== f); });
      years.forEach(function (y) {
        var n = y.nextElementSibling, any = false;
        while (n && !n.classList.contains("yr")) { if (!n.classList.contains("is-hidden")) any = true; n = n.nextElementSibling; }
        y.classList.toggle("is-hidden", !any);
      });
      var count = document.querySelector("[data-race-count]");
      if (count) count.textContent = document.querySelectorAll(".races tbody tr[data-type]:not(.is-hidden)").length;
    });
  }

  /* ---------- Work: pick a workflow and run it ---------- */
  var demo = document.querySelector("[data-demo]");
  if (demo) {
    var FLOWS = {
      scorecard: {
        title: "Athlete scorecard",
        steps: [
          ["human", "Pick an athlete and a brief", "The client's weights and must-haves"],
          ["code", "Look up the athlete", "IDs, accounts and clubs on Wikidata"],
          ["code", "Fetch each pillar", "League stats, followers, Wikipedia readers, 24 months of news"],
          ["agent", "Read the coverage", "Scores articles 1 to 5 and flags reputation risk"],
          ["code", "Weighted total", "The brief's weights over the pillars that scored"],
          ["agent", "Write the summary", "Headline, strengths, watch-outs"],
          ["human", "Review", "Fix an article, an account, a score"],
          ["code", "PDF for the client", "Re-scored from stored data, nothing fetched again"]
        ],
        out: function () {
          return '<h4>Sample output, five pillars scored 1 to 5</h4><div class="out-grid">' +
            [["4", "Performance"], ["3", "Reach"], ["5", "Momentum"], ["4", "Reputation"], ["3", "Brand fit"]]
              .map(function (p) { return "<div><b>" + p[0] + "</b><span>" + p[1] + "</span></div>"; }).join("") + "</div>";
        }
      },
      inbox: {
        title: "Morning inbox triage",
        steps: [
          ["code", "Pull overnight mail", "New threads since the last run"],
          ["agent", "Sort each thread", "Needs a reply, read later, or archive"],
          ["agent", "Draft the replies", "In your voice, with the thread as context"],
          ["human", "Approve or edit", "Nothing is sent without a yes"],
          ["code", "Send and label", "Then one short digest message"]
        ],
        out: function () {
          return '<h4>Sample digest</h4><ul class="out-list"><li><span>Drafts waiting for approval</span><b>4</b></li><li><span>Read later</span><b>9</b></li><li><span>Archived</span><b>23</b></li></ul>';
        }
      },
      race: {
        title: "Race-week plan",
        steps: [
          ["code", "Read the calendar", "Race date, work hours, existing sessions"],
          ["code", "Pull training load", "Last 6 weeks from the training log"],
          ["agent", "Draft the taper", "Day-by-day sessions, fuel and sleep notes"],
          ["code", "Check the rules", "No session in work hours, no overlaps"],
          ["human", "Approve", "Swap a day if life gets in the way"],
          ["code", "Publish", "Timed events on the training calendar"]
        ],
        out: function () {
          return '<h4>Sample plan, last four days</h4><ul class="out-list"><li><span>Thu, 30 min easy with strides</span><b>6:30</b></li><li><span>Fri, rest and carb load</span><b>All day</b></li><li><span>Sat, 15 min shakeout</span><b>7:00</b></li><li><span>Sun, race</span><b>8:00</b></li></ul>';
        }
      },
      leads: {
        title: "Company research brief",
        steps: [
          ["human", "Name a company", "And what you want to sell them"],
          ["code", "Collect sources", "Website, recent news, job posts"],
          ["agent", "Summarize the fit", "What they do, what changed, where you help"],
          ["agent", "Find the people", "Likely buyers and their public posts"],
          ["human", "Edit the angle", "Keep what is true, cut the rest"],
          ["code", "Save to the CRM", "Brief attached to the account"]
        ],
        out: function () {
          return '<h4>Sample brief</h4><ul class="out-list"><li><span>Sources read</span><b>17</b></li><li><span>Openings found</span><b>3</b></li><li><span>People to contact</span><b>2</b></li></ul>';
        }
      }
    };
    var LABEL = { human: "Human", code: "Code", agent: "Agent" };
    var list = demo.querySelector("[data-steps]");
    var title = demo.querySelector("[data-flow-title]");
    var out = demo.querySelector("[data-output]");
    var runBtn = demo.querySelector("[data-run]");
    var current = "scorecard", timers = [];

    var render = function (key) {
      current = key;
      timers.forEach(clearTimeout); timers = [];
      var f = FLOWS[key];
      title.textContent = f.title;
      list.innerHTML = f.steps.map(function (s, i) {
        return '<li class="step"><span class="dot k-' + s[0] + '"><span>' + (i + 1) + '</span></span>' +
          '<div>' + s[1] + "<small>" + s[2] + '</small></div><span class="who">' + LABEL[s[0]] + "</span></li>";
      }).join("");
      out.classList.remove("is-shown"); out.innerHTML = "";
      runBtn.disabled = false; runBtn.textContent = "Run workflow";
    };

    var run = function () {
      render(current);
      runBtn.disabled = true; runBtn.textContent = "Running";
      var steps = list.querySelectorAll(".step");
      var dur = reduce.matches ? 60 : 620;
      steps.forEach(function (st, i) {
        timers.push(setTimeout(function () {
          if (i > 0) { steps[i - 1].classList.remove("is-active"); steps[i - 1].classList.add("is-done"); }
          st.style.setProperty("--dur", dur + "ms");
          st.classList.add("is-active");
        }, i * dur));
      });
      timers.push(setTimeout(function () {
        var last = steps[steps.length - 1];
        last.classList.remove("is-active"); last.classList.add("is-done");
        out.innerHTML = FLOWS[current].out();
        out.classList.add("is-shown");
        runBtn.disabled = false; runBtn.textContent = "Run again";
      }, steps.length * dur));
    };

    demo.querySelectorAll("[data-flow]").forEach(function (b) {
      b.addEventListener("click", function () {
        demo.querySelectorAll("[data-flow]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        render(b.getAttribute("data-flow"));
        run();
      });
    });
    runBtn.addEventListener("click", run);
    render("scorecard");
  }

  /* ---------- Travel: lightbox ---------- */
  var box = document.querySelector("dialog.lightbox");
  if (box && typeof box.showModal === "function") {
    var bv = box.querySelector("video"), bc = box.querySelector("[data-cap]");
    document.addEventListener("click", function (ev) {
      var c = ev.target.closest("button.clip");
      if (!c) return;
      var v = c.querySelector("video");
      bv.poster = v.getAttribute("poster");
      bv.src = v.getAttribute("src") || v.querySelector("source").getAttribute("src");
      bc.textContent = c.getAttribute("data-caption");
      box.showModal();
      tryPlay(bv);
    });
    box.addEventListener("close", function () { bv.pause(); bv.removeAttribute("src"); bv.load(); });
    box.addEventListener("click", function (ev) {
      if (ev.target === box || ev.target.closest("[data-close]")) box.close();
    });
  }
})();
