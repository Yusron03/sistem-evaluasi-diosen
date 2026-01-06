import { pool } from "../db.js";

export async function listLecturers(req, res) {
  const [rows] = await pool.query(`
    SELECT 
      l.id, l.nidn, l.name, l.email, l.department, l.photo_url,
      COALESCE(AVG(a.rating), 0) AS avg_rating,
      COUNT(DISTINCT e.id) AS total_evaluations
    FROM lecturers l
    LEFT JOIN evaluations e ON e.lecturer_id = l.id
    LEFT JOIN answers a ON a.evaluation_id = e.id
    GROUP BY l.id
    ORDER BY l.name ASC
  `);

  // ambil mata kuliah per dosen
  const [maps] = await pool.query(`
    SELECT lc.lecturer_id, c.id AS course_id, c.code, c.name AS course_name, c.semester, c.credits
    FROM lecturer_courses lc
    JOIN courses c ON c.id = lc.course_id
    ORDER BY c.name ASC
  `);

  const coursesByLecturer = new Map();
  for (const m of maps) {
    if (!coursesByLecturer.has(m.lecturer_id)) coursesByLecturer.set(m.lecturer_id, []);
    coursesByLecturer.get(m.lecturer_id).push({
      id: m.course_id,
      code: m.code,
      name: m.course_name,
      semester: m.semester,
      credits: m.credits,
    });
  }

  const data = rows.map(r => ({
    ...r,
    avg_rating: Number(r.avg_rating),
    total_evaluations: Number(r.total_evaluations),
    courses: coursesByLecturer.get(r.id) || [],
  }));

  return res.json(data);
}

export async function listQuestions(req, res) {
  const [rows] = await pool.query(`
    SELECT id, category, text, sort_order 
    FROM questions
    WHERE is_active = 1
    ORDER BY sort_order ASC, id ASC
  `);
  return res.json(rows);
}
