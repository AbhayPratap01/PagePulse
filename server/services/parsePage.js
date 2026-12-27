import { Parser } from "htmlparser2";
import { PageUnavailableError } from "../utils/errors.js";

// Real pages are rarely nested more than 100 deep. Parsing time grows quickly with depth.
const MAX_DEPTH = 1000;

// Tags that end a word. Inline tags such as <b> do not: "un<b>break</b>able" is one word.
const BLOCK_TAGS = new Set(
  ("address article aside blockquote br button dd div dl dt fieldset figcaption figure footer " +
    "form h1 h2 h3 h4 h5 h6 header hr li main nav ol option p pre section table td th tr ul").split(" ")
);

// Tags whose content visitors do not see as page content.
const HIDDEN_TAGS = new Set(["script", "style", "noscript", "template", "svg", "title"]);

/**
 * Reads the facts we need from an HTML document. It makes no judgements.
 *
 * It handles tags one by one, without building a page tree, and stops at MAX_DEPTH.
 * Otherwise a small hostile page with endless nested tags could freeze the server.
 */
export function parsePage(html) {
  const meta = new Map();
  const facts = { language: null, h1Count: 0, totalImages: 0, missingAltImages: 0 };
  let title = null;
  let readingTitle = false;
  let hiddenTag = null;
  let hiddenDepth = 0;
  let text = "";
  let depth = 0;

  const parser = new Parser({
    onopentag(name, attributes) {
      depth += 1;
      if (depth > MAX_DEPTH) {
        throw new PageUnavailableError("The page's HTML is nested too deeply to audit.");
      }

      if (hiddenTag) {
        if (name === hiddenTag) hiddenDepth += 1;
        return;
      }

      if (HIDDEN_TAGS.has(name)) {
        hiddenTag = name;
        hiddenDepth = 1;
        // The first title wins. Titles inside SVG icons never get here.
        if (name === "title" && title === null) {
          title = "";
          readingTitle = true;
        }
        return;
      }

      if (BLOCK_TAGS.has(name)) text += " ";

      if (name === "html") facts.language ??= attributes.lang?.trim() || null;
      if (name === "h1") facts.h1Count += 1;
      if (name === "img") {
        facts.totalImages += 1;
        // alt="" is correct for decorative images. Only a missing attribute is a problem.
        if (attributes.alt === undefined) facts.missingAltImages += 1;
      }
      if (name === "meta" && attributes.name) {
        const key = attributes.name.trim().toLowerCase();
        if (!meta.has(key)) meta.set(key, attributes.content?.trim() || null);
      }
    },

    ontext(chunk) {
      if (readingTitle) title += chunk;
      else if (!hiddenTag) text += chunk;
    },

    onclosetag(name) {
      depth -= 1;

      if (hiddenTag) {
        if (name === hiddenTag) hiddenDepth -= 1;
        if (hiddenDepth === 0) {
          hiddenTag = null;
          readingTitle = false;
        }
        return;
      }

      if (BLOCK_TAGS.has(name)) text += " ";
    },
  });

  parser.end(html);

  return {
    title: title?.replace(/\s+/g, " ").trim() || null,
    metaDescription: meta.get("description") ?? null,
    hasViewport: Boolean(meta.get("viewport")),
    noindex: /\b(noindex|none)\b/i.test(meta.get("robots") ?? ""),
    ...facts,
    wordCount: text.split(/\s+/).filter(Boolean).length,
  };
}
