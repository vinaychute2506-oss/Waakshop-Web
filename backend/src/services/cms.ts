import { PoolClient } from 'pg';
import crypto from 'crypto';
import { pool } from '../db';

// Interfaces
export interface CmsSectionRecord {
  id: string;
  section_type: string;
  draft_data: any;
  published_data: any;
  updated_by: string;
  created_at: Date;
  updated_at: Date;
  published_at: Date;
}

export interface CmsPageRecord {
  id: string;
  slug: string;
  title: string;
  is_published: boolean;
  content_draft: any;
  content_published: any;
  seo_draft: any;
  seo_published: any;
  updated_by: string;
  created_at: Date;
  updated_at: Date;
  published_at: Date;
}

export interface MediaAssetRecord {
  id: string;
  filename: string;
  url: string;
  public_id?: string;
  file_type?: string;
  size_bytes?: number;
  width?: number;
  height?: number;
  alt_text?: string;
  folder?: string;
  created_by?: string;
  created_at?: Date;
}

// -----------------------------------------------------------------------------
// 1. Public Storefront Services (Read-Only Published Content)
// -----------------------------------------------------------------------------

function sanitizeMojibake<T>(input: T): T {
  if (typeof input === 'string') {
    return input
      .replace(/â†’/g, '→')
      .replace(/â€”/g, '—')
      .replace(/â€“/g, '–')
      .replace(/Â©/g, '©')
      .replace(/â€™/g, '’')
      .replace(/â€œ/g, '“')
      .replace(/â€/g, '”') as unknown as T;
  }
  if (Array.isArray(input)) {
    return input.map((item) => sanitizeMojibake(item)) as unknown as T;
  }
  if (input && typeof input === 'object') {
    const out: Record<string, any> = {};
    for (const [k, v] of Object.entries(input)) {
      out[k] = sanitizeMojibake(v);
    }
    return out as T;
  }
  return input;
}

export async function getPublishedHomepage(): Promise<any> {
  const sectionsRes = await pool.query(
    `SELECT id, section_type, published_data FROM cms_sections 
     WHERE id IN ('homepage_hero', 'homepage_sections', 'global_settings', 'seo_homepage')`
  );

  const sectionsMap = new Map<string, any>();
  for (const row of sectionsRes.rows) {
    sectionsMap.set(row.id, sanitizeMojibake(row.published_data));
  }

  return {
    hero: sectionsMap.get('homepage_hero') || {
      desktop_image: '/assets/campaign-hero-palace.jpg',
      mobile_image: '/assets/campaign-hero-palace.jpg',
      eyebrow: 'CONTEMPORARY OCCASIONWEAR ROOTED IN HERITAGE',
      title: 'IVORY, WITH AUTHORITY.',
      subtitle: "Occasionwear for life's most significant celebrations.",
      cta_text: 'Explore The Collection',
      cta_link: '#collection-section',
      secondary_cta_text: 'The Bridal Dossier →',
      secondary_cta_link: 'Indian Wear',
      text_align: 'center',
      overlay_opacity: 0.65,
      is_visible: true,
    },
    sections: sectionsMap.get('homepage_sections')?.sections || [
      { id: 'curtain_reveal', label: 'Cinematic Velvet Curtain Reveal', enabled: true, display_order: 1 },
      { id: 'hero_banner', label: 'Editorial Hero Banner', enabled: true, display_order: 2 },
      { id: 'category_circles', label: 'Refined Category Navigation Circles', enabled: true, display_order: 3 },
      { id: 'new_arrivals', label: 'Just In — New Arrivals Showcase', enabled: true, display_order: 4, title: 'NEW ARRIVALS', eyebrow: 'JUST IN', limit: 4 },
      { id: 'shop_by_occasion', label: 'Curated Occasion Wear Grid', enabled: true, display_order: 5, title: 'Shop by Occasion', eyebrow: 'CURATED FOR CELEBRATIONS' },
      { id: 'collection_catalog', label: 'The WAAK Wardrobe (Product Catalog & Filters)', enabled: true, display_order: 6, title: 'Explore the Collection', eyebrow: 'THE WAAK WARDROBE' },
      { id: 'bodhx_assistant', label: 'BodhX AI Shopping Concierge', enabled: true, display_order: 7, title: 'BodhX AI Shopping Concierge' }
    ],
    settings: sectionsMap.get('global_settings') || {
      brand_name: 'WAAK Occasionwear',
      announcement_bar: 'Complimentary Alteration Consultation at the Atelier | Pan-India Delivery | Crafted in India',
      announcement_enabled: true,
    },
    seo: sectionsMap.get('seo_homepage') || {
      meta_title: 'WAAK | Luxury Indian Occasionwear & Menswear Atelier',
      meta_description: 'Handcrafted raw silk sherwanis, bandhgalas, kurtas, and luxury Indian occasionwear rooted in heritage and authority.',
      og_image: '/assets/campaign-hero-palace.jpg',
    },
  };
}

