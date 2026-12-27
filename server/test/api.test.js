import assert from "node:assert/strict";
import { after, before, beforeEach, mock, test } from "node:test";
import { createApp } from "../app.js";
import { PageUnavailableError } from "../utils/errors.js";

let audit;
let server;
let base;

const post = (body, headers = { "Content-Type": "application/json" }) =>
  fetch(`${base}/api/audit`, { method: "POST", headers, body });

before(() => mock.method(console, "error", () => {}));

// A new app for each test also resets the rate limit.
beforeEach(async () => {
  server?.close();
  audit = async (url) => ({ success: true, url });
  server = createApp({ audit: (url) => audit(url) }).listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => server.close());

test("returns the audit", async () => {
  const response = await post(JSON.stringify({ url: "https://example.com" }));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { success: true, url: "https://example.com" });
});

test("uses a different status for bad input and unavailable pages", async () => {
  server.close();
  server = createApp().listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://127.0.0.1:${server.address().port}`;

  assert.equal((await post(JSON.stringify({ url: "http://localhost" }))).status, 400);
  assert.equal((await post(JSON.stringify({}))).status, 400);
  assert.equal((await post(undefined, {})).status, 400);
});

test("passes on the reason when a page is unavailable", async () => {
  audit = async () => {
    throw new PageUnavailableError("The website responded with HTTP 404.");
  };
  const response = await post("{}");
  assert.equal(response.status, 422);
  assert.equal((await response.json()).message, "The website responded with HTTP 404.");
});

test("answers broken requests with JSON", async () => {
  assert.equal((await post("{broken")).status, 400);
  assert.equal((await post(JSON.stringify({ url: "x".repeat(20_000) }))).status, 413);
  const missing = await fetch(`${base}/api/unknown`);
  assert.equal(missing.status, 404);
  assert.equal((await missing.json()).success, false);
});

test("hides the details of unexpected errors", async () => {
  audit = async () => {
    throw new Error("secret path /srv/app");
  };
  const response = await post("{}");
  assert.equal(response.status, 500);
  assert.equal((await response.text()).includes("secret"), false);
});

test("limits audits per visitor", async () => {
  for (let i = 0; i < 15; i++) assert.equal((await post("{}")).status, 200);
  assert.equal((await post("{}")).status, 429);
});
