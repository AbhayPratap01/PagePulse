// Common guidelines, not search engine rules: long text is usually cut off in results.
const TITLE_LENGTH = { min: 15, max: 60 };
const DESCRIPTION_LENGTH = { min: 50, max: 160 };

const pass = (message) => ({ status: "pass", message });
const warn = (message, fix) => ({ status: "warn", message, fix });
const fail = (message, fix) => ({ status: "fail", message, fix });

function checkLength(name, text, { min, max }) {
  if (!text) return fail(`The page has no ${name}.`, `Add a ${name} that says what the page offers.`);
  const length = text.length;

  if (length < min) {
    return warn(`The ${name} is short (${length} characters).`, `Aim for ${min} to ${max} characters.`);
  }
  if (length > max) {
    return warn(
      `The ${name} is long (${length} characters) and may be cut off in search results.`,
      `Aim for ${min} to ${max} characters.`
    );
  }
  return pass(`The ${name} has a good length (${length} characters).`);
}

/** To add a check, add an entry here. The client shows whatever is returned. */
const CHECKS = [
  {
    name: "HTTPS",
    run: ({ finalUrl }) =>
      finalUrl.startsWith("https:")
        ? pass("The page is served over HTTPS.")
        : fail("The page is not served over HTTPS.", "Install a certificate and redirect HTTP to HTTPS."),
  },
  {
    name: "Search visibility",
    run: ({ noindex }) =>
      noindex
        ? warn(
            "The page asks search engines not to list it.",
            "Remove the noindex rule if the page should appear in search."
          )
        : pass("No robots meta tag hides the page from search engines."),
  },
  { name: "Page title", run: ({ title }) => checkLength("title", title, TITLE_LENGTH) },
  {
    name: "Meta description",
    run: ({ metaDescription }) =>
      checkLength("meta description", metaDescription, DESCRIPTION_LENGTH),
  },
  {
    name: "Main heading",
    run: ({ h1Count }) => {
      if (h1Count === 1) return pass("The page has one H1 heading.");
      if (h1Count === 0) {
        return fail("The page has no H1 heading.", "Add one H1 that describes the page.");
      }
      return warn(`The page has ${h1Count} H1 headings.`, "Keep one main H1 and use H2 for sections.");
    },
  },
  {
    name: "Image descriptions",
    run: ({ totalImages, missingAltImages }) => {
      if (totalImages === 0) return pass("The page has no images to describe.");
      if (missingAltImages === 0) return pass(`All ${totalImages} images have an alt attribute.`);
      return fail(
        `${missingAltImages} of ${totalImages} images have no alt attribute.`,
        'Describe each image in its alt text, or use alt="" if it is only decorative.'
      );
    },
  },
  {
    name: "Mobile viewport",
    run: ({ hasViewport }) =>
      hasViewport
        ? pass("The page sets a mobile viewport.")
        : fail(
            "The page has no viewport tag, so phones may show it zoomed out.",
            'Add <meta name="viewport" content="width=device-width, initial-scale=1">.'
          ),
  },
  {
    name: "Page language",
    run: ({ language }) =>
      language
        ? pass(`The page language is set to "${language}".`)
        : warn(
            "The page language is not set.",
            'Add a lang attribute, such as <html lang="en">, so screen readers pronounce it correctly.'
          ),
  },
];

export function runChecks(page) {
  return CHECKS.map(({ name, run }) => ({ name, ...run(page) }));
}
