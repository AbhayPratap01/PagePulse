import { test } from "node:test";
import assert from "node:assert/strict";
import { parseHtml } from "../services/auditService.js";
import { isPrivateAddress, validateUrl } from "../utils/validateUrl.js";

test("parses title, meta description, headings and images", () => {
    const html = `<html><head><title> My Page </title>
        <meta name="description" content="A test page"></head>
        <body>
        <h1>One</h1> <h1>Two</h1>
        <img src="a.png" alt="A"><img src="b.png" alt=""><img src="c.png">
        <p>hello brave new world</p>
        <script>var notCounted = "lots of words here";</script></body></html>`;
    const r = parseHtml(html);
    assert.equal(r.title, "My Page");
    assert.equal(r.metaDescription, "A test page");
    assert.equal(r.h1Count, 2);
    assert.equal(r.totalImages, 3);
    assert.equal(r.missingAltImages, 1, 'alt="" is valid for decorative images');
    assert.equal(r.wordCount, 6, "script contents are not counted");
});

test("missing title and description are reported", () => {
    const r = parseHtml("<html><body></body></html>");
    assert.equal(r.title, "Not Available");
    assert.equal(r.metaDescription, "Not Available");
    assert.equal(r.wordCount, 0);
});

test("rejects empty, malformed and non-http URLs", () => {
    assert.throws(() => validateUrl(""), /required/);
    assert.throws(() => validateUrl("not a url"), /Invalid URL/);
    assert.throws(() => validateUrl("file:///etc/passwd"), /http and https/);
    assert.equal(validateUrl("https://example.com").hostname, "example.com");
});

test("blocks local and private targets (SSRF)", () => {
    for (const u of ["http://localhost:5000", "http://127.0.0.1", "http://169.254.169.254/", "http://[::1]/", "http://10.1.2.3", "http://192.168.0.1"]) {
        assert.throws(() => validateUrl(u), /Private or local/, u);
    }
    assert.equal(isPrivateAddress("8.8.8.8"), false);
    assert.equal(isPrivateAddress("::ffff:10.0.0.1"), true);
});
