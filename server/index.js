import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import auditRoutes from "./routes/auditRoutes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json({ limit: "10kb" }));

app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "PagePulse API is running 🚀"
    });
});

const PORT = process.env.PORT || 5000;

app.use("/api", auditRoutes);

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});