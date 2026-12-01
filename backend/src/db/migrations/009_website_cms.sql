-- Migration 009: Complete Website CMS Architecture
-- Created for Gate 5.5: Content Management System

-- 1. CMS Sections (Homepage Hero, Section Reordering, Global Settings, Nav & Footer)
CREATE TABLE IF NOT EXISTS cms_sections (
  id VARCHAR(100) PRIMARY KEY,
  section_type VARCHAR(50) NOT NULL,
  draft_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  published_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_by VARCHAR(150) DEFAULT 'atelier@waak.in',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  published_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_cms_sections_type ON cms_sections(section_type);

-- 2. CMS Dynamic Pages (About Us, Contact Us, Policies)
CREATE TABLE IF NOT EXISTS cms_pages (
  id VARCHAR(100) PRIMARY KEY,
  slug VARCHAR(150) UNIQUE NOT NULL,
  title VARCHAR(255) NOT NULL,
  is_published BOOLEAN DEFAULT TRUE,
  content_draft JSONB NOT NULL DEFAULT '{}'::jsonb,
  content_published JSONB NOT NULL DEFAULT '{}'::jsonb,
  seo_draft JSONB DEFAULT '{}'::jsonb,
  seo_published JSONB DEFAULT '{}'::jsonb,
  updated_by VARCHAR(150) DEFAULT 'atelier@waak.in',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  published_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_cms_pages_slug ON cms_pages(slug);
CREATE INDEX IF NOT EXISTS idx_cms_pages_published ON cms_pages(is_published);

-- 3. CMS Version History & Snapshots
CREATE TABLE IF NOT EXISTS cms_versions (
  id VARCHAR(100) PRIMARY KEY,
  version_number SERIAL,
  description TEXT DEFAULT 'Storefront Content Release',
  snapshot JSONB NOT NULL,
  created_by VARCHAR(150) DEFAULT 'atelier@waak.in',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_cms_versions_created ON cms_versions(created_at DESC);

-- 4. Centralized Media Library
CREATE TABLE IF NOT EXISTS media_assets (
  id VARCHAR(100) PRIMARY KEY,
  filename VARCHAR(255) NOT NULL,
  url TEXT NOT NULL,
  public_id VARCHAR(255) DEFAULT '',
  file_type VARCHAR(50) DEFAULT 'image',
  size_bytes BIGINT DEFAULT 0,
  width INT DEFAULT 0,
  height INT DEFAULT 0,
  alt_text VARCHAR(255) DEFAULT '',
  folder VARCHAR(100) DEFAULT 'general',
  created_by VARCHAR(150) DEFAULT 'atelier@waak.in',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_media_assets_folder ON media_assets(folder);
CREATE INDEX IF NOT EXISTS idx_media_assets_created ON media_assets(created_at DESC);

-- -----------------------------------------------------------------------------
-- Seed Initial High-Fidelity CMS Records (Preserves Existing Storefront 100%)
-- -----------------------------------------------------------------------------

-- 1. Hero Section
INSERT INTO cms_sections (id, section_type, draft_data, published_data, updated_by, published_at)
VALUES (
  'homepage_hero',
  'hero',
  '{
    "desktop_image": "/assets/campaign-hero-palace.jpg",
    "mobile_image": "/assets/campaign-hero-palace.jpg",
    "video_url": "",
    "poster_image": "/assets/campaign-hero-palace.jpg",
    "eyebrow": "CONTEMPORARY OCCASIONWEAR ROOTED IN HERITAGE",
    "title": "IVORY, WITH AUTHORITY.",
    "subtitle": "Occasionwear for life''s most significant celebrations.",
    "cta_text": "Explore The Collection",
    "cta_link": "#collection-section",
    "secondary_cta_text": "The Bridal Dossier →",
    "secondary_cta_link": "Indian Wear",
    "text_align": "center",
    "overlay_opacity": 0.65,
    "is_visible": true
  }'::jsonb,
  '{
    "desktop_image": "/assets/campaign-hero-palace.jpg",
    "mobile_image": "/assets/campaign-hero-palace.jpg",
    "video_url": "",
    "poster_image": "/assets/campaign-hero-palace.jpg",
    "eyebrow": "CONTEMPORARY OCCASIONWEAR ROOTED IN HERITAGE",
    "title": "IVORY, WITH AUTHORITY.",
    "subtitle": "Occasionwear for life''s most significant celebrations.",
    "cta_text": "Explore The Collection",
    "cta_link": "#collection-section",
    "secondary_cta_text": "The Bridal Dossier →",
    "secondary_cta_link": "Indian Wear",
    "text_align": "center",
    "overlay_opacity": 0.65,
    "is_visible": true
  }'::jsonb,
  'atelier@waak.in',
  NOW()
) ON CONFLICT (id) DO NOTHING;

-- 2. Homepage Sections Configuration & Display Order
INSERT INTO cms_sections (id, section_type, draft_data, published_data, updated_by, published_at)
VALUES (
  'homepage_sections',
  'sections_order',
  '{
    "sections": [
      { "id": "curtain_reveal", "label": "Cinematic Velvet Curtain Reveal", "enabled": true, "display_order": 1 },
      { "id": "hero_banner", "label": "Editorial Hero Banner", "enabled": true, "display_order": 2 },
      { "id": "category_circles", "label": "Refined Category Navigation Circles", "enabled": true, "display_order": 3 },
      { "id": "new_arrivals", "label": "Just In — New Arrivals Showcase", "enabled": true, "display_order": 4, "title": "NEW ARRIVALS", "eyebrow": "JUST IN", "limit": 4 },
      { "id": "shop_by_occasion", "label": "Curated Occasion Wear Grid", "enabled": true, "display_order": 5, "title": "Shop by Occasion", "eyebrow": "CURATED FOR CELEBRATIONS" },
      { "id": "collection_catalog", "label": "The WAAK Wardrobe (Product Catalog & Filters)", "enabled": true, "display_order": 6, "title": "Explore the Collection", "eyebrow": "THE WAAK WARDROBE" },
      { "id": "bodhx_assistant", "label": "BodhX AI Shopping Concierge", "enabled": true, "display_order": 7, "title": "BodhX AI Shopping Concierge", "enabled": true }
    ]
  }'::jsonb,
  '{
    "sections": [
      { "id": "curtain_reveal", "label": "Cinematic Velvet Curtain Reveal", "enabled": true, "display_order": 1 },
      { "id": "hero_banner", "label": "Editorial Hero Banner", "enabled": true, "display_order": 2 },
      { "id": "category_circles", "label": "Refined Category Navigation Circles", "enabled": true, "display_order": 3 },
      { "id": "new_arrivals", "label": "Just In — New Arrivals Showcase", "enabled": true, "display_order": 4, "title": "NEW ARRIVALS", "eyebrow": "JUST IN", "limit": 4 },
      { "id": "shop_by_occasion", "label": "Curated Occasion Wear Grid", "enabled": true, "display_order": 5, "title": "Shop by Occasion", "eyebrow": "CURATED FOR CELEBRATIONS" },
      { "id": "collection_catalog", "label": "The WAAK Wardrobe (Product Catalog & Filters)", "enabled": true, "display_order": 6, "title": "Explore the Collection", "eyebrow": "THE WAAK WARDROBE" },
      { "id": "bodhx_assistant", "label": "BodhX AI Shopping Concierge", "enabled": true, "display_order": 7, "title": "BodhX AI Shopping Concierge", "enabled": true }
    ]
  }'::jsonb,
  'atelier@waak.in',
  NOW()
) ON CONFLICT (id) DO NOTHING;

