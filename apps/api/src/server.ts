import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import authRoutes from "./routes/auth.js";
import projectRoutes from "./routes/projects.js";
import jobRoutes from "./routes/jobs.js";

const app = express();
const PORT = process.env.API_PORT || 3001;

app.use(cors({
    origin: process.env.WEB_URL || "http://localhost:5173",
    credentials: true,
}));
app.use(express.json({ limit: "10mb" }));
app.use(cookieParser());

app.get("/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/jobs", jobRoutes);

app.use((_req, res) => {
    res.status(404).json({ success: false, error: "Not found" });
});

app.listen(PORT, () => {
    console.log(`🚀 Crunti API running on http://localhost:${PORT}`);
});

export default app;