/*!
 * Recoverly / Smart live — embeddable live chat loader.
 *
 * Usage (paste before the closing </head> tag of the connected website):
 *   <script src="https://YOUR-CHAT-HOST/embed.js" data-site="rc_live_xxxxxxxxxxxxxxxxxxxxxxxx" async></script>
 *
 * The script injects a small transparent iframe that hosts the chat widget, resizes it between
 * the launcher bubble and the open panel, and keeps it informed about SPA navigations.
 */
(function () {
  "use strict";

  if (window.__rcwEmbedLoaded) return;
  window.__rcwEmbedLoaded = true;

  var KEY_RE = /^rc_live_[a-z0-9]{16,64}$/;
  var Z_INDEX = 2147483000;
  var MARGIN = 16;
  var MOBILE_MARGIN = 8;
  var MOBILE_BREAKPOINT = 640;
  var PANEL_W = 404;
  var PANEL_H = 680;
  var LAUNCHER_BOX = 88;
  var LAUNCHER_TEXT_W = 300;

  function findScript() {
    if (document.currentScript) return document.currentScript;
    var list = document.getElementsByTagName("script");
    for (var i = list.length - 1; i >= 0; i -= 1) {
      if (list[i].src && list[i].src.indexOf("/embed.js") !== -1) return list[i];
    }
    return null;
  }

  var script = findScript();
  if (!script) return;

  var siteKey = (script.getAttribute("data-site") || "").trim();
  if (!KEY_RE.test(siteKey)) {
    if (window.console && console.warn) {
      console.warn("[Live chat] Missing or invalid data-site key on the embed script.");
    }
    return;
  }

  var appOrigin = "";
  try {
    appOrigin = new URL(script.src, window.location.href).origin;
  } catch (e) {
    return;
  }

  var state = { open: false, position: "right", text: false, dead: false };
  var iframe = null;
  var lastHref = "";
  var navTimer = null;

  function hostPath() {
    return (window.location.pathname || "/") + (window.location.search || "") + (window.location.hash || "");
  }

  function buildSrc() {
    var q = [
      "page=" + encodeURIComponent(hostPath()),
      "title=" + encodeURIComponent((document.title || "").slice(0, 200)),
      "referrer=" + encodeURIComponent((document.referrer || "").slice(0, 500)),
    ];
    return appOrigin + "/embed/" + encodeURIComponent(siteKey) + "?" + q.join("&");
  }

  function layout() {
    if (!iframe || state.dead) return;
    var vw = window.innerWidth || document.documentElement.clientWidth || 1024;
    var vh = window.innerHeight || document.documentElement.clientHeight || 768;
    var w;
    var h;
    var bottom;
    var side;

    if (state.open) {
      var m = vw < MOBILE_BREAKPOINT ? MOBILE_MARGIN : MARGIN;
      w = Math.max(280, Math.min(PANEL_W, vw - m * 2));
      h = Math.max(360, Math.min(PANEL_H, vh - m * 2));
      bottom = m;
      side = m;
    } else {
      w = state.text ? LAUNCHER_TEXT_W : LAUNCHER_BOX;
      h = LAUNCHER_BOX;
      bottom = MARGIN;
      side = MARGIN;
    }

    iframe.style.width = w + "px";
    iframe.style.height = h + "px";
    iframe.style.bottom = bottom + "px";
    if (state.position === "left") {
      iframe.style.left = side + "px";
      iframe.style.right = "auto";
    } else {
      iframe.style.right = side + "px";
      iframe.style.left = "auto";
    }
  }

  function sendNav() {
    if (!iframe || !iframe.contentWindow) return;
    try {
      iframe.contentWindow.postMessage(
        { source: "recoverly-chat-host", type: "navigate", page: hostPath(), title: (document.title || "").slice(0, 200) },
        appOrigin
      );
    } catch (e) {
      /* ignore */
    }
  }

  function sendControl(type) {
    if (!iframe || !iframe.contentWindow) return;
    try {
      iframe.contentWindow.postMessage({ source: "recoverly-chat-host", type: type }, appOrigin);
    } catch (e) {
      /* ignore */
    }
  }

  function destroy() {
    state.dead = true;
    if (navTimer) {
      clearInterval(navTimer);
      navTimer = null;
    }
    if (iframe && iframe.parentNode) iframe.parentNode.removeChild(iframe);
    iframe = null;
  }

  function mount() {
    if (iframe) return;
    iframe = document.createElement("iframe");
    iframe.id = "recoverly-chat-frame";
    iframe.title = "Live chat";
    iframe.setAttribute("allowtransparency", "true");
    iframe.setAttribute("frameborder", "0");
    iframe.setAttribute("scrolling", "no");
    iframe.setAttribute("aria-label", "Live chat");
    iframe.style.cssText = [
      "position:fixed",
      "border:0",
      "margin:0",
      "padding:0",
      "background:transparent",
      "color-scheme:normal",
      "z-index:" + Z_INDEX,
      "transition:width .22s cubic-bezier(.22,1,.36,1),height .22s cubic-bezier(.22,1,.36,1),bottom .22s ease,right .22s ease,left .22s ease",
      "width:" + LAUNCHER_BOX + "px",
      "height:" + LAUNCHER_BOX + "px",
      "bottom:" + MARGIN + "px",
      "right:" + MARGIN + "px",
    ].join(";");
    iframe.src = buildSrc();
    iframe.addEventListener("load", function () {
      sendNav();
    });
    document.body.appendChild(iframe);
    layout();
  }

  window.addEventListener("message", function (event) {
    if (!iframe || event.source !== iframe.contentWindow) return;
    var data = event.data;
    if (!data || data.source !== "recoverly-chat") return;
    if (data.type === "unavailable") {
      destroy();
      return;
    }
    if (data.type === "state") {
      state.open = !!data.open;
      state.position = data.position === "left" ? "left" : "right";
      state.text = !!data.launcherText;
      layout();
    }
  });

  window.addEventListener("resize", layout);
  window.addEventListener("orientationchange", layout);

  // SPA navigation tracking (pushState / replaceState / back-forward).
  lastHref = window.location.href;
  navTimer = setInterval(function () {
    if (state.dead) return;
    if (window.location.href !== lastHref) {
      lastHref = window.location.href;
      sendNav();
    }
  }, 400);
  window.addEventListener("popstate", sendNav);
  window.addEventListener("hashchange", sendNav);

  // Small public API for host pages: RecoverlyChat.open() / .close() / .toggle().
  window.RecoverlyChat = {
    open: function () {
      sendControl("open");
    },
    close: function () {
      sendControl("close");
    },
    toggle: function () {
      sendControl(state.open ? "close" : "open");
    },
    isOpen: function () {
      return state.open;
    },
    siteKey: siteKey,
  };

  if (document.body) mount();
  else document.addEventListener("DOMContentLoaded", mount);
})();
