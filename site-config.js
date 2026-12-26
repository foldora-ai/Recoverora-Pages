"use strict";

// Public configuration only. Credentials and payment verification stay server-side.
window.RecoveroraConfig = {
  price: { amount: 39.99, currency: "USD", billing: "one-time" },
  checkout: {
    enabled: true,
    provider: "gumroad",
    gumroad: { url: "https://computora.gumroad.com/l/recoverora" },
    paddle: { url: "", approvedHost: "" }
  },
  download: { enabled: false, url: "" },
  analytics: { enabled: false, measurementId: "" },
  production: { siteUrl: "https://recoverora.computoraai.com" }
};

