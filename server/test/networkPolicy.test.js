import assert from "node:assert/strict";
import { test } from "node:test";
import { createNetworkPolicy, isPrivateAddress } from "../utils/networkPolicy.js";

const policy = createNetworkPolicy();

test("accepts public http and https URLs", () => {
  assert.equal(policy.checkUrl(" https://example.com/page ").hostname, "example.com");
  assert.equal(policy.checkUrl("http://8.8.8.8").hostname, "8.8.8.8");
});

test("rejects empty, malformed and unsupported URLs", () => {
  assert.throws(() => policy.checkUrl(""), /required/);
  assert.throws(() => policy.checkUrl(undefined), /required/);
  assert.throws(() => policy.checkUrl({ url: "x" }), /required/);
  assert.throws(() => policy.checkUrl("not a url"), /valid URL/);
  assert.throws(() => policy.checkUrl("file:///etc/passwd"), /http and https/);
  assert.throws(() => policy.checkUrl("https://user:pass@example.com"), /username or password/);
  assert.throws(() => policy.checkUrl("https://example.com:22"), /standard web ports/);
});

test("blocks local and private targets, including disguised ones", () => {
  const blocked = [
    "http://localhost", "http://localhost.", "http://app.localhost", "http://db.internal",
    "http://127.0.0.1", "http://2130706433", "http://0x7f.1", "http://10.1.2.3",
    "http://172.16.0.1", "http://192.168.0.1", "http://169.254.169.254/latest/meta-data",
    "http://100.64.0.1", "http://[::1]", "http://[::ffff:127.0.0.1]", "http://[fd00::1]",
    "http://[64:ff9b::7f00:1]", "http://[2002:7f00:1::]",
  ];
  for (const url of blocked) {
    assert.throws(() => policy.checkUrl(url), /Private or local/, url);
  }
});

test("tells public and private IP addresses apart", () => {
  assert.equal(isPrivateAddress("8.8.8.8"), false);
  assert.equal(isPrivateAddress("172.32.0.1"), false);
  assert.equal(isPrivateAddress("2606:4700:4700::1111"), false);
  assert.equal(isPrivateAddress("172.31.255.255"), true);
  assert.equal(isPrivateAddress("::ffff:10.0.0.1"), true);
  assert.equal(isPrivateAddress("not an ip"), true);
});

test("blocks a name that resolves to a private address", async () => {
  const error = await new Promise((resolve) => policy.lookup("localhost", {}, resolve));
  assert.match(error.message, /Private or local/);
});
