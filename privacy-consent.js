(function () {
  "use strict";

  if (window.RecoveroraPrivacy) return;

  var STORAGE_KEY = "recoverora.optional-consent.v1";
  var analytics = window.RecoveroraConfig && window.RecoveroraConfig.analytics;
  var analyticsConfigured = analytics && analytics.enabled && /^G-[A-Z0-9]+$/.test(analytics.measurementId);
  var state = "unknown";
  var banner;
  var settingsOpen = false;
  var settingsTrigger;

  function hasBrowserPrivacySignal() {
    return (
      navigator.globalPrivacyControl === true ||
      navigator.doNotTrack === "1" ||
      window.doNotTrack === "1"
    );
  }

  function readStoredChoice() {
    try {
      var saved = window.localStorage.getItem(STORAGE_KEY);
      return saved === "granted" || saved === "denied" ? saved : "unknown";
    } catch (_error) {
      return "unknown";
    }
  }

  function writeStoredChoice(value) {
    try {
      window.localStorage.setItem(STORAGE_KEY, value);
    } catch (_error) {
      // Consent remains valid for this page if storage is unavailable.
    }
  }

  function optionalServicesAllowed() {
    return state === "granted" && !hasBrowserPrivacySignal();
  }

  function queueGoogleConsent(value) {
    window.dataLayer = window.dataLayer || [];
    (function () {
      window.dataLayer.push(arguments);
    })("consent", value === "default" ? "default" : "update", {
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
      analytics_storage: value === "granted" ? "granted" : "denied",
      functionality_storage: value === "granted" ? "granted" : "denied",
      personalization_storage: "denied",
      security_storage: "granted",
      wait_for_update: value === "default" ? 500 : undefined,
    });
  }

  function clearOptionalStorage() {
    try {
      document.cookie.split(";").forEach(function (cookie) {
        var name = cookie.split("=")[0].trim();
        if (name === "_ga" || name === "_gid" || name.startsWith("_ga_")) {
          document.cookie = name + "=; Max-Age=0; path=/; SameSite=Lax";
          document.cookie =
            name + "=; Max-Age=0; path=/; domain=" + window.location.hostname + "; SameSite=Lax";
        }
      });
    } catch (_error) {
      // Cookie cleanup is best-effort and must not block the page.
    }
  }

  function renderChoice() {
    if (!banner) return;

    banner.hidden = !settingsOpen && (!analyticsConfigured || state !== "unknown");
  }

  function setOptionalConsent(granted) {
    var wasAllowed = optionalServicesAllowed();
    state = granted && !hasBrowserPrivacySignal() ? "granted" : "denied";
    writeStoredChoice(state);
    queueGoogleConsent(state);
    if (state === "denied") clearOptionalStorage();
    settingsOpen = false;
    renderChoice();

    var trigger = settingsTrigger;
    settingsTrigger = undefined;
    if (trigger && trigger.isConnected) trigger.focus();

    document.dispatchEvent(
      new CustomEvent("recoverora:consent-change", {
        detail: { optionalServices: optionalServicesAllowed() },
      }),
    );

    // Third-party scripts cannot be reliably unloaded. Reload after consent
    // withdrawal so they are no longer present or able to send more requests.
    if (analyticsConfigured && wasAllowed && state === "denied" && window.gtag) {
      window.setTimeout(function () {
        window.location.reload();
      }, 50);
    }
  }

  function showSettings(trigger) {
    if (!banner) return;
    settingsOpen = true;
    settingsTrigger = trigger || document.activeElement;
    renderChoice();
    var rejectButton = banner.querySelector("[data-reject]");
    if (rejectButton) rejectButton.focus();
  }

  function mountControls() {
    if (document.getElementById("recoverora-privacy-banner")) return;

    banner = document.createElement("section");
    banner.id = "recoverora-privacy-banner";
    banner.className = "recoverora-privacy";
    banner.setAttribute("role", "dialog");
    banner.setAttribute("aria-label", "Privacy choices");
    banner.innerHTML =
      "<p><strong>Privacy choices</strong><br>" +
      (analyticsConfigured ? "Allow optional website analytics?" : "Website analytics are currently inactive. Choose your preference for when analytics is available.") +
      "</p>" +
      "<div class=\"recoverora-privacy-actions\">" +
      "<button type=\"button\" data-reject>Reject</button>" +
      "<button type=\"button\" data-accept>Allow</button>" +
      "<a href=\"./legal.html#privacy\">Privacy details</a>" +
      "</div>";
    document.body.appendChild(banner);

    banner.querySelector("[data-reject]").addEventListener("click", function () {
      setOptionalConsent(false);
    });
    banner.querySelector("[data-accept]").addEventListener("click", function () {
      setOptionalConsent(true);
    });

    document.addEventListener("click", function (event) {
      var target = event.target instanceof Element ? event.target : null;
      var trigger = target && target.closest("[data-recoverora-privacy-open]");
      if (!trigger) return;
      event.preventDefault();
      showSettings(trigger);
    });

    if (hasBrowserPrivacySignal()) {
      var message = banner.querySelector("p");
      message.innerHTML =
        "<strong>Privacy signal detected</strong><br>Optional services are off.";
      banner.querySelector("[data-accept]").hidden = true;
    }

    renderChoice();
  }

  state = hasBrowserPrivacySignal() ? "denied" : readStoredChoice();
  queueGoogleConsent("default");
  if (state === "granted") queueGoogleConsent("granted");
  if (state === "denied") clearOptionalStorage();

  window.RecoveroraPrivacy = {
    getState: function () {
      return state;
    },
    optionalServicesAllowed: optionalServicesAllowed,
    setOptionalConsent: setOptionalConsent,
    showSettings: showSettings,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountControls, { once: true });
  } else {
    mountControls();
  }
})();