-- 3. Global Website Settings & Announcement Bar
INSERT INTO cms_sections (id, section_type, draft_data, published_data, updated_by, published_at)
VALUES (
  'global_settings',
  'settings',
  '{
    "brand_name": "WAAK Occasionwear",
    "announcement_bar": "Complimentary Alteration Consultation at the Atelier | Pan-India Delivery | Crafted in India",
    "announcement_enabled": true,
    "contact_email": "atelier@waak.in",
    "contact_phone": "+91 98100 00000",
    "whatsapp_number": "+91 98100 00000",
    "business_name": "ENGLISH CHANNEL COMPANY",
    "business_address": "37, Furniture Market, Gandhi Nagar, Delhi – 110033",
    "gstin": "07AAGFE4560K1ZA",
    "instagram_url": "https://instagram.com/waak_atelier",
    "facebook_url": "https://facebook.com/waakatelier",
    "copyright_text": "© 2026 WAAK Occasionwear. All Rights Reserved."
  }'::jsonb,
  '{
    "brand_name": "WAAK Occasionwear",
    "announcement_bar": "Complimentary Alteration Consultation at the Atelier | Pan-India Delivery | Crafted in India",
    "announcement_enabled": true,
    "contact_email": "atelier@waak.in",
    "contact_phone": "+91 98100 00000",
    "whatsapp_number": "+91 98100 00000",
    "business_name": "ENGLISH CHANNEL COMPANY",
    "business_address": "37, Furniture Market, Gandhi Nagar, Delhi – 110033",
    "gstin": "07AAGFE4560K1ZA",
    "instagram_url": "https://instagram.com/waak_atelier",
    "facebook_url": "https://facebook.com/waakatelier",
    "copyright_text": "© 2026 WAAK Occasionwear. All Rights Reserved."
  }'::jsonb,
  'atelier@waak.in',
  NOW()
) ON CONFLICT (id) DO NOTHING;

