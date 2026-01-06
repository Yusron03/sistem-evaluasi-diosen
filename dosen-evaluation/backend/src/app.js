import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { pingDb } from "./db.js";

import authRoutes from "./routes/auth.routes.js";
import publicRoutes from "./routes/public.routes.js";
import evaluationRoutes from "./routes/evaluation.routes.js";
import adminRoutes from "./routes/admin.routes.js";

dotenv.config();

const app = express();
app.use(express.json({ limit: "2mb" }));

const corsOrigin = process.env.CORS_ORIGIN || "http://localhost:5173";
app.use(cors({ origin: corsOrigin, credentials: true }));

app.get("/api/health", async (req, res) => {
  try {
    await pingDb();
    return res.json({ ok: true, db: "connected" });
  } catch (e) {
    return res.status(500).json({ ok: false, db: "error", error: e?.message });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/public", publicRoutes);
app.use("/api/evaluations", evaluationRoutes);
app.use("/api/admin", adminRoutes);

app.use((req, res) => res.status(404).json({ message: "Endpoint tidak ditemukan." }));

export default app;
