import { Router } from "express";
import db from "./db.js";
import { requireAuth } from "./auth.js";

const diaries = Router();
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const DIARY_COLUMNS = "id, user_id, title, diary_date, body, mood, created_at, updated_at";

// Lindungi seluruh route Diary dengan JWT middleware
diaries.use(requireAuth);

function parseDiaryId(rawId) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    return null;
  }
  return id;
}

function isValidDateString(value) {
  if (typeof value !== "string" || !DATE_REGEX.test(value)) {
    return false;
  }
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function validateDiaryInput(payload) {
  const { title, diary_date, body, mood } = payload ?? {};
  const cleanTitle = typeof title === "string" ? title.trim() : "";
  const cleanDate = typeof diary_date === "string" ? diary_date.trim() : "";
  const cleanBody = typeof body === "string" ? body.trim() : "";
  const cleanMood = typeof mood === "string" && mood.trim() ? mood.trim() : "Netral";

  if (!cleanTitle || cleanTitle.length > 150) {
    return { error: "Judul wajib diisi (maksimal 150 karakter)" };
  }
  if (!isValidDateString(cleanDate)) {
    return { error: "Tanggal diary harus berformat YYYY-MM-DD yang valid" };
  }
  if (!cleanBody) {
    return { error: "Isi diary wajib diisi" };
  }
  if (cleanMood.length > 30) {
    return { error: "Mood maksimal 30 karakter" };
  }

  return {
    data: {
      title: cleanTitle,
      diary_date: cleanDate,
      body: cleanBody,
      mood: cleanMood,
    },
  };
}

diaries.get("/", async (req, res, next) => {
  try {
    const [rows] = await db.execute(
      `SELECT ${DIARY_COLUMNS} FROM diaries WHERE user_id = ? ORDER BY diary_date DESC, id DESC`,
      [req.userId]
    );
    return res.status(200).json({ diaries: rows });
  } catch (err) {
    return next(err);
  }
});

diaries.get("/:id", async (req, res, next) => {
  try {
    const id = parseDiaryId(req.params.id);
    if (!id) {
      return res.status(404).json({ message: "Diary tidak ditemukan" });
    }

    const [rows] = await db.execute(
      `SELECT ${DIARY_COLUMNS} FROM diaries WHERE id = ? AND user_id = ? LIMIT 1`,
      [id, req.userId]
    );

    if (!rows[0]) {
      return res.status(404).json({ message: "Diary tidak ditemukan" });
    }
    return res.status(200).json({ diary: rows[0] });
  } catch (err) {
    return next(err);
  }
});

diaries.post("/", async (req, res, next) => {
  try {
    const { error, data } = validateDiaryInput(req.body);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const [result] = await db.execute(
      "INSERT INTO diaries (user_id, title, diary_date, body, mood) VALUES (?, ?, ?, ?, ?)",
      [req.userId, data.title, data.diary_date, data.body, data.mood]
    );

    const [rows] = await db.execute(
      `SELECT ${DIARY_COLUMNS} FROM diaries WHERE id = ? AND user_id = ? LIMIT 1`,
      [result.insertId, req.userId]
    );

    return res.status(201).json({ diary: rows[0] });
  } catch (err) {
    return next(err);
  }
});

diaries.put("/:id", async (req, res, next) => {
  try {
    const id = parseDiaryId(req.params.id);
    if (!id) {
      return res.status(404).json({ message: "Diary tidak ditemukan" });
    }

    const [existing] = await db.execute(
      "SELECT id FROM diaries WHERE id = ? AND user_id = ? LIMIT 1",
      [id, req.userId]
    );
    if (!existing[0]) {
      return res.status(404).json({ message: "Diary tidak ditemukan" });
    }

    const { error, data } = validateDiaryInput(req.body);
    if (error) {
      return res.status(400).json({ message: error });
    }

    await db.execute(
      "UPDATE diaries SET title = ?, diary_date = ?, body = ?, mood = ? WHERE id = ? AND user_id = ?",
      [data.title, data.diary_date, data.body, data.mood, id, req.userId]
    );

    const [rows] = await db.execute(
      `SELECT ${DIARY_COLUMNS} FROM diaries WHERE id = ? AND user_id = ? LIMIT 1`,
      [id, req.userId]
    );

    return res.status(200).json({ diary: rows[0] });
  } catch (err) {
    return next(err);
  }
});

diaries.delete("/:id", async (req, res, next) => {
  try {
    const id = parseDiaryId(req.params.id);
    if (!id) {
      return res.status(404).json({ message: "Diary tidak ditemukan" });
    }

    const [result] = await db.execute(
      "DELETE FROM diaries WHERE id = ? AND user_id = ?",
      [id, req.userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Diary tidak ditemukan" });
    }

    return res.status(200).json({ message: "Diary berhasil dihapus" });
  } catch (err) {
    return next(err);
  }
});

export default diaries;
