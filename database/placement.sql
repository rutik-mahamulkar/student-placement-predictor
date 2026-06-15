-- ============================================================
-- Student Placement Prediction — MySQL Schema
-- Run: mysql -u root -p < database/placement.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS student_placement
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE student_placement;

-- ── Users (students + admins) ────────────────────────────────
CREATE TABLE IF NOT EXISTS students (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(120)  NOT NULL,
  email       VARCHAR(120)  NOT NULL UNIQUE,
  password    VARCHAR(255)  NOT NULL,
  role        ENUM('student','admin') NOT NULL DEFAULT 'student',
  is_active   TINYINT(1)    NOT NULL DEFAULT 1,
  created_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_role  (role)
) ENGINE=InnoDB;

-- ── Academic details ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS student_details (
  id                  INT AUTO_INCREMENT PRIMARY KEY,
  student_id          INT           NOT NULL UNIQUE,
  cgpa                DECIMAL(4,2)  DEFAULT NULL,
  internships         INT           NOT NULL DEFAULT 0,
  projects            INT           NOT NULL DEFAULT 0,
  certifications      INT           NOT NULL DEFAULT 0,
  communication_score DECIMAL(4,1)  NOT NULL DEFAULT 0.0,
  aptitude_score      DECIMAL(5,1)  NOT NULL DEFAULT 0.0,
  attendance          DECIMAL(5,1)  NOT NULL DEFAULT 0.0,
  skills              TEXT,
  department          VARCHAR(100)  DEFAULT '',
  graduation_year     YEAR          DEFAULT NULL,
  contact             VARCHAR(20)   DEFAULT '',
  updated_at          DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP
                        ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ── Predictions ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS predictions (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  student_id      INT           NOT NULL,
  prediction      ENUM('Placed','Not Placed') NOT NULL,
  probability     DECIMAL(5,2)  NOT NULL,
  lr_probability  DECIMAL(5,2)  DEFAULT NULL,
  rf_probability  DECIMAL(5,2)  DEFAULT NULL,
  dt_probability  DECIMAL(5,2)  DEFAULT NULL,
  recommendations TEXT,
  input_snapshot  TEXT,
  created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  INDEX idx_student_pred (student_id),
  INDEX idx_created      (created_at)
) ENGINE=InnoDB;

-- ── Resumes ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS resumes (
  id                INT AUTO_INCREMENT PRIMARY KEY,
  student_id        INT           NOT NULL UNIQUE,
  file_path         VARCHAR(255)  NOT NULL,
  original_filename VARCHAR(255)  NOT NULL,
  extracted_skills  TEXT,
  uploaded_at       DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ── Default admin account (password: Admin@1234) ─────────────
-- The Flask app seeds this automatically; kept here for reference.
-- INSERT INTO students (name, email, password, role)
-- VALUES ('Admin', 'admin@placement.com',
--   '$2b$12$...bcrypt_hash...', 'admin');
