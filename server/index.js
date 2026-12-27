import "dotenv/config";
import { createApp } from "./app.js";

const port = process.env.PORT || 5000;

// Render sets RENDER=true and puts one proxy in front of the app.
const trustProxy = process.env.RENDER === "true" || process.env.TRUST_PROXY === "true";

createApp({ trustProxy }).listen(port, (error) => {
  if (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
  console.log(`PagePulse API running on http://localhost:${port}`);
});
