export function notFoundHandler(req, res) {
  res.status(404).json({ success: false, message: "Route not found." });
}

// Express recognises an error handler by its four parameters.
export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ success: false, message: "Request body is not valid JSON." });
  }
  if (error.type === "entity.too.large") {
    return res.status(413).json({ success: false, message: "Request body is too large." });
  }
  if (error.status === 400 || error.status === 422) {
    return res.status(error.status).json({ success: false, message: error.message });
  }

  // Unexpected: keep the details in the log, not in the response.
  console.error(error);
  res.status(500).json({ success: false, message: "Something went wrong on the server." });
}
