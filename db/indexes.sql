-- colleges — lookup + filter
CREATE UNIQUE INDEX IF NOT EXISTS idx_colleges_slug   ON colleges (slug);
CREATE        INDEX IF NOT EXISTS idx_colleges_state  ON colleges (state);
CREATE        INDEX IF NOT EXISTS idx_colleges_type   ON colleges (type);
CREATE        INDEX IF NOT EXISTS idx_colleges_rating ON colleges (rating DESC);

-- Full-text search on name + description (powers /api/search)
CREATE INDEX IF NOT EXISTS idx_colleges_fts ON colleges
  USING gin (to_tsvector('english', name || ' ' || COALESCE(description, '')));

-- GIN on JSONB arrays used in filter chips (courses, tags)
CREATE INDEX IF NOT EXISTS idx_colleges_courses_gin ON colleges USING gin (courses);
CREATE INDEX IF NOT EXISTS idx_colleges_tags_gin    ON colleges USING gin (tags);

-- medical colleges
CREATE UNIQUE INDEX IF NOT EXISTS idx_med_slug   ON medical_colleges (slug);
CREATE        INDEX IF NOT EXISTS idx_med_state  ON medical_colleges (state);
CREATE        INDEX IF NOT EXISTS idx_med_type   ON medical_colleges (type);
CREATE        INDEX IF NOT EXISTS idx_med_rating ON medical_colleges (rating DESC);
CREATE        INDEX IF NOT EXISTS idx_med_fts    ON medical_colleges
  USING gin (to_tsvector('english', name || ' ' || COALESCE(description, '')));

-- exams
CREATE UNIQUE INDEX IF NOT EXISTS idx_exams_slug ON exams (slug);

-- testimonials — active rows ordered by sort_order
CREATE INDEX IF NOT EXISTS idx_testimonials_active
  ON testimonials (sort_order) WHERE is_active = true;

-- contact submissions — latest first in any admin view
CREATE INDEX IF NOT EXISTS idx_contact_created_at
  ON contact_submissions (created_at DESC);
