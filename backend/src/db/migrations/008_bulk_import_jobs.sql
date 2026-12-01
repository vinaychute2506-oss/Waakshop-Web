-- ==============================================================================
-- WAAK COMMERCE — MIGRATION 008: BULK IMPORT JOBS & CATALOGUE METADATA
-- Description: Creates import_jobs audit logging table and extends products schema
-- ==============================================================================

-- 1. Import Jobs Audit Log Table
CREATE TABLE IF NOT EXISTS import_jobs (
  id VARCHAR(64) PRIMARY KEY,
  file_name VARCHAR(255) NOT NULL,
  file_type VARCHAR(50) NOT NULL,
  total_rows INTEGER DEFAULT 0,
  products_created INTEGER DEFAULT 0,
  products_updated INTEGER DEFAULT 0,
  variants_created INTEGER DEFAULT 0,
  errors_count INTEGER DEFAULT 0,
  status VARCHAR(30) DEFAULT 'completed',
  summary JSONB DEFAULT '{}'::jsonb,
  error_log JSONB DEFAULT '[]'::jsonb,
  created_by VARCHAR(100),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_import_jobs_created_at ON import_jobs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_import_jobs_status ON import_jobs(status);

-- 2. Extend Products Table with Additional Fashion & Occasionwear Metadata
ALTER TABLE products ADD COLUMN IF NOT EXISTS slug VARCHAR(150);
ALTER TABLE products ADD COLUMN IF NOT EXISTS fabric VARCHAR(255) DEFAULT '';
ALTER TABLE products ADD COLUMN IF NOT EXISTS colour VARCHAR(100) DEFAULT '';

CREATE INDEX IF NOT EXISTS idx_products_slug ON products(slug);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_occasion ON products(occasion);