-- 4. Global SEO Metadata
INSERT INTO cms_sections (id, section_type, draft_data, published_data, updated_by, published_at)
VALUES (
  'seo_homepage',
  'seo',
  '{
    "meta_title": "WAAK | Luxury Indian Occasionwear & Menswear Atelier",
    "meta_description": "Handcrafted raw silk sherwanis, bandhgalas, kurtas, and luxury Indian occasionwear rooted in heritage and authority.",
    "og_image": "/assets/campaign-hero-palace.jpg",
    "canonical_url": "https://waakshop.com"
  }'::jsonb,
  '{
    "meta_title": "WAAK | Luxury Indian Occasionwear & Menswear Atelier",
    "meta_description": "Handcrafted raw silk sherwanis, bandhgalas, kurtas, and luxury Indian occasionwear rooted in heritage and authority.",
    "og_image": "/assets/campaign-hero-palace.jpg",
    "canonical_url": "https://waakshop.com"
  }'::jsonb,
  'atelier@waak.in',
  NOW()
) ON CONFLICT (id) DO NOTHING;

-- 5. Seed Core Informational Pages
INSERT INTO cms_pages (id, slug, title, is_published, content_draft, content_published, seo_draft, seo_published, updated_by, published_at)
VALUES 
(
  'page_about_us',
  'about-us',
  'The Atelier Ethos & Craftsmanship',
  TRUE,
  '{
    "heading": "Ivory, With Authority.",
    "subheading": "Rooted in Delhi, Designed for Life''s Most Significant Celebrations",
    "cover_image": "/assets/campaign-hero-palace.jpg",
    "paragraphs": [
      "WAAK was conceived in the heritage heartlands of Delhi to redefine contemporary occasionwear for the discerning groom. Rooted in traditional Indian tailoring and elevated by architectural silhouettes, each garment embodies quiet luxury and enduring stature.",
      "From hand-loomed raw silks and zardozi embroidery to custom monogrammed brass closures, our atelier crafts every ensemble with meticulous discipline and artisanal mastery."
    ],
    "highlights": [
      { "title": "Heritage Craftsmanship", "description": "Authentic zardozi, resham, and aari embroidery by master karigars." },
      { "title": "Bespoke Proportions", "description": "Structured silhouettes crafted to honor classical menswear tailoring." },
      { "title": "Pure Fabrics", "description": "Hand-selected matka silk, Italian micro-velvet, and pure Chanderi weaves." }
    ]
  }'::jsonb,
  '{
    "heading": "Ivory, With Authority.",
    "subheading": "Rooted in Delhi, Designed for Life''s Most Significant Celebrations",
    "cover_image": "/assets/campaign-hero-palace.jpg",
    "paragraphs": [
      "WAAK was conceived in the heritage heartlands of Delhi to redefine contemporary occasionwear for the discerning groom. Rooted in traditional Indian tailoring and elevated by architectural silhouettes, each garment embodies quiet luxury and enduring stature.",
      "From hand-loomed raw silks and zardozi embroidery to custom monogrammed brass closures, our atelier crafts every ensemble with meticulous discipline and artisanal mastery."
    ],
    "highlights": [
      { "title": "Heritage Craftsmanship", "description": "Authentic zardozi, resham, and aari embroidery by master karigars." },
      { "title": "Bespoke Proportions", "description": "Structured silhouettes crafted to honor classical menswear tailoring." },
      { "title": "Pure Fabrics", "description": "Hand-selected matka silk, Italian micro-velvet, and pure Chanderi weaves." }
    ]
  }'::jsonb,
  '{"title": "About WAAK | The Atelier Ethos & Craftsmanship", "description": "Learn about the heritage craftsmanship, bespoke tailoring, and artisanal mastery behind WAAK Occasionwear."}'::jsonb,
  '{"title": "About WAAK | The Atelier Ethos & Craftsmanship", "description": "Learn about the heritage craftsmanship, bespoke tailoring, and artisanal mastery behind WAAK Occasionwear."}'::jsonb,
  'atelier@waak.in',
  NOW()
),
(
  'page_contact',
  'contact',
  'Atelier & Client Concierge',
  TRUE,
  '{
    "heading": "Atelier & Client Concierge",
    "subheading": "Private Consultations, Bespoke Appointments & Order Inquiries",
    "cover_image": "/assets/products/ivory-sherwani.jpg",
    "address": "37, Furniture Market, Gandhi Nagar, Delhi – 110033",
    "email": "atelier@waak.in",
    "phone": "+91 98100 00000",
    "hours": "Monday through Saturday · 11:00 AM – 8:00 PM IST",
    "notes": "Private styling consultations and bespoke fittings are available by appointment at our Delhi atelier."
  }'::jsonb,
  '{
    "heading": "Atelier & Client Concierge",
    "subheading": "Private Consultations, Bespoke Appointments & Order Inquiries",
    "cover_image": "/assets/products/ivory-sherwani.jpg",
    "address": "37, Furniture Market, Gandhi Nagar, Delhi – 110033",
    "email": "atelier@waak.in",
    "phone": "+91 98100 00000",
    "hours": "Monday through Saturday · 11:00 AM – 8:00 PM IST",
    "notes": "Private styling consultations and bespoke fittings are available by appointment at our Delhi atelier."
  }'::jsonb,
  '{"title": "Contact Atelier | WAAK Occasionwear Concierge", "description": "Connect with the WAAK atelier for bespoke appointments, custom sizing consultations, and bridal party inquiries."}'::jsonb,
  '{"title": "Contact Atelier | WAAK Occasionwear Concierge", "description": "Connect with the WAAK atelier for bespoke appointments, custom sizing consultations, and bridal party inquiries."}'::jsonb,
  'atelier@waak.in',
  NOW()
),
(
  'page_privacy_policy',
  'privacy-policy',
  'Privacy Policy',
  FALSE,
  '{
    "heading": "Privacy Policy",
    "effective_date": "January 2026",
    "sections": [
      { "title": "Information Collection", "body": "We collect information you provide directly to us when placing orders, booking consultations, or subscribing to private curations." },
      { "title": "Data Security", "body": "All financial transactions are handled securely through encrypted payment gateways complying with PCI-DSS standards." },
      { "title": "Client Confidentiality", "body": "We respect the discretion of our clients and do not share your personal information with third parties for marketing purposes." }
    ]
  }'::jsonb,
  '{
    "heading": "Privacy Policy",
    "effective_date": "January 2026",
    "sections": [
      { "title": "Information Collection", "body": "We collect information you provide directly to us when placing orders, booking consultations, or subscribing to private curations." },
      { "title": "Data Security", "body": "All financial transactions are handled securely through encrypted payment gateways complying with PCI-DSS standards." },
      { "title": "Client Confidentiality", "body": "We respect the discretion of our clients and do not share your personal information with third parties for marketing purposes." }
    ]
  }'::jsonb,
  '{"title": "Privacy Policy | WAAK Occasionwear", "description": "Our commitment to client privacy, data encryption, and confidentiality."}'::jsonb,
  '{"title": "Privacy Policy | WAAK Occasionwear", "description": "Our commitment to client privacy, data encryption, and confidentiality."}'::jsonb,
  'atelier@waak.in',
  NOW()
)
ON CONFLICT (id) DO NOTHING;

