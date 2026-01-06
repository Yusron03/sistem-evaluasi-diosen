import { pool } from "../db.js";
import { clampInt } from "../utils/validate.js";

export async function myEvaluations(req, res) {
  const studentId = req.user.id;
  const [rows] = await pool.query(`
    SELECT e.id, e.lecturer_id, l.name AS lecturer_name, e.course_id, c.name AS course_name,
           e.comment, e.submitted_at,
           COALESCE(AVG(a.rating), 0) AS avg_rating
    FROM evaluations e
    JOIN lecturers l ON l.id = e.lecturer_id
    JOIN courses c ON c.id = e.course_id
    LEFT JOIN answers a ON a.evaluation_id = e.id
    WHERE e.student_id = ?
    GROUP BY e.id
    ORDER BY e.submitted_at DESC
  `, [studentId]);

  return res.json(rows.map(r => ({...r, avg_rating: Number(r.avg_rating)})));
}

export async function submitEvaluation(req, res) {
  const studentId = req.user.id;
  const { lecturer_id, course_id, answers, comment } = req.body || {};

  const lecturerId = clampInt(lecturer_id, 1, 10**9);
  const courseId = clampInt(course_id, 1, 10**9);
  if (!lecturerId || !courseId) return res.status(400).json({ message: "Dosen & mata kuliah wajib dipilih." });
  if (!Array.isArray(answers) || answers.length === 0) {
    return res.status(400).json({ message: "Jawaban pertanyaan rating wajib diisi." });
  }

  // validasi bahwa course memang diajar oleh dosen tsb
  const [teach] = await pool.query(
    "SELECT 1 FROM lecturer_courses WHERE lecturer_id = ? AND course_id = ? LIMIT 1",
    [lecturerId, courseId]
  );
  if (!teach.length) return res.status(400).json({ message: "Mata kuliah tersebut tidak terdaftar untuk dosen ini." });

  // cek duplikat (1 mahasiswa hanya boleh menilai 1x untuk dosen+mk)
  const [dup] = await pool.query(
    "SELECT id FROM evaluations WHERE student_id = ? AND lecturer_id = ? AND course_id = ? LIMIT 1",
    [studentId, lecturerId, courseId]
  );
  if (dup.length) return res.status(409).json({ message: "Kamu sudah pernah menilai dosen ini untuk mata kuliah tersebut." });

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [ins] = await conn.query(
      "INSERT INTO evaluations (student_id, lecturer_id, course_id, comment) VALUES (?, ?, ?, ?)",
      [studentId, lecturerId, courseId, (comment || "").toString().slice(0, 1000)]
    );
    const evaluationId = ins.insertId;

    for (const item of answers) {
      const qid = clampInt(item?.question_id, 1, 10**9);
      const rating = clampInt(item?.rating, 1, 5);
      if (!qid || !rating) {
        await conn.rollback();
        return res.status(400).json({ message: "Format jawaban tidak valid. Rating 1-5." });
      }

      // pastikan question aktif
      const [q] = await conn.query("SELECT 1 FROM questions WHERE id = ? AND is_active = 1 LIMIT 1", [qid]);
      if (!q.length) {
        await conn.rollback();
        return res.status(400).json({ message: "Ada pertanyaan yang tidak aktif / tidak ditemukan." });
      }

      await conn.query(
        "INSERT INTO answers (evaluation_id, question_id, rating) VALUES (?, ?, ?)",
        [evaluationId, qid, rating]
      );
    }

    await conn.commit();
    return res.json({ message: "Penilaian berhasil dikirim.", evaluation_id: evaluationId });
  } catch (e) {
    await conn.rollback();
    return res.status(500).json({ message: "Gagal menyimpan penilaian.", error: e?.message });
  } finally {
    conn.release();
  }
}
