import cors from "cors";
import express from "express";
import helmet from "helmet";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { createAuditRoutes } from "./routes/auditRoutes.js";
import { auditPage } from "./services/auditPage.js";

/** Builds the app without starting it, so tests can pass their own audit function. */
export function createApp({ audit = auditPage, trustProxy = false } = {}) {
  const app = express();

  // Behind a proxy, this gives the rate limiter the visitor's real IP address.
  if (trustProxy) app.set("trust proxy", 1);

  app.use(helmet());
  app.use(cors());
  app.use(express.json({ limit: "10kb" }));

  app.get("/", (req, res) => {
    res.json({ success: true, message: "PagePulse API is running" });
  });
  app.use("/api", createAuditRoutes(audit));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
