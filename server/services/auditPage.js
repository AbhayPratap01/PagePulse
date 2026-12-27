import { fetchPage } from "./fetchPage.js";
import { parsePage } from "./parsePage.js";
import { runChecks } from "./runChecks.js";

/** The whole audit: download the page, read its facts, then judge them. */
export async function auditPage(url, options) {
  const { html, ...response } = await fetchPage(url, options);
  const facts = parsePage(html);
  const checks = runChecks({ ...response, ...facts });

  return { success: true, url, ...response, ...facts, checks };
}
