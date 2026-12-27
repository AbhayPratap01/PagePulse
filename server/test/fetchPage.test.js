import assert from "node:assert/strict";
import { createServer } from "node:http";
import { after, before, test } from "node:test";
import { auditPage } from "../services/auditPage.js";
import { fetchPage } from "../services/fetchPage.js";
import { createNetworkPolicy } from "../utils/networkPolicy.js";

const policy = createNetworkPolicy({ allowLoopback: true });
let server;
let base;

const html = (res, body) => res.writeHead(200, { "Content-Type": "text/html" }).end(body);
const redirect = (res, location) => res.writeHead(302, { Location: location }).end();

const PAGES = {
  "/": (res) => html(res, "<title>Test page</title><h1>Hi</h1>"),
  "/moved": (res) => redirect(res, "/"),
  "/loop": (res) => redirect(res, "/loop"),
  "/to-metadata": (res) => redirect(res, "http://169.254.169.254/latest/meta-data"),
  "/to-file": (res) => redirect(res, "file:///etc/passwd"),
  "/json": (res) => res.writeHead(200, { "Content-Type": "application/json" }).end("{}"),
  "/huge": (res) => html(res, "x".repeat(6 * 1024 * 1024)),
  "/slow": (res) => res.writeHead(200, { "Content-Type": "text/html" }).write("<h1>"),
};

before(async () => {
  server = createServer((req, res) => {
    const page = PAGES[req.url];
    if (page) page(res);
    else res.writeHead(404).end();
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => {
  server.closeAllConnections();
  server.close();
});

test("audits a page and reports where a redirect ended", async () => {
  const result = await auditPage(`${base}/moved`, { policy });
  assert.equal(result.success, true);
  assert.equal(result.status, 200);
  assert.equal(result.finalUrl, `${base}/`);
  assert.equal(result.title, "Test page");
  assert.equal(result.checks.length, 8);
  assert.equal("html" in result, false);
});

test("blocks redirects to private addresses and other protocols", async () => {
  await assert.rejects(fetchPage(`${base}/to-metadata`, { policy }), /Private or local/);
  await assert.rejects(fetchPage(`${base}/to-file`, { policy }), /could not be loaded|http and https/);
});

test("refuses a local address with the real policy", async () => {
  await assert.rejects(fetchPage("http://127.0.0.1/"), /Private or local/);
});

test("explains why a page cannot be audited", async () => {
  await assert.rejects(fetchPage(`${base}/missing`, { policy }), /HTTP 404/);
  await assert.rejects(fetchPage(`${base}/json`, { policy }), /not an HTML page/);
  await assert.rejects(fetchPage(`${base}/huge`, { policy }), /5 MB/);
  await assert.rejects(fetchPage(`${base}/loop`, { policy }), /too many times/);
  await assert.rejects(fetchPage(`${base}/slow`, { policy, timeoutMs: 200 }), /too long/);
});