-- 6. Initial Seed Media Assets (Populates Media Library with Existing High-Res Assets)
INSERT INTO media_assets (id, filename, url, file_type, alt_text, folder)
VALUES 
  ('med_palace_hero', 'campaign-hero-palace.jpg', '/assets/campaign-hero-palace.jpg', 'image', 'WAAK Royal Ivory Sherwani Campaign on Heritage Palace Terrace', 'hero'),
  ('med_ivory_sherwani', 'ivory-sherwani.jpg', '/assets/products/ivory-sherwani.jpg', 'image', 'Royal Ivory Raw Silk Embroidered Sherwani', 'products'),
  ('med_midnight_sherwani', 'midnight-sherwani.jpg', '/assets/products/midnight-sherwani.jpg', 'image', 'Midnight Blue Silk Velvet Embroidered Sherwani', 'products'),
  ('med_mauve_bandhgala', 'mauve-bandhgala.jpg', '/assets/products/mauve-bandhgala.jpg', 'image', 'Mauve Imperial Resham Bandhgala Jacket', 'products'),
  ('med_emerald_kurta', 'emerald-kurta.jpg', '/assets/products/emerald-kurta.jpg', 'image', 'Emerald Green Classic Silk Kurta Set', 'products')
ON CONFLICT (id) DO NOTHING;