export async function getPublishedSettings(): Promise<any> {
  const res = await pool.query("SELECT published_data FROM cms_sections WHERE id = 'global_settings'");
  if (res.rows.length === 0) {
    return {
      brand_name: 'WAAK Occasionwear',
      announcement_bar: 'Complimentary Alteration Consultation at the Atelier | Pan-India Delivery | Crafted in India',
      announcement_enabled: true,
      contact_email: 'atelier@waak.in',
      contact_phone: '+91 98100 00000',
      whatsapp_number: '+91 98100 00000',
      business_name: 'ENGLISH CHANNEL COMPANY',
      business_address: '37, Furniture Market, Gandhi Nagar, Delhi – 110033',
      gstin: '07AAGFE4560K1ZA',
      copyright_text: '© 2026 WAAK Occasionwear. All Rights Reserved.',
    };
  }
  return sanitizeMojibake(res.rows[0].published_data);
}

export async function getPublishedPageBySlug(slug: string): Promise<any | null> {
  const cleanSlug = slug.toLowerCase().replace(/^\/+|\/+$/g, '');
  const res = await pool.query(
    'SELECT id, slug, title, content_published, seo_published as seo, published_at FROM cms_pages WHERE LOWER(slug) = $1 AND is_published = TRUE',
    [cleanSlug]
  );
  if (res.rows.length === 0) return null;
  const row = res.rows[0];
  const contentObj = row.content_published;
  const contentText = typeof contentObj === 'string'
    ? contentObj
    : (contentObj?.body || (Array.isArray(contentObj?.paragraphs) ? contentObj.paragraphs.join('\n\n') : JSON.stringify(contentObj)));

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    content: contentText,
    content_raw: contentObj,
    seo: row.seo,
    published_at: row.published_at,
  };
}

// -----------------------------------------------------------------------------
// 2. Authenticated Draft Preview Service
// -----------------------------------------------------------------------------

export async function getDraftPreviewPayload(): Promise<any> {
  const sectionsRes = await pool.query('SELECT id, section_type, draft_data FROM cms_sections');
  const pagesRes = await pool.query('SELECT id, slug, title, content_draft, seo_draft, is_published FROM cms_pages');

  const sectionsMap = new Map<string, any>();
  for (const s of sectionsRes.rows) {
    sectionsMap.set(s.id, sanitizeMojibake(s.draft_data));
  }

  return {
    is_preview: true,
    generated_at: new Date().toISOString(),
    hero: sectionsMap.get('homepage_hero'),
    sections: sectionsMap.get('homepage_sections')?.sections || [],
    settings: sectionsMap.get('global_settings'),
    seo: sectionsMap.get('seo_homepage'),
    pages: pagesRes.rows.map((p) => ({
      id: p.id,
      slug: p.slug,
      title: p.title,
      content: p.content_draft,
      seo: p.seo_draft,
      is_published: p.is_published,
    })),
  };
}

// -----------------------------------------------------------------------------
// 3. Admin CMS Section Management
// -----------------------------------------------------------------------------

export async function getAllSections(): Promise<CmsSectionRecord[]> {
  const res = await pool.query('SELECT * FROM cms_sections ORDER BY id ASC');
  return res.rows;
}

