import assert from "node:assert/strict";
import { test } from "node:test";
import { parsePage } from "../services/parsePage.js";
import { runChecks } from "../services/runChecks.js";

const GOOD_PAGE = `<!doctype html><html lang="en"><head>
  <title>PagePulse: check any web page</title>
  <meta name="Description" content="Check the title, description, headings and images of any page in seconds.">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  </head><body><h1>Hello</h1><img src="a.png" alt="A"><img src="b.png" alt=""></body></html>`;

const check = (html, name, finalUrl = "https://example.com/") =>
  runChecks({ ...parsePage(html), finalUrl }).find((item) => item.name === name);

test("reads the facts of a page", () => {
  const page = parsePage(GOOD_PAGE);
  assert.equal(page.title, "PagePulse: check any web page");
  assert.match(page.metaDescription, /^Check the title/);
  assert.equal(page.language, "en");
  assert.equal(page.h1Count, 1);
  assert.equal(page.totalImages, 2);
  assert.equal(page.missingAltImages, 0, 'alt="" is valid for decorative images');
});

test("reports missing values as null", () => {
  const page = parsePage("");
  assert.equal(page.title, null);
  assert.equal(page.metaDescription, null);
  assert.equal(page.language, null);
  assert.equal(page.wordCount, 0);
});

test("ignores titles inside SVG icons", () => {
  const page = parsePage(
    "<head><title>Real title</title></head><body><svg><title>Menu icon</title></svg></body>"
  );
  assert.equal(page.title, "Real title");
  assert.equal(page.wordCount, 0);
});

test("counts words correctly when tags have no space between them", () => {
  const words = (body) => parsePage(`<body>${body}</body>`).wordCount;
  assert.equal(words("<h1>One</h1><p>two three</p><ul><li>four</li><li>five</li></ul>"), 5);
  assert.equal(words("one<br>two"), 2);
  assert.equal(words("<p>un<b>break</b>able</p>"), 1, "inline tags do not split a word");
  assert.equal(words("<p>shown</p><script>var not = 'counted'</script>"), 1);
});

test("reads messy but common HTML", () => {
  const page = parsePage(
    "<HTML LANG='en'><TITLE>Fish &amp; Chips</TITLE><noscript><img src=x></noscript>" +
      "<svg viewBox='0 0 1 1'/><IMG SRC=a><p>one<p>two<!-- hidden -->"
  );
  assert.equal(page.title, "Fish & Chips");
  assert.equal(page.language, "en");
  assert.equal(page.totalImages, 1);
  assert.equal(page.wordCount, 2);
});

test("refuses endless nesting quickly but accepts long flat pages", { timeout: 5000 }, () => {
  assert.throws(() => parsePage("<div>".repeat(1_000_000)), /nested too deeply/);
  assert.equal(parsePage("<p>word</p><img alt=''><br>".repeat(100_000)).wordCount, 100_000);
});

test("a good page passes every check", () => {
  const checks = runChecks({ ...parsePage(GOOD_PAGE), finalUrl: "https://example.com/" });
  assert.equal(checks.length, 8);
  assert.deepEqual(checks.filter(({ status }) => status !== "pass"), []);
});

test("every problem comes with a fix", () => {
  const checks = runChecks({
    ...parsePage('<img src="a.png"><img src="b.png" alt="B">'),
    finalUrl: "http://example.com/",
  });
  const problems = checks.filter(({ status }) => status !== "pass");
  assert.equal(problems.length, 7);
  assert.ok(problems.every(({ fix }) => fix));
  assert.equal(
    checks.find(({ name }) => name === "Image descriptions").message,
    "1 of 2 images have no alt attribute."
  );
});

test("warns about long titles, extra headings and hidden pages", () => {
  assert.equal(check(`<title>${"a".repeat(61)}</title>`, "Page title").status, "warn");
  assert.equal(check("<h1>A</h1><h1>B</h1>", "Main heading").status, "warn");
  assert.equal(
    check('<meta name="robots" content="NOINDEX, nofollow">', "Search visibility").status,
    "warn"
  );
});
