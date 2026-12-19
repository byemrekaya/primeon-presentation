(function () {
  function rotateOffset(lx, ly, lz, rx, ry, rz) {
    var x1 = lx * Math.cos(rz) - ly * Math.sin(rz);
    var y1 = lx * Math.sin(rz) + ly * Math.cos(rz);
    var z1 = lz;
    var x2 = x1 * Math.cos(ry) + z1 * Math.sin(ry);
    var y2 = y1;
    var z2 = -x1 * Math.sin(ry) + z1 * Math.cos(ry);
    return {
      x: x2,
      y: y2 * Math.cos(rx) - z2 * Math.sin(rx),
      z: y2 * Math.sin(rx) + z2 * Math.cos(rx)
    };
  }

  function placeOnTarget(step, host, target) {
    var hostRect = host.getBoundingClientRect();
    var originX = hostRect.left + hostRect.width / 2;
    var originY = hostRect.top + hostRect.height / 2;
    var rect = target.getBoundingClientRect();
    var hostScale = Number(host.dataset.scale) || 1;
    var lx = (rect.left + rect.width / 2 - originX) * hostScale;
    var ly = (rect.top + rect.height / 2 - originY) * hostScale;
    var rx = ((Number(host.dataset.rotateX) || 0) * Math.PI) / 180;
    var ry = ((Number(host.dataset.rotateY) || 0) * Math.PI) / 180;
    var rz = ((Number(host.dataset.rotateZ || host.dataset.rotate) || 0) * Math.PI) / 180;
    var point = rotateOffset(lx, ly, 0, rx, ry, rz);
    var worldW = rect.width * hostScale;
    var worldH = rect.height * hostScale;
    var scale = Math.max(worldW / 1920, worldH / 1080);
    step.dataset.x = String(Math.round(((Number(host.dataset.x) || 0) + point.x) * 10) / 10);
    step.dataset.y = String(Math.round(((Number(host.dataset.y) || 0) + point.y) * 10) / 10);
    step.dataset.z = String(Math.round(((Number(host.dataset.z) || 0) + point.z) * 10) / 10);
    step.dataset.rotateX = host.dataset.rotateX || "0";
    step.dataset.rotateY = host.dataset.rotateY || "0";
    if (host.dataset.rotateZ || host.dataset.rotate) {
      step.dataset.rotateZ = host.dataset.rotateZ || host.dataset.rotate;
    }
    step.dataset.scale = String(Math.round(scale * 1000) / 1000);
  }

  function start() {
    try {
      var root = document.getElementById("impress");
      var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) root.setAttribute("data-transition-duration", "0");

      var stored = "en";
      try {
        var saved = sessionStorage.getItem("primeon-lang");
        if (saved === "en" || saved === "de" || saved === "tr") stored = saved;
      } catch (err) {}

      var lang = window.PrimeI18n.apply(stored);
      var board = document.getElementById("garage-services");
      root.querySelectorAll("[data-zoom-board]").forEach(function (step) {
        ["x", "y", "z", "rotateX", "rotateY"].forEach(function (key) {
          step.dataset[key] = board.dataset[key];
        });
      });
      root.querySelectorAll("[data-zoom-zone]").forEach(function (step) {
        placeOnTarget(step, board, board.querySelector(step.dataset.zoomZone));
        step.dataset.scale = String(Number(step.dataset.scale) * 1.08);
      });
      var focus = document.getElementById("ecosystem-focus");
      var approach = document.getElementById("ecosystem-approach");
      var portal = approach && approach.querySelector(".portal");
      if (focus && approach && portal) placeOnTarget(focus, approach, portal);
      var video = approach.querySelector("video");
      approach.addEventListener("impress:stepenter", function () {
        video.currentTime = 0;
        video.play().catch(function () { video.controls = true; });
      });
      approach.addEventListener("impress:stepleave", function () {
        video.pause();
      });
      window.impress().init();
      document.documentElement.classList.add("is-ready");
      window.PrimeNav.init(lang);
    } catch (err) {
      console.error(err);
      document.documentElement.classList.add("is-ready");
    }
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(start).catch(start);
  } else {
    start();
  }
})();
