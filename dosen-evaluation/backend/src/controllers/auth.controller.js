import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "../db.js";
import { isEmail, isStrongPassword } from "../utils/validate.js";

export async function register(req, res) {
  const { name, email, password } = req.body || {};
  if (!name || typeof name !== "string") return res.status(400).json({ message: "Nama wajib diisi." });
  if (!isEmail(email)) return res.status(400).json({ message: "Email tidak valid." });
  if (!isStrongPassword(password)) {
    return res.status(400).json({ message: "Password minimal 8 karakter dan mengandung huruf & angka." });
  }

  const [exists] = await pool.query("SELECT id FROM users WHERE email = ? LIMIT 1", [email]);
  if (exists.length) return res.status(409).json({ message: "Email sudah terdaftar." });

  const hash = await bcrypt.hash(password, 10);
  await pool.query(
    "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'student')",
    [name, email, hash]
  );

  return res.json({ message: "Registrasi berhasil. Silakan login." });
}

export async function login(req, res) {
  const { email, password } = req.body || {};
  if (!isEmail(email)) return res.status(400).json({ message: "Email tidak valid." });
  if (!password) return res.status(400).json({ message: "Password wajib diisi." });

  const [rows] = await pool.query("SELECT id, name, email, password_hash, role FROM users WHERE email = ? LIMIT 1", [email]);
  if (!rows.length) return res.status(401).json({ message: "Email atau password salah." });

  const user = rows[0];
  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) return res.status(401).json({ message: "Email atau password salah." });

  const token = jwt.sign(
    { id: user.id, role: user.role, name: user.name, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

  return res.json({
    token,
    user: { id: user.id, role: user.role, name: user.name, email: user.email },
  });
}
