/** The user sent something we cannot accept. */
export class InvalidRequestError extends Error {
  status = 400;
}

/** The request was fine, but the target page could not be audited. */
export class PageUnavailableError extends Error {
  status = 422;
}
