import { initBotId } from "botid/client/core";

// Vercel BotID: adds an invisible proof-of-browser to these requests, which the routes check
// with checkBotId(). No CAPTCHA; real visitors never see it.
initBotId({
  protect: [
    { path: "/api/visit", method: "POST" },
    { path: "/api/stats/login", method: "POST" },
  ],
});
