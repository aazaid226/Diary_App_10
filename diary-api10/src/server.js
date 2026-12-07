import "dotenv/config";
import express from "express";
import cors from "cors";
import db from "./db.js";
import authRouter from "./auth.js";
import diariesRouter from "./diaries.js";

if (!process.env.JWT_SECRET) {
  console.error("Fatal: JWT_SECRET belum diatur pada .env");
  process.exit(1);
}

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(cors());
app.use(express.json());

app.get("/health", async (_req, res) => {
  try {
    await db.execute("SELECT 1");
    return res.status(200).json({ status: "ok", db: "connected" });
  } catch {
    return res.status(500).json({ status: "error", db: "disconnected" });
  }
});

app.use("/api/auth", authRouter);
app.use("/api/diaries", diariesRouter);

app.use((_req, res) => {
  res.status(404).json({ message: "Endpoint tidak ditemukan" });
});

app.use((err, _req, res, _next) => {
  console.error("Unhandled server error:", err);
  res.status(500).json({ message: "Terjadi kesalahan pada server" });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`diary-api10 berjalan di http://localhost:${PORT}`);
});
