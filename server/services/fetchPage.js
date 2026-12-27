import http from "node:http";
import https from "node:https";
import axios from "axios";
import { InvalidRequestError, PageUnavailableError } from "../utils/errors.js";
import { createNetworkPolicy } from "../utils/networkPolicy.js";

const MAX_BYTES = 5 * 1024 * 1024;

const NETWORK_ERRORS = {
  ENOTFOUND: "This website could not be found. Check the address.",
  EAI_AGAIN: "This website could not be found. Check the address.",
  ECONNREFUSED: "The website refused the connection.",
  ECONNRESET: "The website closed the connection.",
  ERR_FR_TOO_MANY_REDIRECTS: "The page redirects too many times.",
};

/** Downloads one HTML page within strict limits. Returns its HTML and response details. */
export async function fetchPage(
  input,
  { policy = createNetworkPolicy(), timeoutMs = 10_000 } = {}
) {
  const url = policy.checkUrl(input);
  const startedAt = performance.now();

  try {
    const response = await axios.get(url.href, {
      // Covers the whole request, so a server cannot hold it open by replying slowly.
      signal: AbortSignal.timeout(timeoutMs),
      maxRedirects: 5,
      maxContentLength: MAX_BYTES,
      responseType: "text",
      proxy: false,
      httpAgent: new http.Agent({ lookup: policy.lookup }),
      httpsAgent: new https.Agent({ lookup: policy.lookup }),
      beforeRedirect: (options) => policy.checkUrl(options.href),
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; PagePulse/1.0; +https://github.com/AbhayPratap01/PagePulse)",
        Accept: "text/html,application/xhtml+xml",
        "Accept-Language": "en-US,en;q=0.9",
      },
    });

    if (!/text\/html|application\/xhtml\+xml/i.test(response.headers["content-type"] ?? "")) {
      throw new PageUnavailableError("This URL is not an HTML page.");
    }

    return {
      html: response.data,
      status: response.status,
      finalUrl: response.request?.res?.responseUrl ?? url.href,
      responseTime: Math.round(performance.now() - startedAt),
    };
  } catch (error) {
    throw toUserError(error);
  }
}

function toUserError(error) {
  // Our own errors can arrive wrapped by axios.
  for (let current = error; current; current = current.cause) {
    if (current instanceof InvalidRequestError || current instanceof PageUnavailableError) {
      return current;
    }
  }

  if (error.code === "ERR_CANCELED" || error.code === "ETIMEDOUT") {
    return new PageUnavailableError("The website took too long to respond.");
  }
  if (/maxContentLength/.test(error.message)) {
    return new PageUnavailableError("The page is larger than the 5 MB limit.");
  }
  if (error.response) {
    return new PageUnavailableError(`The website responded with HTTP ${error.response.status}.`);
  }

  return new PageUnavailableError(
    NETWORK_ERRORS[error.code] ?? "The page could not be loaded.",
    { cause: error }
  );
}
