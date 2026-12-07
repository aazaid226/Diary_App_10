import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import db from "./db.js";

const router = Router();
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not configured");
  }
  return secret;
}

/**
 * Middleware to verify Bearer JWT and attach authenticated userId to req.
 */
export function requireAuth(req, res, next) {
  const header = req.get("Authorization");
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Token diperlukan" });
  }

  const token = header.slice(7).trim();
  if (!token) {
    return res.status(401).json({ message: "Token diperlukan" });
  }

  try {
    const payload = jwt.verify(token, getJwtSecret(), {
      algorithms: ["HS256"],
    });
    const userId = Number(payload?.sub);
    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(401).json({ message: "Token tidak valid" });
    }
    req.userId = userId;
    return next();
  } catch {
    return res.status(401).json({ message: "Token tidak valid atau kedaluwarsa" });
  }
}

router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password } = req.body ?? {};
    const cleanName = typeof name === "string" ? name.trim() : "";
    const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!cleanName || !EMAIL_REGEX.test(cleanEmail)) {
      return res.status(400).json({ message: "Nama dan email valid wajib diisi" });
    }
    if (typeof password !== "string" || password.length < 8) {
      return res.status(400).json({ message: "Password minimal 8 karakter" });
    }

    const hash = await bcrypt.hash(password, 12);

    const [result] = await db.execute(
      "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
      [cleanName, cleanEmail, hash]
    );

    return res.status(201).json({
      message: "Registrasi berhasil",
      user: {
        id: result.insertId,
        name: cleanName,
        email: cleanEmail,
      },
    });
  } catch (err) {
    if (err?.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "Email sudah terdaftar" });
    }
    return next(err);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body ?? {};
    const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!cleanEmail || typeof password !== "string" || !password) {
      return res.status(401).json({ message: "Email/password salah" });
    }

    const [rows] = await db.execute(
      "SELECT id, name, email, password_hash FROM users WHERE email = ? LIMIT 1",
      [cleanEmail]
    );

    const user = rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ message: "Email/password salah" });
    }

    const token = jwt.sign({ sub: String(user.id) }, getJwtSecret(), {
      algorithm: "HS256",
      expiresIn: "1h",
    });

    return res.status(200).json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (err) {
    return next(err);
  }
});

router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const [rows] = await db.execute(
      "SELECT id, name, email FROM users WHERE id = ? LIMIT 1",
      [req.userId]
    );
    const user = rows[0];
    if (!user) {
      return res.status(401).json({ message: "Sesi pengguna tidak ditemukan" });
    }
    return res.status(200).json({ user });
  } catch (err) {
    return next(err);
  }
});

export default router;
