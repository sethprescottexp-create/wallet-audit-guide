(function () {
  var THEME_KEY = "wallet-audit-theme";
  var STEPS_KEY = "wallet-audit-steps";
  var PORTAL_URL = "https://aurumpa.onrender.com";

  var root = document.documentElement;
  var themeToggle = document.getElementById("theme-toggle");
  var copyBtn = document.getElementById("copy-portal");
  var copyLabel = document.getElementById("copy-portal-label");
  var checkboxes = Array.prototype.slice.call(document.querySelectorAll(".step input[type='checkbox']"));
  var progressFill = document.getElementById("progress-fill");
  var progressPill = document.getElementById("progress-pill");
  var progressBar = document.getElementById("progress-bar");
  var lightbox = document.getElementById("report-lightbox");
  var lightboxStage = document.getElementById("lightbox-stage");
  var openReport = document.getElementById("open-report");
  var zoomReport = document.getElementById("zoom-report");
  var closeLightbox = document.getElementById("close-lightbox");
  var lightboxZoom = document.getElementById("lightbox-zoom");
  var lastFocus = null;
  var copyTimer = null;

  function currentTheme() {
    return root.getAttribute("data-theme") === "light" ? "light" : "dark";
  }

  function applyTheme(theme) {
    var next = theme === "light" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    themeToggle.setAttribute("aria-label", next === "dark" ? "Switch to light mode" : "Switch to dark mode");
    try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
  }

  function readSteps() {
    try {
      var raw = localStorage.getItem(STEPS_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function writeSteps(done) {
    try { localStorage.setItem(STEPS_KEY, JSON.stringify(done)); } catch (e) {}
  }

  function updateProgress() {
    var done = checkboxes.filter(function (box) { return box.checked; }).length;
    progressFill.style.width = (done / 4) * 100 + "%";
    progressPill.textContent = done + " of 4 done";
    progressBar.setAttribute("aria-valuenow", String(done));
    writeSteps(checkboxes.map(function (box) { return box.checked; }));
  }

  function restoreSteps() {
    var saved = readSteps();
    checkboxes.forEach(function (box, index) {
      box.checked = saved[index] === true;
    });
    updateProgress();
  }

  function copyPortalLink() {
    function showCopied() {
      copyLabel.textContent = "Copied!";
      copyBtn.setAttribute("aria-live", "polite");
      clearTimeout(copyTimer);
      copyTimer = setTimeout(function () {
        copyLabel.textContent = "Copy Portal Link";
      }, 1600);
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(PORTAL_URL).then(showCopied).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }

    function fallbackCopy() {
      var input = document.createElement("textarea");
      input.value = PORTAL_URL;
      input.setAttribute("readonly", "");
      input.style.position = "fixed";
      input.style.left = "-9999px";
      document.body.appendChild(input);
      input.select();
      try { document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(input);
      showCopied();
    }
  }

  function setZoom(zoomed) {
    lightboxStage.classList.toggle("is-zoomed", zoomed);
    lightboxZoom.textContent = zoomed ? "Zoom out" : "Zoom in";
  }

  function openLightbox() {
    lastFocus = document.activeElement;
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    setZoom(false);
    closeLightbox.focus();
  }

  function hideLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = "";
    setZoom(false);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  themeToggle.addEventListener("click", function () {
    applyTheme(currentTheme() === "dark" ? "light" : "dark");
  });

  applyTheme(currentTheme());

  copyBtn.addEventListener("click", copyPortalLink);

  checkboxes.forEach(function (box) {
    box.addEventListener("change", updateProgress);
  });
  restoreSteps();

  openReport.addEventListener("click", openLightbox);
  zoomReport.addEventListener("click", openLightbox);
  closeLightbox.addEventListener("click", hideLightbox);
  lightboxZoom.addEventListener("click", function () {
    setZoom(!lightboxStage.classList.contains("is-zoomed"));
  });
  lightboxStage.addEventListener("click", function (event) {
    if (event.target.tagName === "IMG") {
      setZoom(!lightboxStage.classList.contains("is-zoomed"));
    }
  });

  Array.prototype.forEach.call(document.querySelectorAll("[data-close-lightbox]"), function (node) {
    node.addEventListener("click", hideLightbox);
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !lightbox.hidden) hideLightbox();
  });
})();
