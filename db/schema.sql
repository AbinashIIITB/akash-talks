-- ============================================================
-- ENGINEERING COLLEGES
-- ============================================================
CREATE TABLE IF NOT EXISTS colleges (
  id                     TEXT        PRIMARY KEY,
  slug                   VARCHAR(255) NOT NULL UNIQUE,
  name                   VARCHAR(255) NOT NULL,
  location               VARCHAR(255) NOT NULL,
  state                  VARCHAR(100) NOT NULL,
  type                   VARCHAR(20)  NOT NULL
                           CHECK (type IN ('Private', 'Government', 'Deemed')),
  rating                 NUMERIC(3,1) NOT NULL,
  reviews                INT          NOT NULL DEFAULT 0,
  fees                   VARCHAR(100),
  established            VARCHAR(10),
  description            TEXT,
  about                  TEXT,
  image_url              TEXT,          -- Azure Blob Storage URL after migration
  logo_url               TEXT,
  cover_url              TEXT,
  -- Scalar arrays & nested display data stored as JSONB
  -- (read-only, never filtered on — JSONB avoids 10+ join tables)
  courses                JSONB,         -- string[]
  tags                   JSONB,         -- string[]
  highlights             JSONB,
  infrastructure         JSONB,
  cutoffs                JSONB,
  courses_details        JSONB,
  fees_details           JSONB,
  placements             JSONB,
  admissions             JSONB,
  key_dates              JSONB,
  why_choose             JSONB,
  scholarships           JSONB,
  alumni                 JSONB,
  compare                JSONB,
  faqs                   JSONB,
  gallery_images         JSONB,
  contact                JSONB,
  why_choose_akash_talks JSONB,
  created_at             TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at             TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ============================================================
-- MEDICAL COLLEGES
-- ============================================================
CREATE TABLE IF NOT EXISTS medical_colleges (
  id                     TEXT        PRIMARY KEY,
  slug                   VARCHAR(255) NOT NULL UNIQUE,
  name                   VARCHAR(255) NOT NULL,
  location               VARCHAR(255) NOT NULL,
  state                  VARCHAR(100) NOT NULL,
  type                   VARCHAR(20)  NOT NULL
                           CHECK (type IN ('Private', 'Government', 'Deemed')),
  established            VARCHAR(10),
  image_url              TEXT,
  rating                 NUMERIC(3,1) NOT NULL,
  reviews                INT          NOT NULL DEFAULT 0,
  description            TEXT,
  about                  TEXT,
  security_deposit       VARCHAR(100),
  -- JSONB columns
  courses                JSONB,
  highlights             JSONB,
  neet_cutoffs           JSONB,
  mq_fees                JSONB,
  hostel_fees            JSONB,
  misc_fees              JSONB,
  courses_seats          JSONB,
  hospital               JSONB,
  internship             JSONB,
  admission_process      JSONB,
  faculty_departments    JSONB,
  scholarships           JSONB,
  compare                JSONB,
  faqs                   JSONB,
  why_choose_akash_talks JSONB,
  created_at             TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at             TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ============================================================
-- EXAMS  (merges data.ts Exam[] + examData.ts Exam[])
-- ============================================================
CREATE TABLE IF NOT EXISTS exams (
  id                   TEXT         PRIMARY KEY,
  slug                 VARCHAR(255) NOT NULL UNIQUE,
  name                 VARCHAR(255) NOT NULL,
  full_name            TEXT,
  logo_url             TEXT,
  description          TEXT,
  exam_date            VARCHAR(150),
  application_link     TEXT,
  introduction         TEXT,
  about_exam           TEXT,
  overview             TEXT,
  counselling          TEXT,
  -- JSONB columns
  important_dates      JSONB,   -- { event, date }[]
  application_process  JSONB,   -- { step, description }[]
  documents            JSONB,   -- string[]
  eligibility          JSONB,   -- string[]
  exam_pattern         JSONB,   -- { mode, duration, totalMarks, ... }
  faqs                 JSONB,   -- { question, answer }[]
  sections             JSONB,   -- support sections format from examData.ts if needed
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- TESTIMONIALS
-- ============================================================
CREATE TABLE IF NOT EXISTS testimonials (
  id          SERIAL       PRIMARY KEY,
  name        VARCHAR(255) NOT NULL,
  role        VARCHAR(255),
  message     TEXT         NOT NULL,
  avatar_url  TEXT,                    -- Azure Blob Storage URL after migration
  sort_order  SMALLINT     NOT NULL DEFAULT 0,
  is_active   BOOLEAN      NOT NULL DEFAULT true,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ============================================================
-- CONTACT SUBMISSIONS  (persisted copy of every form submission)
-- ============================================================
CREATE TABLE IF NOT EXISTS contact_submissions (
  id               SERIAL       PRIMARY KEY,
  name             VARCHAR(255) NOT NULL,
  email            VARCHAR(255) NOT NULL,
  phone            VARCHAR(30),
  message          TEXT,
  college_interest VARCHAR(255),
  created_at       TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
