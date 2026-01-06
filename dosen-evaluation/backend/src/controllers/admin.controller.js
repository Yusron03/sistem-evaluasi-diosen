import { pool } from "../db.js";
import { clampInt, isEmail } from "../utils/validate.js";

export async function overview(req, res) {
  const [[a]] = await pool.query("SELECT COUNT(*) AS total FROM lecturers");
  const [[b]] = await pool.query("SELECT COUNT(*) AS total FROM courses");
  const [[c]] = await pool.query("SELECT COUNT(*) AS total FROM evaluations");
  const [[d]] = await pool.query("SELECT COALESCE(AVG(rating),0) AS avg_rating FROM answers");

  // top dosen
  const [top] = await pool.query(`
    SELECT l.id, l.name, COALESCE(AVG(ans.rating),0) AS avg_rating, COUNT(DISTINCT e.id) AS total_evaluations
    FROM lecturers l
    LEFT JOIN evaluations e ON e.lecturer_id = l.id
    LEFT JOIN answers ans ON ans.evaluation_id = e.id
    GROUP BY l.id
    ORDER BY avg_rating DESC, total_evaluations DESC
    LIMIT 10
  `);

  return res.json({
    totals: {
      lecturers: Number(a.total),
      courses: Number(b.total),
      evaluations: Number(c.total),
      avg_rating: Number(d.avg_rating),
    },
    top_lecturers: top.map(t => ({
      id: t.id,
      name: t.name,
      avg_rating: Number(t.avg_rating),
      total_evaluations: Number(t.total_evaluations),
    })),
  });
}

// ----- lecturers -----
export async function listLecturersAdmin(req, res) {
  const [rows] = await pool.query("SELECT id, nidn, name, email, department, photo_url, created_at FROM lecturers ORDER BY name ASC");
  const [maps] = await pool.query(`
    SELECT lc.lecturer_id, c.id AS course_id, c.code, c.name AS course_name
    FROM lecturer_courses lc
    JOIN courses c ON c.id = lc.course_id
    ORDER BY c.name ASC
  `);
  const by = new Map();
  for (const m of maps) {
    if (!by.has(m.lecturer_id)) by.set(m.lecturer_id, []);
    by.get(m.lecturer_id).push({ id: m.course_id, code: m.code, name: m.course_name });
  }
  return res.json(rows.map(r => ({...r, courses: by.get(r.id) || []})));
}

export async function createLecturer(req, res) {
  const { nidn, name, email, department, photo_url } = req.body || {};
  if (!nidn || !name) return res.status(400).json({ message: "NIDN dan Nama wajib diisi." });
  if (email && !isEmail(email)) return res.status(400).json({ message: "Email dosen tidak valid." });

  await pool.query(
    "INSERT INTO lecturers (nidn, name, email, department, photo_url) VALUES (?, ?, ?, ?, ?)",
    [nidn, name, email || null, department || null, photo_url || null]
  );
  return res.json({ message: "Dosen berhasil ditambahkan." });
}

export async function updateLecturer(req, res) {
  const id = clampInt(req.params.id, 1, 10**9);
  if (!id) return res.status(400).json({ message: "ID tidak valid." });

  const { nidn, name, email, department, photo_url } = req.body || {};
  if (!nidn || !name) return res.status(400).json({ message: "NIDN dan Nama wajib diisi." });
  if (email && !isEmail(email)) return res.status(400).json({ message: "Email dosen tidak valid." });

  await pool.query(
    "UPDATE lecturers SET nidn=?, name=?, email=?, department=?, photo_url=? WHERE id=?",
    [nidn, name, email || null, department || null, photo_url || null, id]
  );
  return res.json({ message: "Dosen berhasil diupdate." });
}

export async function deleteLecturer(req, res) {
  const id = clampInt(req.params.id, 1, 10**9);
  if (!id) return res.status(400).json({ message: "ID tidak valid." });
  await pool.query("DELETE FROM lecturers WHERE id=?", [id]);
  return res.json({ message: "Dosen berhasil dihapus." });
}

export async function setLecturerCourses(req, res) {
  const lecturerId = clampInt(req.params.id, 1, 10**9);
  const { course_ids } = req.body || {};
  if (!lecturerId) return res.status(400).json({ message: "ID dosen tidak valid." });
  if (!Array.isArray(course_ids)) return res.status(400).json({ message: "course_ids harus berupa array." });

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query("DELETE FROM lecturer_courses WHERE lecturer_id=?", [lecturerId]);
    for (const cidRaw of course_ids) {
      const cid = clampInt(cidRaw, 1, 10**9);
      if (!cid) continue;
      await conn.query("INSERT INTO lecturer_courses (lecturer_id, course_id) VALUES (?, ?)", [lecturerId, cid]);
    }
    await conn.commit();
    return res.json({ message: "Mata kuliah dosen berhasil diperbarui." });
  } catch (e) {
    await conn.rollback();
    return res.status(500).json({ message: "Gagal mengatur mata kuliah dosen.", error: e?.message });
  } finally {
    conn.release();
  }
}

