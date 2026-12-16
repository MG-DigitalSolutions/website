/* Screenshot-Galerie mit Großansicht */
(function () {
  var gallery = document.querySelector("[data-gallery]");
  var box = document.getElementById("lightbox");
  if (!gallery || !box) return;
  var thumbs = Array.prototype.slice.call(gallery.querySelectorAll(".gallery-thumb"));
  var img = box.querySelector("img");
  var cap = box.querySelector("figcaption");
  var current = 0;
  var lastFocus = null;

  function show(i) {
    current = (i + thumbs.length) % thumbs.length;
    var t = thumbs[current];
    img.src = t.getAttribute("data-full");
    img.alt = "KUGELBLITZ – " + t.getAttribute("data-caption");
    cap.textContent = String(current + 1).padStart(2, "0") + " · " + t.getAttribute("data-caption");
  }

  function open(i) {
    lastFocus = document.activeElement;
    show(i);
    box.hidden = false;
    document.documentElement.classList.add("lb-open");
    box.querySelector(".lb-close").focus();
  }

  function close() {
    box.hidden = true;
    document.documentElement.classList.remove("lb-open");
    if (lastFocus) lastFocus.focus();
  }

  thumbs.forEach(function (t, i) {
    t.addEventListener("click", function () { open(i); });
  });
  var main = document.querySelector("[data-open-gallery]");
  if (main) main.addEventListener("click", function () { open(0); });

  box.querySelector(".lb-close").addEventListener("click", close);
  box.querySelector(".lb-prev").addEventListener("click", function () { show(current - 1); });
  box.querySelector(".lb-next").addEventListener("click", function () { show(current + 1); });
  box.addEventListener("click", function (e) { if (e.target === box) close(); });
  document.addEventListener("keydown", function (e) {
    if (box.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") show(current - 1);
    if (e.key === "ArrowRight") show(current + 1);
  });
})();
