"use strict";

// Public configuration only. Credentials and payment verification stay server-side.
window.RecoveroraConfig = {
  price: { amount: 49.99, currency: "USD", billing: "one-time" },
  checkout: {
    enabled: false,
    provider: "",
    gumroad: { url: "" },
    paddle: { url: "", approvedHost: "" }
  },
  download: { enabled: false, url: "" },
  analytics: { enabled: false, measurementId: "" },
  production: { siteUrl: "https://recoverora.computoraai.com" }
};

