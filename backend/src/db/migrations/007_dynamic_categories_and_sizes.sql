-- Migration 007: Dynamic Categories & Dynamic Sizes Management
-- WAAK Luxury Indian Occasionwear Commerce Platform

-- 1. Master Categories Table
CREATE TABLE IF NOT EXISTS categories (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    description TEXT DEFAULT '',
    image VARCHAR(500) DEFAULT '',
    display_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_categories_is_active ON categories(is_active);
CREATE INDEX IF NOT EXISTS idx_categories_display_order ON categories(display_order);

-- 2. Master Sizes Table
CREATE TABLE IF NOT EXISTS sizes (
    id VARCHAR(64) PRIMARY KEY,
    label VARCHAR(50) UNIQUE NOT NULL,
    size_type VARCHAR(20) DEFAULT 'numeric', -- 'numeric', 'alphabetic', 'custom'
    display_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sizes_is_active ON sizes(is_active);
CREATE INDEX IF NOT EXISTS idx_sizes_display_order ON sizes(display_order);

-- 3. Seed Core Occasionwear Categories
INSERT INTO categories (id, name, slug, description, image, display_order, is_active)
VALUES
    ('cat_sherwanis', 'Sherwanis', 'sherwanis', 'Regal ceremonial sherwanis and heritage Indian couture.', '/assets/categories/indian-wear.png', 1, TRUE),
    ('cat_indian_wear', 'Indian Wear', 'indian-wear', 'Traditional Indian occasionwear crafted with pure silks and fine wirework.', '/assets/categories/indian-wear.png', 2, TRUE),
    ('cat_indo_western', 'Indo Western & Jodhpuri', 'indo-western-jodhpuri', 'Contemporary royal bandhgalas and structured fusion silhouettes.', '/assets/categories/indo-western.png', 3, TRUE),
    ('cat_kurta_sets', 'Kurta Sets', 'kurta-sets', 'Artisanal silk kurta sets with handwoven dupattas for celebratory evenings.', '/assets/categories/kurta-sets.png', 4, TRUE),
    ('cat_suits_blazers', 'Suits & Blazers', 'suits-blazers', 'Modern tailored evening tuxedos and structured Italian wool blazers.', '/assets/categories/suits-blazers.png', 5, TRUE),
    ('cat_waistcoats', 'Waistcoats', 'waistcoats', 'Sculpted Nehru jackets and embroidered waistcoats in raw silk.', '/assets/categories/waistcoats.png', 6, TRUE)
ON CONFLICT (name) DO NOTHING;

-- 4. Seed Standard Master Sizes (Numeric, Alphabetic, Custom)
INSERT INTO sizes (id, label, size_type, display_order, is_active)
VALUES
    ('size_36', '36', 'numeric', 1, TRUE),
    ('size_38', '38', 'numeric', 2, TRUE),
    ('size_40', '40', 'numeric', 3, TRUE),
    ('size_42', '42', 'numeric', 4, TRUE),
    ('size_44', '44', 'numeric', 5, TRUE),
    ('size_46', '46', 'numeric', 6, TRUE),
    ('size_48', '48', 'numeric', 7, TRUE),
    ('size_xs', 'XS', 'alphabetic', 10, TRUE),
    ('size_s', 'S', 'alphabetic', 11, TRUE),
    ('size_m', 'M', 'alphabetic', 12, TRUE),
    ('size_l', 'L', 'alphabetic', 13, TRUE),
    ('size_xl', 'XL', 'alphabetic', 14, TRUE),
    ('size_xxl', 'XXL', 'alphabetic', 15, TRUE),
    ('size_custom', 'Custom Bespoke', 'custom', 20, TRUE)
ON CONFLICT (label) DO NOTHING;
