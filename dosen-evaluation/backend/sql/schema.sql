-- ==========================================================
-- DATABASE: dosen_eval (MySQL / MariaDB via XAMPP)
-- Jalankan di phpMyAdmin > SQL
-- ==========================================================
CREATE DATABASE IF NOT EXISTS dosen_eval CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE dosen_eval;

-- USERS: role = 'admin' | 'student'
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin','student') NOT NULL DEFAULT 'student',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS lecturers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nidn VARCHAR(30) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(120) NULL,
  department VARCHAR(120) NULL,
  photo_url TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS courses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(30) NOT NULL UNIQUE,
  name VARCHAR(160) NOT NULL,
  semester VARCHAR(30) NULL,
  credits TINYINT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS lecturer_courses (
  lecturer_id INT NOT NULL,
  course_id INT NOT NULL,
  PRIMARY KEY (lecturer_id, course_id),
  CONSTRAINT fk_lc_lecturer FOREIGN KEY (lecturer_id) REFERENCES lecturers(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_lc_course FOREIGN KEY (course_id) REFERENCES courses(id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS questions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  category VARCHAR(60) NOT NULL DEFAULT 'Umum',
  text VARCHAR(255) NOT NULL,
  is_active TINYINT NOT NULL DEFAULT 1,
  sort_order INT NOT NULL DEFAULT 0
) ENGINE=InnoDB;

-- EVALUATION header (1 mahasiswa menilai 1 dosen untuk 1 mk sekali)
CREATE TABLE IF NOT EXISTS evaluations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  lecturer_id INT NOT NULL,
  course_id INT NOT NULL,
  comment VARCHAR(1000) NULL,
  submitted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_eval UNIQUE (student_id, lecturer_id, course_id),
  CONSTRAINT fk_eval_student FOREIGN KEY (student_id) REFERENCES users(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_eval_lecturer FOREIGN KEY (lecturer_id) REFERENCES lecturers(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_eval_course FOREIGN KEY (course_id) REFERENCES courses(id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS answers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  evaluation_id INT NOT NULL,
  question_id INT NOT NULL,
  rating TINYINT NOT NULL,
  CONSTRAINT chk_rating CHECK (rating BETWEEN 1 AND 5),
  CONSTRAINT fk_ans_eval FOREIGN KEY (evaluation_id) REFERENCES evaluations(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_ans_question FOREIGN KEY (question_id) REFERENCES questions(id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- Optional view untuk laporan cepat
CREATE OR REPLACE VIEW v_lecturer_avg AS
SELECT 
  l.id AS lecturer_id,
  l.name AS lecturer_name,
  COALESCE(AVG(a.rating), 0) AS avg_rating,
  COUNT(DISTINCT e.id) AS total_evaluations
FROM lecturers l
LEFT JOIN evaluations e ON e.lecturer_id = l.id
LEFT JOIN answers a ON a.evaluation_id = e.id
GROUP BY l.id;
