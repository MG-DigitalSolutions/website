/* Reiter auf der Startseite.
   PC: Die Seite passt auf einen Bildschirm, Header und Fußzeile bleiben im Layout.
       Mausrad (oder Wischen, Pfeiltasten) wechselt den Reiter, die Bereiche schieben sich nach links.
       Ist ein Reiter länger (z. B. „Über mich“), scrollt erst sein Text, danach geht es zum nächsten Reiter.
   Handy / schmale Fenster: Bereiche stehen untereinander, Reiterleiste bleibt oben. */
(function () {
  var section = document.querySelector(".tabs-section");
  if (!section) return;
  var root = document.documentElement;
  var track = section.querySelector(".tab-track");
  var bar = section.querySelector(".tab-bar");
  var tabs = Array.prototype.slice.call(section.querySelectorAll(".tab"));
  var indicator = section.querySelector(".tab-indicator");
  var panels = Array.prototype.slice.call(section.querySelectorAll(".tab-panel"));
  var n = panels.length;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var shell = false;
  var index = 0;
  var locked = false;      // während des Wechsels
  var gestureUsed = false; // eine Mausrad-Geste = ein Reiter
  var wheelTimer = null;

  function wanted() {
    return window.innerWidth >= 900 && window.innerHeight >= 620;
  }

  function setActive(i) {
    tabs.forEach(function (t, k) {
      t.classList.toggle("is-active", k === i);
      if (k === i) t.setAttribute("aria-current", "true");
      else t.removeAttribute("aria-current");
    });
    panels.forEach(function (p, k) {
      if (shell) p.setAttribute("aria-hidden", k === i ? "false" : "true");
      else p.removeAttribute("aria-hidden");
      if (shell) p.inert = k !== i;
      else p.inert = false;
    });
  }

  function moveIndicator(i) {
    indicator.style.transform = "translateX(" + tabs[i].offsetLeft + "px)";
    indicator.style.width = tabs[i].offsetWidth + "px";
  }

  function go(i, fromBelow) {
    i = Math.max(0, Math.min(n - 1, i));
    if (shell) {
      if (i === index) return;
      var p = panels[i];
      p.scrollTop = fromBelow ? p.scrollHeight : 0;
      index = i;
      track.style.transform = "translateX(" + (-100 * i) + "%)";
      moveIndicator(i);
      setActive(i);
      locked = true;
      setTimeout(function () { locked = false; }, reduce.matches ? 50 : 650);
    } else {
      window.scrollTo({
        top: window.scrollY + panels[i].getBoundingClientRect().top - bar.offsetHeight - 24,
        behavior: reduce.matches ? "auto" : "smooth"
      });
    }
  }

  function layout() {
    shell = wanted();
    root.classList.toggle("shell", shell);
    track.style.transition = "none";
    if (shell) {
      track.style.transform = "translateX(" + (-100 * index) + "%)";
    } else {
      track.style.transform = "";
    }
    // Übergang erst nach dem Neuaufbau wieder einschalten
    requestAnimationFrame(function () { track.style.transition = ""; });
    updateStacked();
    if (shell) { moveIndicator(index); setActive(index); }
  }

  function updateStacked() {
    if (shell) return;
    var current = 0;
    var barH = bar.offsetHeight + 40;
    panels.forEach(function (p, k) {
      if (p.getBoundingClientRect().top - barH <= 0) current = k;
    });
    index = current;
    moveIndicator(current);
    setActive(current);
  }

  /* Mausrad */
  section.addEventListener("wheel", function (e) {
    if (!shell || e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
    var p = panels[index];
    var dir = e.deltaY > 0 ? 1 : -1;
    var canScroll = dir > 0 ? p.scrollTop + p.clientHeight < p.scrollHeight - 2 : p.scrollTop > 2;

    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(function () { gestureUsed = false; }, 200);

    if (canScroll && !gestureUsed) return;         // erst den Text im Reiter scrollen
    e.preventDefault();
    if (locked || gestureUsed) return;              // Nachlauf vom Touchpad ignorieren
    if ((dir > 0 && index === n - 1) || (dir < 0 && index === 0)) return;
    gestureUsed = true;
    go(index + dir, dir < 0);
  }, { passive: false });

  /* Wischen auf Touch-Bildschirmen */
  var tx = 0, ty = 0;
  section.addEventListener("touchstart", function (e) {
    tx = e.touches[0].clientX; ty = e.touches[0].clientY;
  }, { passive: true });
  section.addEventListener("touchend", function (e) {
    if (!shell) return;
    var dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(index + (dx < 0 ? 1 : -1));
  }, { passive: true });

  /* Pfeiltasten links/rechts */
  document.addEventListener("keydown", function (e) {
    if (!shell || e.target.closest("input, textarea") || document.documentElement.classList.contains("lb-open")) return;
    if (e.key === "ArrowRight") go(index + 1);
    if (e.key === "ArrowLeft") go(index - 1);
  });

  tabs.forEach(function (t, k) {
    t.addEventListener("click", function (e) {
      e.preventDefault();
      go(k);
    });
  });

  window.addEventListener("scroll", function () { requestAnimationFrame(updateStacked); }, { passive: true });
  window.addEventListener("resize", layout);
  window.addEventListener("load", layout);
  layout();
})();
