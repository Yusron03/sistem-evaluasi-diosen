USE dosen_eval;

-- USERS
INSERT INTO users (name, email, password_hash, role) VALUES
('Admin Kampus', 'admin@kampus.ac.id', '$2b$10$H7AI3we/5BUOr5puE89niu/H8adkh/30T04qXNp9EEFfEWHIBuaW6', 'admin')
ON DUPLICATE KEY UPDATE name=VALUES(name);

INSERT INTO users (name, email, password_hash, role) VALUES
('Mahasiswa Satu', 'mhs1@kampus.ac.id', '$2b$10$WI2aqw8kgbnshZ34./5gm.qvFBbT/vV8KiAc75RUExlYSzrxbHdCW', 'student'),
('Mahasiswa Dua', 'mhs2@kampus.ac.id', '$2b$10$jKm8cw3zCe29/g9Xu3c5y.e2vQypUAnRS45.owVyaQrl7j1tPy91e', 'student')
ON DUPLICATE KEY UPDATE name=VALUES(name);

-- DOSEN (dummy)
INSERT INTO lecturers (nidn, name, email, department, photo_url) VALUES
('0011223344', 'Dr. Rina Kurnia, M.Kom', 'rina.kurnia@kampus.ac.id', 'Teknik Informatika', 'https://images.unsplash.com/photo-1550525811-e5869dd03032?w=300'),
('0055667788', 'Ahmad Fadli, S.Kom., M.T', 'ahmad.fadli@kampus.ac.id', 'Sistem Informasi', 'https://images.unsplash.com/photo-1607746882042-944635dfe10e?w=300'),
('0099001122', 'Siti Aisyah, M.Pd', 'siti.aisyah@kampus.ac.id', 'Pendidikan', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300')
ON DUPLICATE KEY UPDATE name=VALUES(name);

-- MATA KULIAH (dummy)
INSERT INTO courses (code, name, semester, credits) VALUES
('IF101', 'Algoritma & Pemrograman', 'Ganjil', 3),
('IF202', 'Basis Data', 'Genap', 3),
('SI210', 'Analisis & Perancangan Sistem', 'Ganjil', 3),
('UM101', 'Etika Profesi', 'Ganjil', 2)
ON DUPLICATE KEY UPDATE name=VALUES(name);

-- Mapping dosen -> MK yang diajarkan
INSERT IGNORE INTO lecturer_courses (lecturer_id, course_id)
SELECT l.id, c.id FROM lecturers l, courses c
WHERE (l.nidn='0011223344' AND c.code IN ('IF101','IF202'))
   OR (l.nidn='0055667788' AND c.code IN ('SI210','IF202'))
   OR (l.nidn='0099001122' AND c.code IN ('UM101'));

-- PERTANYAAN rating (dummy) skala 1-5
INSERT INTO questions (category, text, is_active, sort_order) VALUES
('Instructional', 'Dosen menjelaskan materi dengan jelas dan terstruktur.', 1, 1),
('Instructional', 'Dosen memberikan contoh/ilustrasi yang membantu pemahaman.', 1, 2),
('Instructional', 'Dosen mengelola kelas dengan baik (waktu & alur pembelajaran).', 1, 3),
('Leadership', 'Dosen bersikap adil dan profesional kepada seluruh mahasiswa.', 1, 4),
('Leadership', 'Dosen responsif terhadap pertanyaan dan diskusi.', 1, 5),
('Assessment', 'Penilaian transparan dan sesuai dengan materi/perkuliahan.', 1, 6),
('Assessment', 'Umpan balik tugas/ujian membantu perbaikan belajar.', 1, 7),
('Other', 'Dosen mendorong partisipasi aktif mahasiswa.', 1, 8)
ON DUPLICATE KEY UPDATE text=VALUES(text);

-- Contoh 1 evaluasi (opsional) biar dashboard langsung ada data
-- (bisa dihapus jika tidak perlu)
INSERT IGNORE INTO evaluations (student_id, lecturer_id, course_id, comment)
SELECT u.id, l.id, c.id, 'Materi jelas, mohon tambah studi kasus.'
FROM users u, lecturers l, courses c
WHERE u.email='mhs1@kampus.ac.id' AND l.nidn='0011223344' AND c.code='IF101';

INSERT IGNORE INTO answers (evaluation_id, question_id, rating)
SELECT e.id, q.id, 4
FROM evaluations e, questions q, users u, lecturers l, courses c
WHERE e.student_id=u.id AND e.lecturer_id=l.id AND e.course_id=c.id
  AND u.email='mhs1@kampus.ac.id' AND l.nidn='0011223344' AND c.code='IF101'
  AND q.is_active=1;
