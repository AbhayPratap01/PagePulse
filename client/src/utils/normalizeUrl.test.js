import assert from "node:assert/strict";
import { test } from "node:test";
import { normalizeUrl } from "./normalizeUrl.js";

test("adds https when the protocol is missing", () => {
  assert.equal(normalizeUrl(" example.com/page "), "https://example.com/page");
});

test("keeps an existing protocol and empty input", () => {
  assert.equal(normalizeUrl("http://example.com"), "http://example.com");
  assert.equal(normalizeUrl("ftp://example.com"), "ftp://example.com");
  assert.equal(normalizeUrl("  "), "");
});
