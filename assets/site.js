/* DeepSeek Flow site interactions. No dependencies. */
(function () {
  "use strict";

  var root = document.documentElement;
  var $$ = function (selector, context) {
    return Array.prototype.slice.call((context || document).querySelectorAll(selector));
  };
  var $ = function (selector, context) {
    return (context || document).querySelector(selector);
  };

  var META = {
    zh: {
      title: "DeepSeek Flow — 把流程画出来，让结果自己变好",
      description:
        "DeepSeek Flow 是 DeepSeek Harness 的可视化工作流插件。一句话生成工作流，工作流就是真正的 DSF Skill；常驻 Skill 接管 Skill Creator；flow_progress 实时点亮每一步，内置 RSI 用基准门让结果持续变好。",
    },
    en: {
      title: "DeepSeek Flow — Draw the workflow. Let results improve themselves.",
      description:
        "DeepSeek Flow is a visual workflow plugin for DeepSeek Harness. One sentence builds a workflow; every workflow is a real DSF Skill; resident mode takes over Skill Creator; flow_progress lights up each step live while built-in RSI keeps outcomes improving.",
    },
  };

  var state = {
    lang: root.dataset.lang === "en" ? "en" : "zh",
    theme: root.dataset.theme === "light" ? "light" : "dark",
    profile: "desktop",
  };

  try {
    var savedProfile = localStorage.getItem("dsf-profile");
    if (savedProfile === "web" || savedProfile === "desktop") state.profile = savedProfile;
  } catch (e) {}

  /* ── language ─────────────────────────────────────────────── */

  function applyLanguage() {
    root.dataset.lang = state.lang;
    root.lang = state.lang === "en" ? "en" : "zh-CN";

    var meta = META[state.lang];
    document.title = meta.title;
    var desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute("content", meta.description);

    $$("[data-set-lang]").forEach(function (button) {
      var active = button.dataset.setLang === state.lang;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });

    $$("[data-aria-zh]").forEach(function (el) {
      el.setAttribute("aria-label", state.lang === "en" ? el.dataset.ariaEn : el.dataset.ariaZh);
    });

    var themeToggle = $("#theme-toggle");
    if (themeToggle) {
      themeToggle.setAttribute(
        "aria-label",
        state.lang === "en" ? "Toggle theme" : "切换主题"
      );
    }

    var navToggle = $("#nav-toggle");
    if (navToggle) {
      var open = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute(
        "aria-label",
        state.lang === "en" ? (open ? "Close menu" : "Open menu") : (open ? "关闭菜单" : "打开菜单")
      );
    }
  }

  $$("[data-set-lang]").forEach(function (button) {
    button.addEventListener("click", function () {
      state.lang = button.dataset.setLang === "en" ? "en" : "zh";
      try {
        localStorage.setItem("dsf-lang", state.lang);
      } catch (e) {}
      applyLanguage();
    });
  });

  /* ── theme ────────────────────────────────────────────────── */

  var themeMeta = document.querySelector('meta[name="theme-color"]');

  function applyTheme() {
    root.dataset.theme = state.theme;
    if (themeMeta) themeMeta.setAttribute("content", state.theme === "light" ? "#f3eee4" : "#0c0a09");
    var themeToggle = $("#theme-toggle");
    if (themeToggle) {
      themeToggle.setAttribute(
        "aria-label",
        state.lang === "en" ? "Toggle theme" : "切换主题"
      );
    }
  }

  var themeToggleButton = $("#theme-toggle");
  if (themeToggleButton) {
    themeToggleButton.addEventListener("click", function () {
      state.theme = root.dataset.theme === "light" ? "dark" : "light";
      try {
        localStorage.setItem("dsf-theme", state.theme);
      } catch (e) {}
      applyTheme();
    });
  }

  /* ── install profile & copy ───────────────────────────────── */

  function applyProfile() {
    var command = 'dsh plugin --profile ' + state.profile + ' add "github:kanghelyu/dsh-deepseek-flow#main"';
    $$(".command-text").forEach(function (el) {
      el.textContent = command;
    });
    $$(".profile-btn").forEach(function (button) {
      var active = button.dataset.profile === state.profile;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  $$(".profile-btn").forEach(function (button) {
    button.addEventListener("click", function () {
      state.profile = button.dataset.profile === "web" ? "web" : "desktop";
      try {
        localStorage.setItem("dsf-profile", state.profile);
      } catch (e) {}
      applyProfile();
    });
  });

  function fallbackCopy(text) {
    try {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.top = "-1000px";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      var ok = document.execCommand("copy");
      document.body.removeChild(area);
      return ok;
    } catch (e) {
      return false;
    }
  }

  function copyFeedback(button, ok) {
    var previous = button._copyTimer;
    if (previous) window.clearTimeout(previous);
    button.classList.remove("is-copied");
    if (!ok) {
      button.dataset.copied = state.lang === "en" ? "Select & copy" : "请手动复制";
      return;
    }
    button.dataset.copied = state.lang === "en" ? "Copied" : "已复制";
    /* force restart of the copied state transition */
    void button.offsetWidth;
    button.classList.add("is-copied");
    button._copyTimer = window.setTimeout(function () {
      button.classList.remove("is-copied");
    }, 1800);
  }

  $$(".copy-btn").forEach(function (button) {
    button.addEventListener("click", function () {
      var row = button.closest(".command-row");
      var textEl = row ? $(".command-text", row) : null;
      var text = textEl ? textEl.textContent.trim() : "";
      if (!text) return;

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(
          function () { copyFeedback(button, true); },
          function () { copyFeedback(button, fallbackCopy(text)); }
        );
      } else {
        copyFeedback(button, fallbackCopy(text));
      }
    });
  });

  /* ── header, scroll progress & mobile nav ─────────────────── */

  var header = $("#site-header");
  var progress = $("#scroll-progress");
  var ticking = false;

  function updateScroll() {
    ticking = false;
    var y = window.scrollY || window.pageYOffset || 0;
    if (header) header.classList.toggle("is-scrolled", y > 8);
    if (progress) {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var pct = max > 0 ? Math.min(100, Math.max(0, (y / max) * 100)) : 0;
      progress.style.width = pct.toFixed(2) + "%";
    }
  }

  window.addEventListener("scroll", function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateScroll);
    }
  }, { passive: true });
  window.addEventListener("resize", updateScroll, { passive: true });

  var navToggle = $("#nav-toggle");
  var siteNav = $("#site-nav");

  function setNav(open) {
    if (!navToggle || !siteNav) return;
    siteNav.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    navToggle.setAttribute(
      "aria-label",
      state.lang === "en" ? (open ? "Close menu" : "Open menu") : (open ? "关闭菜单" : "打开菜单")
    );
  }

  if (navToggle && siteNav) {
    navToggle.addEventListener("click", function () {
      setNav(!siteNav.classList.contains("is-open"));
    });
    $$("a", siteNav).forEach(function (link) {
      link.addEventListener("click", function () {
        setNav(false);
      });
    });
    document.addEventListener("click", function (event) {
      if (!siteNav.classList.contains("is-open")) return;
      if (siteNav.contains(event.target) || navToggle.contains(event.target)) return;
      setNav(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && siteNav.classList.contains("is-open")) setNav(false);
    });
  }

  /* ── reveal animations ────────────────────────────────────── */

  var revealEls = $$("[data-reveal]");
  var reduceMotion = false;
  try {
    reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch (e) {}

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ── demo clips: play only while on screen ────────────────── */

  var clips = $$("video[data-autoplay]");
  if (clips.length) {
    if (reduceMotion || !("IntersectionObserver" in window)) {
      clips.forEach(function (video) {
        video.controls = true;
        video.removeAttribute("data-autoplay");
      });
    } else {
      clips.forEach(function (video) {
        video.muted = true;
        video.addEventListener("click", function () {
          if (video.paused) {
            var p = video.play();
            if (p && p.catch) p.catch(function () {});
          } else {
            video.pause();
          }
        });
      });
      var videoObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          var video = entry.target;
          if (entry.isIntersecting) {
            var p = video.play();
            if (p && p.catch) p.catch(function () {});
          } else {
            video.pause();
          }
        });
      }, { threshold: 0.3 });
      clips.forEach(function (video) { videoObserver.observe(video); });
    }
  }

  /* ── full film dialog ─────────────────────────────────────── */

  var dialog = $("#film-dialog");
  var filmVideo = $("#film-video");
  var filmSource = filmVideo ? $("source", filmVideo) : null;
  var closeButton = $("#film-close");

  function openFilm() {
    if (!dialog || !filmVideo || !filmSource) return;
    if (!filmSource.getAttribute("src")) {
      filmSource.setAttribute("src", filmSource.dataset.src || "");
      filmVideo.load();
    }
    if (typeof dialog.showModal === "function") {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
    document.body.classList.add("dialog-open");
    var playPromise = filmVideo.play();
    if (playPromise && playPromise.catch) playPromise.catch(function () {});
  }

  function closeFilm() {
    if (!dialog) return;
    if (typeof dialog.close === "function" && dialog.open) dialog.close();
    else dialog.removeAttribute("open");
    if (filmVideo) filmVideo.pause();
    document.body.classList.remove("dialog-open");
  }

  $$("[data-open-film]").forEach(function (button) {
    button.addEventListener("click", openFilm);
  });
  if (closeButton) closeButton.addEventListener("click", closeFilm);
  if (dialog) {
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) closeFilm();
    });
    dialog.addEventListener("close", function () {
      if (filmVideo) filmVideo.pause();
      document.body.classList.remove("dialog-open");
    });
    dialog.addEventListener("cancel", function () {
      document.body.classList.remove("dialog-open");
    });
  }

  /* ── init ─────────────────────────────────────────────────── */

  root.classList.add("js");
  applyLanguage();
  applyTheme();
  applyProfile();
  updateScroll();
})();