// ----- courses -----
export async function listCourses(req, res) {
  const [rows] = await pool.query("SELECT id, code, name, semester, credits FROM courses ORDER BY name ASC");
  return res.json(rows);
}

export async function createCourse(req, res) {
  const { code, name, semester, credits } = req.body || {};
  if (!code || !name) return res.status(400).json({ message: "Kode & Nama MK wajib diisi." });
  await pool.query("INSERT INTO courses (code, name, semester, credits) VALUES (?, ?, ?, ?)",
    [code, name, semester || null, credits || null]
  );
  return res.json({ message: "Mata kuliah berhasil ditambahkan." });
}

export async function updateCourse(req, res) {
  const id = clampInt(req.params.id, 1, 10**9);
  const { code, name, semester, credits } = req.body || {};
  if (!id) return res.status(400).json({ message: "ID tidak valid." });
  if (!code || !name) return res.status(400).json({ message: "Kode & Nama MK wajib diisi." });
  await pool.query("UPDATE courses SET code=?, name=?, semester=?, credits=? WHERE id=?",
    [code, name, semester || null, credits || null, id]
  );
  return res.json({ message: "Mata kuliah berhasil diupdate." });
}

export async function deleteCourse(req, res) {
  const id = clampInt(req.params.id, 1, 10**9);
  if (!id) return res.status(400).json({ message: "ID tidak valid." });
  await pool.query("DELETE FROM courses WHERE id=?", [id]);
  return res.json({ message: "Mata kuliah berhasil dihapus." });
}

// ----- questions -----
export async function listQuestionsAdmin(req, res) {
  const [rows] = await pool.query("SELECT id, category, text, is_active, sort_order FROM questions ORDER BY sort_order ASC, id ASC");
  return res.json(rows);
}

export async function createQuestion(req, res) {
  const { category, text, is_active, sort_order } = req.body || {};
  if (!text) return res.status(400).json({ message: "Teks pertanyaan wajib diisi." });
  await pool.query(
    "INSERT INTO questions (category, text, is_active, sort_order) VALUES (?, ?, ?, ?)",
    [category || "Umum", text, is_active ? 1 : 0, Number(sort_order || 0)]
  );
  return res.json({ message: "Pertanyaan berhasil ditambahkan." });
}

export async function updateQuestion(req, res) {
  const id = clampInt(req.params.id, 1, 10**9);
  const { category, text, is_active, sort_order } = req.body || {};
  if (!id) return res.status(400).json({ message: "ID tidak valid." });
  if (!text) return res.status(400).json({ message: "Teks pertanyaan wajib diisi." });
  await pool.query(
    "UPDATE questions SET category=?, text=?, is_active=?, sort_order=? WHERE id=?",
    [category || "Umum", text, is_active ? 1 : 0, Number(sort_order || 0), id]
  );
  return res.json({ message: "Pertanyaan berhasil diupdate." });
}

export async function deleteQuestion(req, res) {
  const id = clampInt(req.params.id, 1, 10**9);
  if (!id) return res.status(400).json({ message: "ID tidak valid." });
  await pool.query("DELETE FROM questions WHERE id=?", [id]);
  return res.json({ message: "Pertanyaan berhasil dihapus." });
}

// ----- evaluations (admin view) -----
export async function listEvaluations(req, res) {
  const lecturerId = req.query.lecturer_id ? clampInt(req.query.lecturer_id, 1, 10**9) : null;

  const params = [];
  let where = "";
  if (lecturerId) {
    where = "WHERE e.lecturer_id = ?";
    params.push(lecturerId);
  }

  const [rows] = await pool.query(`
    SELECT e.id, e.submitted_at, e.comment,
           u.name AS student_name, u.email AS student_email,
           l.name AS lecturer_name, c.name AS course_name,
           COALESCE(AVG(a.rating),0) AS avg_rating
    FROM evaluations e
    JOIN users u ON u.id = e.student_id
    JOIN lecturers l ON l.id = e.lecturer_id
    JOIN courses c ON c.id = e.course_id
    LEFT JOIN answers a ON a.evaluation_id = e.id
    ${where}
    GROUP BY e.id
    ORDER BY e.submitted_at DESC
    LIMIT 200
  `, params);

  return res.json(rows.map(r => ({...r, avg_rating: Number(r.avg_rating)})));
}
