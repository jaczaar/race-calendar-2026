// Shared site script. Loaded in <head>: marks JS on before first paint, the rest waits for the DOM.
(function () {
  var root = document.documentElement;
  root.classList.add('js');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;

  document.addEventListener('DOMContentLoaded', function () {
    navOnScroll();
    reveal();
    inviewVideos();
    fullscreenClips();
    reelArrows();
    raceFilter();
    carousel();
    galleries();

    // Pick-and-run demos (work.html). One runner, data per demo below.
    [].forEach.call(document.querySelectorAll('.demo[data-demo]'), function (el) {
      var cfg = DEMOS[el.getAttribute('data-demo')];
      if (cfg) runDemo(el, cfg);
    });
  });

  // Nav slides away while scrolling down, comes back on any scroll up.
  function navOnScroll() {
    var nav = document.querySelector('.nav');
    if (!nav) return;
    var last = window.scrollY, ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = window.scrollY, d = y - last;
        nav.classList.toggle('is-scrolled', y > 8);
        if (y < 80 || d < -4) nav.classList.remove('is-hidden');
        else if (d > 4) nav.classList.add('is-hidden');
        if (Math.abs(d) > 4) last = y;
        ticking = false;
      });
    }, { passive: true });
    nav.addEventListener('focusin', function () { nav.classList.remove('is-hidden'); });
  }

  // Scroll reveal. Children of [data-stagger] get an increasing delay.
  function reveal() {
    [].forEach.call(document.querySelectorAll('[data-stagger]'), function (g) {
      [].forEach.call(g.children, function (c, i) {
        c.classList.add('reveal');
        c.style.setProperty('--d', Math.min(i, 6) * 80 + 'ms');
      });
    });
    var els = [].slice.call(document.querySelectorAll('.reveal'));
    if (!hasIO || reduce) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (e) { io.observe(e); });
  }

  // Videos: preload="none", play only while on screen, pause when off.
  function inviewVideos() {
    var vids = [].slice.call(document.querySelectorAll('video[data-inview]'));
    if (reduce) return; // posters only
    if (!hasIO) { vids.forEach(function (v) { v.autoplay = true; safePlay(v); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) safePlay(e.target); else e.target.pause();
      });
    }, { threshold: 0.4 });
    vids.forEach(function (v) { io.observe(v); });
  }
  function safePlay(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }

  // Tap a clip to view it full screen (clips are silent).
  function fullscreenClips() {
    [].forEach.call(document.querySelectorAll('.clip video, [data-fs] video'), function (v) {
      v.addEventListener('click', function () {
        if (v.requestFullscreen) v.requestFullscreen().catch(function () {});
        else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen();
      });
    });
  }

  // Prev/next buttons for horizontal reels (desktop).
  function reelArrows() {
    [].forEach.call(document.querySelectorAll('[data-reel]'), function (wrap) {
      var reel = wrap.querySelector('.reel');
      [].forEach.call(wrap.querySelectorAll('[data-dir]'), function (b) {
        b.addEventListener('click', function () {
          reel.scrollBy({ left: Number(b.getAttribute('data-dir')) * reel.clientWidth * 0.8, behavior: reduce ? 'auto' : 'smooth' });
        });
      });
    });
  }

  // Home hero carousel. The active dot's progress bar is a CSS animation;
  // its animationend advances the slide, so pausing the animation (hover,
  // focus, hidden tab) pauses the rotation too. Reduced motion: no autoplay.
  function carousel() {
    var root = document.querySelector('[data-carousel]');
    if (!root) return;
    var slides = [].slice.call(root.querySelectorAll('.slide'));
    var dots = [].slice.call(root.querySelectorAll('.dot'));
    var cur = 0, DUR = 6000;
    root.style.setProperty('--dur', DUR + 'ms');
    if (reduce) root.classList.add('is-static');

    function go(n) {
      var prev = cur;
      cur = (n + slides.length) % slides.length;
      slides.forEach(function (s, i) {
        var on = i === cur;
        s.classList.toggle('is-active', on);
        s.setAttribute('aria-hidden', String(!on));
        var v = s.querySelector('video');
        if (v) { if (on && !reduce) safePlay(v); else if (!on) setTimeout(function () { if (!s.classList.contains('is-active')) v.pause(); }, 800); }
      });
      dots.forEach(function (d, i) {
        // restart the progress animation even when re-selecting the same dot
        d.setAttribute('aria-current', 'false');
        if (i === cur) { void d.offsetWidth; d.setAttribute('aria-current', 'true'); }
      });
      return prev;
    }

    dots.forEach(function (d, i) {
      d.addEventListener('click', function () { go(i); });
      d.querySelector('i').addEventListener('animationend', function () { if (i === cur) go(cur + 1); });
    });
    [].forEach.call(root.querySelectorAll('[data-step]'), function (b) {
      b.addEventListener('click', function () { go(cur + Number(b.getAttribute('data-step'))); });
    });
    root.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') go(cur + 1);
      else if (e.key === 'ArrowLeft') go(cur - 1);
    });

    // Swipe on touch screens.
    var x0 = null;
    root.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    root.addEventListener('touchend', function (e) {
      if (x0 == null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1));
      x0 = null;
    }, { passive: true });

    function pause(on) { root.classList.toggle('is-paused', on); }
    root.addEventListener('mouseenter', function () { pause(true); });
    root.addEventListener('mouseleave', function () { pause(false); });
    root.addEventListener('focusin', function () { pause(true); });
    root.addEventListener('focusout', function () { pause(false); });
  }

  // Race media galleries (endurance.html): count badge and dots follow the swipe.
  function galleries() {
    [].forEach.call(document.querySelectorAll('.zz-media'), function (box) {
      var gal = box.querySelector('.gal');
      var items = gal ? gal.children : [];
      if (items.length < 2) return;
      var count = mk('span', 'gal-count', '1 / ' + items.length);
      var dots = mk('span', 'gal-dots');
      dots.setAttribute('aria-hidden', 'true');
      for (var i = 0; i < items.length; i++) dots.appendChild(mk('i', i ? null : 'on'));
      box.appendChild(count);
      box.appendChild(dots);
      var last = 0;
      gal.addEventListener('scroll', function () {
        var n = Math.round(gal.scrollLeft / gal.clientWidth);
        if (n === last) return;
        last = n;
        count.textContent = (n + 1) + ' / ' + items.length;
        [].forEach.call(dots.children, function (d, j) { d.classList.toggle('on', j === n); });
      }, { passive: true });
    });
  }

  // Race list filter chips (endurance.html).
  function raceFilter() {
    var bar = document.querySelector('.filters');
    if (!bar) return;
    var chips = [].slice.call(bar.querySelectorAll('.chip'));
    var rows = [].slice.call(document.querySelectorAll('.rrow'));
    var years = [].slice.call(document.querySelectorAll('.year'));
    var empty = document.querySelector('.empty');
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        var t = c.getAttribute('data-type');
        chips.forEach(function (x) { x.setAttribute('aria-pressed', String(x === c)); });
        rows.forEach(function (r) { r.hidden = t !== 'all' && r.getAttribute('data-type') !== t; });
        var any = false;
        years.forEach(function (y) {
          var vis = y.querySelector('.rrow:not([hidden])');
          y.hidden = !vis;
          if (vis) any = true;
        });
        if (empty) empty.hidden = any;
      });
    });
  }

  // Step: [stage, tag, text, extra]. extra is 'ok', a gate {yes:[], no:[]},
  // or an object {a: actor, ok, gate, card}.
  function norm(s) {
    var x = s[3], o = { stage: s[0], tag: s[1], text: s[2] };
    if (x === 'ok') o.ok = true;
    else if (x && x.yes) o.gate = x;
    else if (x) for (var k in x) o[k] = x[k];
    return o;
  }

  function mk(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function runDemo(el, cfg) {
    var chips = mk('div', 'chips');
    chips.setAttribute('role', 'group');
    chips.setAttribute('aria-label', cfg.pick || 'Choose a run');
    var pills = mk('ol', 'stages');
    pills.setAttribute('aria-label', 'Stages');
    var pillEls = {};
    cfg.stages.forEach(function (st) {
      var li = mk('li', null, st[1]);
      pillEls[st[0]] = li;
      pills.appendChild(li);
    });
    var term = mk('div', 'term');
    term.setAttribute('aria-live', 'polite');
    term.setAttribute('tabindex', '0');
    term.setAttribute('aria-label', 'Run log');
    term.appendChild(mk('div', 'idle', cfg.idle || 'Pick a run above.'));
    var gap = reduce ? 60 : (cfg.gap || 720), token = 0, buttons = [], touched = false;
    var AUTO_APPROVE = 2500;

    // auto: started by scrolling into view, not by a click. Gates approve
    // themselves after AUTO_APPROVE ms; under reduced motion the whole run
    // is laid out at once in its final state.
    function start(b, key, auto) {
      token++;
      buttons.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      term.textContent = '';
      light(null, true);
      play(cfg.runs[key].steps, token, 0, auto ? (reduce ? 'instant' : 'auto') : false);
    }

    Object.keys(cfg.runs).forEach(function (key) {
      var b = mk('button', 'chip', cfg.runs[key].label);
      b.type = 'button';
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () { touched = true; start(b, key, false); });
      buttons.push(b);
      chips.appendChild(b);
    });

    // Run the first option once, the first time the demo scrolls into view.
    var firstKey = Object.keys(cfg.runs)[0];
    if (hasIO) {
      var io = new IntersectionObserver(function (entries) {
        if (!entries.some(function (e) { return e.isIntersecting; })) return;
        io.disconnect();
        if (!touched) start(buttons[0], firstKey, true);
      }, { threshold: 0.3 });
      io.observe(el);
    }

    var legend = null;
    if (cfg.actors) {
      legend = mk('div', 'legend');
      Object.keys(cfg.actors).forEach(function (a) {
        legend.appendChild(mk('span', 'a-' + a, cfg.actors[a]));
      });
    }
    var note = el.querySelector('.note');
    [chips, pills, legend, term].forEach(function (n) { if (n) el.insertBefore(n, note); });

    function light(id, reset) {
      Object.keys(pillEls).forEach(function (k) {
        var p = pillEls[k];
        if (reset) p.classList.remove('seen', 'on');
        else if (p.classList.contains('on')) p.classList.add('seen');
        p.classList.toggle('on', k === id);
      });
    }

    function scroll() { term.scrollTop = term.scrollHeight; }

    function line(s) {
      var d = mk('div', 'ln' + (s.gate ? ' gate' : '') + (s.ok ? ' ok' : '') + (s.a ? ' a-' + s.a : ''));
      var t = mk('span');
      if (s.a) {
        d.appendChild(mk('b', null, cfg.actors[s.a]));
        t.appendChild(mk('em', null, s.tag));
        t.appendChild(document.createTextNode(' ' + s.text));
      } else {
        d.appendChild(mk('b', null, s.tag));
        t.textContent = s.text;
      }
      d.appendChild(t);
      term.appendChild(d);
      if (s.card) term.appendChild(card(s.card));
      var map = cfg.map || {};
      light(map[s.tag] || map[s.stage] || s.stage);
      scroll();
    }

    // Scorecard: rows appear one by one, dots fill, total lands last.
    function card(c) {
      var box = mk('div', 'score');
      var hd = mk('div', 'hd', 'Athlete scorecard');
      hd.appendChild(mk('span', null, 'Sample data'));
      box.appendChild(hd);
      var step = reduce ? 0 : 0.28;
      c.rows.forEach(function (r, i) {
        var row = mk('div', 'row');
        row.style.setProperty('--d', (i * step) + 's');
        row.appendChild(mk('span', null, r[0]));
        var dots = mk('i');
        for (var n = 1; n <= 5; n++) {
          var u = mk('u', r[1] >= n ? 'f' : null);
          u.style.setProperty('--d', (i * step + n * 0.06 + 0.15) + 's');
          dots.appendChild(u);
        }
        if (r[1] == null) dots.className = 'none';
        dots.setAttribute('aria-label', r[1] == null ? 'not scored' : r[1] + ' of 5');
        row.appendChild(dots);
        row.appendChild(mk('b', null, r[1] == null ? '-' : String(r[1])));
        box.appendChild(row);
      });
      var tot = mk('div', 'row total');
      tot.style.setProperty('--d', (c.rows.length * step + 0.2) + 's');
      tot.appendChild(mk('span', null, c.totalLabel || 'Weighted total'));
      tot.appendChild(mk('i'));
      tot.appendChild(mk('b', null, c.total));
      box.appendChild(tot);
      setTimeout(scroll, 50);
      setTimeout(scroll, (c.rows.length * step + 0.6) * 1000);
      return box;
    }

    // mode: false (clicked), 'auto' (scroll-started), 'instant' (scroll-started, reduced motion).
    function play(steps, mine, i, mode) {
      if (mine !== token) return;
      var instant = mode === 'instant';
      function next(fn) { if (instant) fn(); else setTimeout(fn, gap); }
      if (i >= steps.length) {
        if (instant) light(null);
        else setTimeout(function () { if (mine === token) light(null); }, 1400);
        return;
      }
      var s = norm(steps[i]);
      line(s);
      if (s.gate) {
        var decided = false, timer = null;
        var decide = function (kind, by) {
          if (decided || mine !== token) return;
          decided = true;
          clearTimeout(timer);
          bar.remove();
          var said = kind === 'yes' ? (by === 'auto' ? 'Approved automatically.' : 'Approved.') : 'Rejected.';
          line({ stage: s.stage, tag: s.a ? s.tag : 'You', text: said, a: s.a, gate: !s.a });
          next(function () { play(s.gate[kind], mine, 0, mode); });
        };
        var bar = mk('div', 'gatebar');
        [['Approve', 'yes'], ['Reject', 'no']].forEach(function (g) {
          var btn = mk('button', g[1], g[0]);
          btn.type = 'button';
          btn.onclick = function () { decide(g[1], 'user'); };
          if (mode === 'auto' && g[1] === 'yes') {
            btn.classList.add('countdown');
            btn.style.setProperty('--t', AUTO_APPROVE + 'ms');
          }
          bar.appendChild(btn);
        });
        if (instant) { decide('yes', 'auto'); return; }
        term.appendChild(bar);
        scroll();
        if (mode === 'auto') timer = setTimeout(function () { decide('yes', 'auto'); }, AUTO_APPROVE);
        return;
      }
      next(function () { play(steps, mine, i + 1, mode); });
    }
  }

  var DEMOS = {
    workflows: {
      pick: 'Choose a workflow',
      idle: 'Pick a workflow above.',
      stages: [['trigger', 'Trigger'], ['gateway', 'Gateway'], ['memory', 'Memory'], ['agent', 'Agent'],
        ['tools', 'Tools'], ['gate', 'Approval'], ['act', 'Act'], ['chat', 'Chat']],
      map: { Trigger: 'trigger', cron: 'trigger', jobs: 'trigger' },
      runs: {
        missed: { label: 'Missed workout', steps: [
          ['cron', 'Trigger', 'Evening scheduler run starts.'],
          ['gateway', 'Route', 'Gateway picks the training-scheduler prompt.'],
          ['jobs', 'Sync', 'Training plan synced to calendar earlier today. No model used.'],
          ['memory', 'Context', 'Reads coaching state: tempo run planned today, not logged.'],
          ['agent', 'Reason', 'Hard cardio gets rescheduled, not skipped. Legs need 48 h before a hard run. Work hours are blocked.'],
          ['tools', 'Tool', 'Lists existing calendar events before proposing anything.'],
          ['gate', 'Approve?', 'Move the tempo run to tomorrow, 6:15 AM?', {
            yes: [['act', 'Act', 'Calendar event moved. No overlap created.'], ['memory', 'Verify', 'Calendar re-read, coaching state updated on disk.'], ['chat', 'Done', 'Confirmation sent to Telegram.', 'ok']],
            no: [['memory', 'Logged', 'Nothing changed. Decision noted so it is not asked again.'], ['chat', 'Done', 'Run stays where it was.', 'ok']] }]] },
        draft: { label: 'Outreach draft', steps: [
          ['chat', 'Trigger', 'Message from phone: "Draft a note to a running brand."'],
          ['gateway', 'Route', 'Gateway starts an agent turn with the outreach guide.'],
          ['memory', 'Context', 'Reads public proof points and past contact history.'],
          ['agent', 'Reason', 'Picks one relevant proof point. Writes a short draft and saves it to disk.'],
          ['gate', 'Approve?', 'Draft shown in full. Send it?', {
            yes: [['tools', 'Tool', 'Email sent from the business address.'], ['act', 'Verify', 'Sent folder checked. Contact history updated.'], ['chat', 'Done', 'Sent. Follow-up reminder scheduled.', 'ok']],
            no: [['memory', 'Logged', 'Draft kept on disk. Nothing sent.'], ['chat', 'Done', 'Waiting for edits.', 'ok']] }]] },
        digest: { label: 'Morning digest', steps: [
          ['cron', 'Trigger', '6:30 AM schedule fires.'],
          ['jobs', 'Sync', 'Calendar and training syncs already ran on timers. No model used.'],
          ['gateway', 'Route', 'Gateway starts the morning-digest agent turn.'],
          ['memory', 'Context', 'Reads the overnight email triage and today\'s plan.'],
          ['tools', 'Tool', 'Checks today\'s calendar and the weather for the outdoor session.'],
          ['agent', 'Reason', 'Builds one short message instead of five separate pings.'],
          ['act', 'Act', 'Read-only run, so no approval is needed.'],
          ['chat', 'Done', 'One digest delivered to Telegram.', 'ok']] }
      }
    },

    kotinos: {
      gap: 620,
      pick: 'Choose an athlete run',
      idle: 'Pick a run above. The scorecard builds at the end.',
      actors: { human: 'Human', code: 'Code', agent: 'Agent' },
      stages: [['start', 'Start'], ['perf', 'Performance'], ['reach', 'Reach'], ['mom', 'Momentum'],
        ['rep', 'Reputation'], ['fit', 'Brand fit'], ['total', 'Total'], ['review', 'Review'], ['pdf', 'PDF']],
      runs: {
        full: { label: 'Striker, full scorecard', steps: [
          ['start', 'Brief', 'Sample athlete, striker. Brief: mass reach.', { a: 'human' }],
          ['start', 'Wikidata', 'IDs, accounts and club found. One match.', { a: 'code' }],
          ['perf', 'API-Football', 'League stats and lineups.', { a: 'code' }],
          ['perf', 'Rank', 'Against same-position league peers: top 30%.', { a: 'code' }],
          ['perf', 'performance-read', 'Few minutes this season. One step lower. Performance 3.', { a: 'agent' }],
          ['reach', 'Apify', 'Social accounts and followers.', { a: 'code' }],
          ['reach', 'account-match', 'Two Instagram handles. Picks the athlete\'s.', { a: 'agent' }],
          ['reach', 'Rank', 'Followers against the roster. Reach 4.', { a: 'code' }],
          ['mom', 'Wikipedia', 'Daily readers, English + Arabic.', { a: 'code' }],
          ['mom', 'Compare', 'Last 30 days vs 36 months: up 40%. Momentum 4.', { a: 'code' }],
          ['rep', 'News', '24 months: Event Registry, GDELT, Google News. 212 pages.', { a: 'code' }],
          ['rep', 'Filter', 'Drops pages not about the athlete. 63 left.', { a: 'code' }],
          ['rep', 'headlines', 'Pulls the likely ones first.', { a: 'agent' }],
          ['rep', 'articles', 'Scores each 1 to 5, rates risk. No serious risk.', { a: 'agent' }],
          ['rep', 'Score', 'Median 4. Reputation 4.', { a: 'code' }],
          ['fit', 'Sources', 'Roster, Wikidata, manual checks.', { a: 'code' }],
          ['fit', 'Criteria', 'Mass reach criteria met in part. Brand fit 3.', { a: 'agent' }],
          ['total', 'Total', 'Brief\'s weights over the pillars: 3.7.', { a: 'code' }],
          ['total', 'summary', 'Headline, strengths, watch-outs.', { a: 'agent' }],
          ['review', 'Review', 'Articles, accounts and total ready. Approve?', { a: 'human', gate: {
            yes: [['pdf', 'PDF', 'Scorecard ready for the client.', { a: 'code', ok: true,
              card: { rows: [['Performance', 3], ['Reach', 4], ['Momentum', 4], ['Reputation', 4], ['Brand fit', 3]], total: '3.7' } }]],
            no: [['review', 'Correct', 'One article was about a namesake. Removed.', { a: 'human' }],
              ['review', 'Re-score', 'From stored data, nothing fetched again. Reputation 5.', { a: 'code' }],
              ['pdf', 'PDF', 'Scorecard ready for the client.', { a: 'code', ok: true,
                card: { rows: [['Performance', 3], ['Reach', 4], ['Momentum', 4], ['Reputation', 5], ['Brand fit', 3]], total: '3.9' } }]] } }]] },
        rep: { label: 'Reputation check', steps: [
          ['start', 'Brief', 'Sample athlete. Reputation only.', { a: 'human' }],
          ['start', 'Wikidata', 'IDs and club found. One match.', { a: 'code' }],
          ['rep', 'News', '24 months: Event Registry, GDELT, Google News. 148 pages.', { a: 'code' }],
          ['rep', 'Filter', 'Drops pages not about the athlete. 41 left.', { a: 'code' }],
          ['rep', 'headlines', 'Pulls the likely ones first.', { a: 'agent' }],
          ['rep', 'articles', 'Scores each 1 to 5. One rated serious risk: contract dispute.', { a: 'agent' }],
          ['rep', 'Score', 'Median 4, but a serious risk counts as 1. Reputation 1.', { a: 'code' }],
          ['review', 'Review', 'Flagged article shown. Keep the risk?', { a: 'human', gate: {
            yes: [['pdf', 'PDF', 'Risk kept and explained in the report.', { a: 'code', ok: true,
              card: { rows: [['Performance', null], ['Reach', null], ['Momentum', null], ['Reputation', 1], ['Brand fit', null]], total: '1.0', totalLabel: 'Pillars scored' } }]],
            no: [['review', 'Correct', 'Dispute was settled. Risk cleared.', { a: 'human' }],
              ['review', 'Re-score', 'From stored data, nothing fetched again. Reputation 4.', { a: 'code' }],
              ['pdf', 'PDF', 'Report updated.', { a: 'code', ok: true,
                card: { rows: [['Performance', null], ['Reach', null], ['Momentum', null], ['Reputation', 4], ['Brand fit', null]], total: '4.0', totalLabel: 'Pillars scored' } }]] } }]] },
        name: { label: 'Ambiguous name', steps: [
          ['start', 'Brief', 'Sample athlete, new to the roster.', { a: 'human' }],
          ['start', 'Wikidata', 'Two people share this name.', { a: 'code' }],
          ['start', 'identity', 'A: striker, 24, plays in the league. B: retired, 41. Picks A.', { a: 'agent' }],
          ['start', 'Confirm', 'Use candidate A?', { a: 'human', gate: {
            yes: [['start', 'Link', 'IDs, accounts and club locked to A.', { a: 'code' }],
              ['perf', 'Pillars', 'Each pillar fetches its own data.', { a: 'code', ok: true }]],
            no: [['start', 'Link', 'Switched to B. IDs and accounts relinked.', { a: 'code' }],
              ['perf', 'Pillars', 'Each pillar fetches its own data.', { a: 'code', ok: true }]] } }]] }
      }
    }
  };
})();
