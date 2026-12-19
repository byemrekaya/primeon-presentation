(function () {
  var lang = "en";
  var hintHidden = false;
  var wheelLock = false;

  function api() {
    return window.impress("impress");
  }

  function steps() {
    return Array.prototype.slice.call(document.querySelectorAll("#impress .step"));
  }

  function hideHint() {
    if (hintHidden) return;
    hintHidden = true;
    var hint = document.getElementById("hint");
    if (hint) hint.classList.add("is-hidden");
  }

  function sync(step) {
    if (!step) step = document.querySelector("#impress .step.active") || document.querySelector("#impress .step");
    if (!step) return;
    var scene = step.getAttribute("data-scene") || "1";
    var label = document.getElementById("scene-label");
    if (label) {
      label.setAttribute("data-i18n", "nav.scene" + scene);
      label.textContent = window.PrimeI18n.text(lang, "nav.scene" + scene);
    }
    document.querySelectorAll("#dots button").forEach(function (dot) {
      var on = dot.getAttribute("data-scene") === scene;
      if (on) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
      dot.setAttribute("aria-label", window.PrimeI18n.text(lang, "nav.scene" + dot.getAttribute("data-scene")));
    });
    var all = steps();
    var index = all.indexOf(step);
    var bar = document.getElementById("progress-bar");
    if (bar) {
      var pct = all.length < 2 ? 100 : (index / (all.length - 1)) * 100;
      bar.style.width = pct + "%";
    }
    if (index > 0) hideHint();
  }

  function setLang(next) {
    lang = window.PrimeI18n.apply(next);
    try { sessionStorage.setItem("primeon-lang", lang); } catch (err) {}
    document.querySelectorAll(".langs button").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-lang") === lang ? "true" : "false");
    });
    setFullscreenUi();
    sync();
  }

  function setFullscreenUi() {
    var on = !!document.fullscreenElement;
    var btn = document.getElementById("fullscreen");
    var use = btn && btn.querySelector("use");
    if (!btn || !use) return;
    use.setAttribute("href", on ? "#i-minimize" : "#i-maximize");
    btn.setAttribute("aria-label", window.PrimeI18n.text(lang, on ? "nav.exitFullscreen" : "nav.fullscreen"));
  }

  window.PrimeNav = {
    init: function (startLang) {
      lang = startLang || "en";
      document.getElementById("prev").addEventListener("click", function () { api().prev(); });
      document.getElementById("next").addEventListener("click", function () { api().next(); });
      document.querySelectorAll("#dots button").forEach(function (dot) {
        dot.addEventListener("click", function () {
          api().goto(dot.getAttribute("data-goto"));
        });
      });
      document.querySelectorAll(".langs button").forEach(function (btn) {
        btn.addEventListener("click", function () { setLang(btn.getAttribute("data-lang")); });
      });
      document.getElementById("fullscreen").addEventListener("click", function () {
        if (!document.fullscreenElement) document.documentElement.requestFullscreen();
        else document.exitFullscreen();
      });
      document.addEventListener("fullscreenchange", setFullscreenUi);

      document.getElementById("impress").addEventListener("impress:stepenter", function (event) {
        if (event.target && event.target.classList.contains("step")) sync(event.target);
      });

      document.addEventListener("keydown", function (event) {
        if (!event.altKey || event.metaKey || event.ctrlKey) return;
        var map = { Digit1: "en", Digit2: "de", Digit3: "tr" };
        if (!map[event.code]) return;
        event.preventDefault();
        setLang(map[event.code]);
      });

      window.addEventListener("wheel", function (event) {
        if (event.target.closest && event.target.closest(".langs")) return;
        var absY = Math.abs(event.deltaY);
        var absX = Math.abs(event.deltaX);
        if (absY < 28 && absX < 28) return;
        event.preventDefault();
        if (wheelLock) return;
        wheelLock = true;
        var forward = absY >= absX ? event.deltaY > 0 : event.deltaX > 0;
        if (forward) api().next();
        else api().prev();
        window.setTimeout(function () { wheelLock = false; }, 950);
      }, { passive: false });

      var chrome = document.querySelector(".chrome");
      ["touchstart", "touchmove", "touchend"].forEach(function (type) {
        chrome.addEventListener(type, function (event) { event.stopPropagation(); }, { passive: true });
      });

      window.setTimeout(hideHint, 7000);
      setLang(lang);
      setFullscreenUi();
      sync();
    }
  };
})();
