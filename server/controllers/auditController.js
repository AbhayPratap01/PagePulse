/** Errors go to the shared error handler: Express 5 forwards rejected promises. */
export function createAuditController(auditPage) {
  return async (req, res) => {
    res.json(await auditPage(req.body?.url));
  };
}
