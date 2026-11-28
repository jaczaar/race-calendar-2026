// Shared site script. Loaded in <head> so the theme applies before first paint.
(function () {
  var root = document.documentElement;

  // Theme: follows Montreal sunrise/sunset like calendar.html, unless the
  // visitor picked one with the toggle (stored for this browser).
  function sunTimes(lat, lng, date) {
    var rad = Math.PI / 180;
    var day = Math.floor((date - new Date(date.getFullYear(), 0, 0)) / 86400000);
    var decl = -23.45 * Math.cos(rad * 360 / 365 * (day + 10));
    var ha = Math.acos(
      (Math.cos(90.833 * rad) - Math.sin(lat * rad) * Math.sin(decl * rad)) /
      (Math.cos(lat * rad) * Math.cos(decl * rad))
    ) / rad;
    var noon = 720 - 4 * lng - date.getTimezoneOffset();
    return { rise: noon - ha * 4, set: noon + ha * 4 };
  }
  function autoTheme() {
    var now = new Date();
    var m = now.getHours() * 60 + now.getMinutes();
    var s = sunTimes(45.5, -73.6, now);
    return m < s.rise || m >= s.set ? 'night' : 'day';
  }
  function stored() {
    try { return localStorage.getItem('jz-theme'); } catch (e) { return null; }
  }
  function apply() {
    root.className = 'theme-' + (stored() || autoTheme());
  }
  apply();
  setInterval(apply, 60000);

  document.addEventListener('DOMContentLoaded', function () {
    var btn = document.querySelector('.theme-btn');
    if (btn) btn.addEventListener('click', function () {
      var next = root.className === 'theme-night' ? 'day' : 'night';
      try { localStorage.setItem('jz-theme', next); } catch (e) {}
      apply();
    });

    // Videos: play only while on screen.
    var vids = [].slice.call(document.querySelectorAll('video[data-inview]'));
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          var v = e.target;
          if (e.isIntersecting) {
            var p = v.play();
            if (p && p.catch) p.catch(function () {});
          } else {
            v.pause();
          }
        });
      }, { threshold: 0.35 });
      vids.forEach(function (v) { io.observe(v); });
    } else {
      vids.forEach(function (v) { v.autoplay = true; v.play(); });
    }

    // Tap a clip to view it full screen (clips are silent, so no sound toggle).
    [].forEach.call(document.querySelectorAll('.vcard video'), function (v) {
      v.addEventListener('click', function () {
        if (v.requestFullscreen) v.requestFullscreen().catch(function () {});
        else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen();
      });
    });
  });
})();