export async function getSectionById(id: string): Promise<CmsSectionRecord | null> {
  const res = await pool.query('SELECT * FROM cms_sections WHERE id = $1', [id]);
  if (res.rows.length === 0) return null;
  return res.rows[0];
}

export async function updateSectionDraft(id: string, draftData: any, adminEmail: string): Promise<CmsSectionRecord> {
  // Validate that draftData is an object
  if (!draftData || typeof draftData !== 'object' || Array.isArray(draftData)) {
    throw new Error('Section draft data must be a valid JSON object.');
  }

  const res = await pool.query(
    `UPDATE cms_sections 
     SET draft_data = $1, updated_by = $2, updated_at = NOW() 
     WHERE id = $3 
     RETURNING *`,
    [draftData, adminEmail, id]
  );

  if (res.rows.length === 0) {
    throw new Error(`CMS Section "${id}" not found.`);
  }

  return res.rows[0];
}

// -----------------------------------------------------------------------------
// 4. Atomic Content Publishing & Version Snapshots
// -----------------------------------------------------------------------------

export async function publishAllCmsContent(adminEmail = 'atelier@waak.in', description = 'Storefront Content Release'): Promise<{ version_id: string; version_number: number; published_at: string }> {
  const client: PoolClient = await pool.connect();
  try {
    await client.query('BEGIN');

    // 1. Promote draft_data to published_data across all cms_sections
    await client.query(
      `UPDATE cms_sections 
       SET published_data = draft_data, published_at = NOW(), updated_by = $1`,
      [adminEmail]
    );

    // 2. Promote content_draft and seo_draft across all cms_pages
    await client.query(
      `UPDATE cms_pages 
       SET content_published = content_draft, seo_published = seo_draft, published_at = NOW(), updated_by = $1`,
      [adminEmail]
    );

    // 3. Fetch full snapshot of newly published content
    const allSections = await client.query('SELECT id, section_type, published_data FROM cms_sections');
    const allPages = await client.query('SELECT id, slug, title, is_published, content_published, seo_published FROM cms_pages');

    const snapshot = {
      sections: allSections.rows,
      pages: allPages.rows,
      published_by: adminEmail,
      published_at: new Date().toISOString(),
    };

    // 4. Record new version snapshot in cms_versions
    const versionId = `ver_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
    const verRes = await client.query(
      `INSERT INTO cms_versions (id, description, snapshot, created_by, created_at)
       VALUES ($1, $2, $3, $4, NOW())
       RETURNING id, version_number, created_at`,
      [versionId, description, snapshot, adminEmail]
    );

    await client.query('COMMIT');

    return {
      version_id: verRes.rows[0].id,
      version_number: verRes.rows[0].version_number,
      published_at: verRes.rows[0].created_at,
    };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function restoreCmsVersion(versionId: string, adminEmail = 'atelier@waak.in'): Promise<{ restored_version: number; new_version_id: string }> {
  const client: PoolClient = await pool.connect();
  try {
    await client.query('BEGIN');

    // 1. Retrieve the target version snapshot
    const verRes = await client.query('SELECT * FROM cms_versions WHERE id = $1', [versionId]);
    if (verRes.rows.length === 0) {
      throw new Error(`Version history entry "${versionId}" not found.`);
    }

    const targetVersion = verRes.rows[0];
    const snapshot = targetVersion.snapshot;

    // 2. Restore sections
    if (snapshot.sections && Array.isArray(snapshot.sections)) {
      for (const s of snapshot.sections) {
        await client.query(
          `UPDATE cms_sections 
           SET draft_data = $1, published_data = $1, updated_by = $2, updated_at = NOW(), published_at = NOW()
           WHERE id = $3`,
          [s.published_data, adminEmail, s.id]
        );
      }
    }

    // 3. Restore pages
    if (snapshot.pages && Array.isArray(snapshot.pages)) {
      for (const p of snapshot.pages) {
        await client.query(
          `UPDATE cms_pages 
           SET content_draft = $1, content_published = $1,
               seo_draft = $2, seo_published = $2,
               is_published = $3, updated_by = $4, updated_at = NOW(), published_at = NOW()
           WHERE id = $5`,
          [p.content_published, p.seo_published, p.is_published, adminEmail, p.id]
        );
      }
    }

    // 4. Create new version record documenting the rollback
    const rollbackVerId = `ver_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
    await client.query(
      `INSERT INTO cms_versions (id, description, snapshot, created_by, created_at)
       VALUES ($1, $2, $3, $4, NOW())`,
      [rollbackVerId, `Rollback to Version #${targetVersion.version_number} (${targetVersion.description})`, snapshot, adminEmail]
    );

    await client.query('COMMIT');

    return {
      restored_version: targetVersion.version_number,
      new_version_id: rollbackVerId,
    };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function getVersionsList(): Promise<any[]> {
  const res = await pool.query(
    `SELECT id, version_number, description, created_by as published_by, created_by, created_at,
            jsonb_array_length(snapshot->'sections') as section_count,
            jsonb_array_length(snapshot->'pages') as page_count
     FROM cms_versions 
     ORDER BY created_at DESC 
     LIMIT 50`
  );
  return res.rows;
}

// -----------------------------------------------------------------------------
// 5. Admin Page Management
// -----------------------------------------------------------------------------

export async function getAllPages(includeDrafts = true): Promise<CmsPageRecord[]> {
  const query = includeDrafts
    ? 'SELECT * FROM cms_pages ORDER BY title ASC'
    : 'SELECT * FROM cms_pages WHERE is_published = TRUE ORDER BY title ASC';
  const res = await pool.query(query);
  return res.rows;
}

export async function getPageById(id: string): Promise<CmsPageRecord | null> {
  const res = await pool.query('SELECT * FROM cms_pages WHERE id = $1 OR slug = $1', [id]);
  if (res.rows.length === 0) return null;
  return res.rows[0];
}

export async function createPage(pageData: any, adminEmail: string): Promise<CmsPageRecord> {
  const { title, slug, content = {}, seo = {}, is_published = false } = pageData;
  if (!title || !slug) {
    throw new Error('Page title and slug are required.');
  }

  const cleanSlug = slug.toLowerCase().trim().replace(/[^a-z0-9_-]/g, '-').replace(/^-+|-+$/g, '');
  const id = `page_${cleanSlug.replace(/[^a-z0-9]/g, '_')}`;

  const contentJson = typeof content === 'string' ? { body: content, excerpt: pageData.excerpt || '' } : content;
  const seoJson = typeof seo === 'object' && seo !== null && Object.keys(seo).length > 0 
    ? seo 
    : { title: pageData.meta_title || title, description: pageData.meta_description || '' };

  const res = await pool.query(
    `INSERT INTO cms_pages (id, slug, title, is_published, content_draft, content_published, seo_draft, seo_published, updated_by)
     VALUES ($1, $2, $3, $4, $5, $5, $6, $6, $7)
     RETURNING *`,
    [id, cleanSlug, title, is_published, JSON.stringify(contentJson), JSON.stringify(seoJson), adminEmail]
  );

  return res.rows[0];
}

export async function updatePageDraft(id: string, pageData: any, adminEmail: string): Promise<CmsPageRecord> {
  const { title, content, seo, is_published } = pageData;

  const contentJson = content !== undefined
    ? (typeof content === 'string' ? JSON.stringify({ body: content, excerpt: pageData.excerpt || '' }) : JSON.stringify(content))
    : null;
  const seoJson = seo !== undefined
    ? (typeof seo === 'object' && seo !== null ? JSON.stringify(seo) : JSON.stringify({ title: pageData.meta_title, description: pageData.meta_description }))
    : null;

  const res = await pool.query(
    `UPDATE cms_pages
     SET title = COALESCE($1, title),
         content_draft = COALESCE($2::jsonb, content_draft),
         seo_draft = COALESCE($3::jsonb, seo_draft),
         is_published = COALESCE($4, is_published),
         updated_by = $5,
         updated_at = NOW()
     WHERE id = $6 OR slug = $6
     RETURNING *`,
    [title, contentJson, seoJson, is_published, adminEmail, id]
  );

  if (res.rows.length === 0) {
    throw new Error(`Page "${id}" not found.`);
  }

  return res.rows[0];
}

export async function deletePage(id: string): Promise<boolean> {
  const protectedPages = ['page_about_us', 'page_contact', 'page_privacy_policy', 'about-us', 'contact', 'privacy-policy'];
  if (protectedPages.includes(id)) {
    throw new Error(`Core system page "${id}" cannot be deleted.`);
  }

  const res = await pool.query('DELETE FROM cms_pages WHERE id = $1 OR slug = $1', [id]);
  return (res.rowCount || 0) > 0;
}

// -----------------------------------------------------------------------------
// 6. Centralized Media Library with Safe Reference Protection
// -----------------------------------------------------------------------------

export async function getMediaLibrary(search?: string, folder?: string): Promise<MediaAssetRecord[]> {
  let query = 'SELECT * FROM media_assets WHERE 1=1';
  const params: any[] = [];

  if (folder && folder !== 'all') {
    params.push(folder);
    query += ` AND folder = $${params.length}`;
  }

  if (search) {
    params.push(`%${search.toLowerCase()}%`);
    query += ` AND (LOWER(filename) LIKE $${params.length} OR LOWER(alt_text) LIKE $${params.length})`;
  }

  query += ' ORDER BY created_at DESC LIMIT 200';
  const res = await pool.query(query, params);
  return res.rows;
}

export async function addMediaAsset(asset: Partial<MediaAssetRecord>, adminEmail = 'atelier@waak.in'): Promise<MediaAssetRecord> {
  const id = asset.id || `med_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
  const filename = asset.filename || 'asset.jpg';
  const url = asset.url;
  if (!url) throw new Error('Asset URL is required.');

  const res = await pool.query(
    `INSERT INTO media_assets (id, filename, url, public_id, file_type, size_bytes, width, height, alt_text, folder, created_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
     ON CONFLICT (id) DO UPDATE SET url = EXCLUDED.url, alt_text = EXCLUDED.alt_text
     RETURNING *`,
    [
      id,
      filename,
      url,
      asset.public_id || '',
      asset.file_type || 'image',
      asset.size_bytes || 0,
      asset.width || 0,
      asset.height || 0,
      asset.alt_text || '',
      asset.folder || 'general',
      adminEmail,
    ]
  );

  return res.rows[0];
}

export async function deleteMediaAsset(id: string): Promise<boolean> {
  // 1. Fetch asset record
  const assetRes = await pool.query('SELECT * FROM media_assets WHERE id = $1', [id]);
  if (assetRes.rows.length === 0) {
    throw new Error('Media asset not found.');
  }

  const asset = assetRes.rows[0];
  const assetUrl = asset.url;

  // 2. Reference Protection Guard: Verify if media asset is currently used in products
  const productRefCheck = await pool.query(
    `SELECT id, title FROM products 
     WHERE thumbnail = $1 OR $1 = ANY(images)
     LIMIT 5`,
    [assetUrl]
  );

  if (productRefCheck.rows.length > 0) {
    const titles = productRefCheck.rows.map((p) => p.title).join(', ');
    throw new Error(
      `Cannot delete "${asset.filename}" because it is currently assigned as primary photo or gallery image on active product(s): ${titles}.`
    );
  }

  // 3. Reference Protection Guard: Verify if media asset is used in published CMS sections
  const cmsSectionCheck = await pool.query(
    `SELECT id FROM cms_sections 
     WHERE published_data::text LIKE $1`,
    [`%${assetUrl}%`]
  );

  if (cmsSectionCheck.rows.length > 0) {
    const sectionIds = cmsSectionCheck.rows.map((s) => s.id).join(', ');
    throw new Error(
      `Cannot delete "${asset.filename}" because it is currently published in website section(s): ${sectionIds}.`
    );
  }

  const res = await pool.query('DELETE FROM media_assets WHERE id = $1', [id]);
  return (res.rowCount || 0) > 0;
}
