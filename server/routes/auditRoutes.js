import express from "express";
import { rateLimit } from "express-rate-limit";
import { createAuditController } from "../controllers/auditController.js";

export function createAuditRoutes(auditPage) {
  const router = express.Router();

  // Each audit makes our server send a request, so nobody may use it to flood a website.
  const limiter = rateLimit({
    windowMs: 60_000,
    limit: 15,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: "Too many audits. Try again in a minute." },
  });

  router.post("/audit", limiter, createAuditController(auditPage));

  return router;
}
