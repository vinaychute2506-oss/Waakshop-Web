import { Router, Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import jwt from 'jsonwebtoken';
import { adminAuth } from '../middleware/auth';
import { config } from '../config';
import { uploadImageBuffer } from '../services/cloudinary';
import { isValidImageBytes } from '../services/bulkImport';
import {
  getPublishedHomepage,
  getPublishedSettings,
  getPublishedPageBySlug,
  getDraftPreviewPayload,
  getAllSections,
  getSectionById,
  updateSectionDraft,
  publishAllCmsContent,
  restoreCmsVersion,
  getVersionsList,
  getAllPages,
  getPageById,
  createPage,
  updatePageDraft,
  deletePage,
  getMediaLibrary,
  addMediaAsset,
  deleteMediaAsset,
} from '../services/cms';

const uploadMemory = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 }, // 25 MB max per upload
});

// Helper to authenticate preview via header or query token
function verifyPreviewAuth(req: Request): boolean {
  let token = req.headers.authorization?.split(' ')[1];
  if (!token && typeof req.query.token === 'string') {
    token = req.query.token;
  }
  if (!token) return false;

  const secret = config.jwtSecret || process.env.ADMIN_JWT_SECRET || process.env.JWT_SECRET || 'waak_luxury_jwt_secret_key_2026_super_secure';
  try {
    const decoded = jwt.verify(token, secret) as any;
    return decoded && decoded.role === 'admin';
  } catch {
    return false;
  }
}

// -----------------------------------------------------------------------------
// STOREFRONT ROUTER (/store/cms/*)
// -----------------------------------------------------------------------------
const storeCmsRouter = Router();

// GET /store/cms/homepage
storeCmsRouter.get('/homepage', async (_req: Request, res: Response) => {
  try {
    const data = await getPublishedHomepage();
    res.json({ homepage: data, ...data });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to retrieve published homepage content' });
  }
});

// GET /store/cms/settings
storeCmsRouter.get('/settings', async (_req: Request, res: Response) => {
  try {
    const settings = await getPublishedSettings();
    res.json({ settings });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to retrieve published website settings' });
  }
});

// GET /store/cms/pages/:slug
storeCmsRouter.get('/pages/:slug', async (req: Request, res: Response) => {
  try {
    const page = await getPublishedPageBySlug(String(req.params.slug));
    if (!page) {
      res.status(404).json({ error: `Page "${req.params.slug}" not found or unpublished.` });
      return;
    }
    res.json({ page });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to retrieve page content' });
  }
});

// GET /store/cms/preview (Authenticated Draft Preview)
storeCmsRouter.get('/preview', async (req: Request, res: Response) => {
  if (!verifyPreviewAuth(req)) {
    res.status(401).json({ error: 'Unauthorized. An active administrator session token is required to preview draft CMS changes.' });
    return;
  }

  try {
    const previewData = await getDraftPreviewPayload();
    res.json(previewData);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to generate CMS draft preview' });
  }
});

// -----------------------------------------------------------------------------
// ADMIN ROUTER (/admin/cms/*)
// -----------------------------------------------------------------------------
const adminCmsRouter = Router();

// Preview endpoint also mounted under admin
adminCmsRouter.get('/preview', adminAuth, async (_req: Request, res: Response) => {
  try {
    const previewData = await getDraftPreviewPayload();
    res.json(previewData);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to generate CMS draft preview' });
  }
});

// Sections Management
adminCmsRouter.get('/sections', adminAuth, async (_req: Request, res: Response) => {
  try {
    const sections = await getAllSections();
    res.json({ sections });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch CMS sections' });
  }
});

adminCmsRouter.get('/sections/:id', adminAuth, async (req: Request, res: Response) => {
  try {
    const section = await getSectionById(String(req.params.id));
    if (!section) {
      res.status(404).json({ error: `Section "${req.params.id}" not found.` });
      return;
    }
    res.json({ section });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch CMS section' });
  }
});

adminCmsRouter.put('/sections/:id', adminAuth, async (req: Request, res: Response) => {
  try {
    const adminEmail = (req as any).admin?.email || 'atelier@waak.in';
    const draftData = req.body.draft_data !== undefined ? req.body.draft_data : req.body;
    const updated = await updateSectionDraft(String(req.params.id), draftData, adminEmail);
    res.json({ success: true, section: updated, message: `Draft updated for section "${req.params.id}".` });
  } catch (err: any) {
    res.status(400).json({ error: err.message || 'Failed to update section draft' });
  }
});

// Atomic Publishing & Version History
adminCmsRouter.post('/publish', adminAuth, async (req: Request, res: Response) => {
  try {
    const adminEmail = (req as any).admin?.email || 'atelier@waak.in';
    const description = req.body.description || 'Live Storefront Content Publishing';
    const result = await publishAllCmsContent(adminEmail, description);
    res.json({
      success: true,
      version_id: result.version_id,
      version_number: result.version_number,
      published_at: result.published_at,
      message: `All draft CMS changes successfully published to live storefront (Version #${result.version_number}).`,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Atomic CMS publishing failed.' });
  }
});

adminCmsRouter.get('/versions', adminAuth, async (_req: Request, res: Response) => {
  try {
    const versions = await getVersionsList();
    res.json({ versions, count: versions.length });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch version history' });
  }
});

adminCmsRouter.get('/publish/history', adminAuth, async (_req: Request, res: Response) => {
  try {
    const versions = await getVersionsList();
    res.json({ versions, count: versions.length });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch version history' });
  }
});

adminCmsRouter.post('/versions/:id/restore', adminAuth, async (req: Request, res: Response) => {
  try {
    const adminEmail = (req as any).admin?.email || 'atelier@waak.in';
    const result = await restoreCmsVersion(String(req.params.id), adminEmail);
    res.json({
      success: true,
      restored_version: result.restored_version,
      new_version_id: result.new_version_id,
      message: `Successfully rolled back storefront content to Version #${result.restored_version}.`,
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message || 'Failed to restore version snapshot' });
  }
});

// Dynamic Pages Management
adminCmsRouter.get('/pages', adminAuth, async (_req: Request, res: Response) => {
  try {
    const pages = await getAllPages(true);
    res.json({ pages, count: pages.length });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch pages' });
  }
});

adminCmsRouter.get('/pages/:id', adminAuth, async (req: Request, res: Response) => {
  try {
    const page = await getPageById(String(req.params.id));
    if (!page) {
      res.status(404).json({ error: 'Page not found' });
      return;
    }
    res.json({ page });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch page details' });
  }
});

adminCmsRouter.post('/pages', adminAuth, async (req: Request, res: Response) => {
  try {
    const adminEmail = (req as any).admin?.email || 'atelier@waak.in';
    const newPage = await createPage(req.body, adminEmail);
    res.status(201).json({ success: true, page: newPage, message: `Created page "${newPage.title}".` });
  } catch (err: any) {
    res.status(400).json({ error: err.message || 'Failed to create page' });
  }
});

adminCmsRouter.put('/pages/:id', adminAuth, async (req: Request, res: Response) => {
  try {
    const adminEmail = (req as any).admin?.email || 'atelier@waak.in';
    const updated = await updatePageDraft(String(req.params.id), req.body, adminEmail);
    res.json({ success: true, page: updated, message: `Draft updated for page "${updated.title}".` });
  } catch (err: any) {
    res.status(400).json({ error: err.message || 'Failed to update page draft' });
  }
});

adminCmsRouter.delete('/pages/:id', adminAuth, async (req: Request, res: Response) => {
  try {
    const deleted = await deletePage(String(req.params.id));
    if (!deleted) {
      res.status(404).json({ error: 'Page not found or already removed' });
      return;
    }
    res.json({ success: true, message: `Page "${req.params.id}" successfully deleted.` });
  } catch (err: any) {
    res.status(400).json({ error: err.message || 'Failed to delete page' });
  }
});

// Centralized Media Library Management
adminCmsRouter.get('/media', adminAuth, async (req: Request, res: Response) => {
  try {
    const search = typeof req.query.q === 'string' ? req.query.q : undefined;
    const folder = typeof req.query.folder === 'string' ? req.query.folder : undefined;
    const assets = await getMediaLibrary(search, folder);
    res.json({ assets, count: assets.length });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to retrieve media library assets' });
  }
});

adminCmsRouter.post('/media/upload', adminAuth, uploadMemory.single('file'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No media file uploaded.' });
      return;
    }

    const ext = path.extname(req.file.originalname).toLowerCase();
    if (!isValidImageBytes(req.file.buffer, ext)) {
      res.status(400).json({ error: 'Invalid or unsupported image file format.' });
      return;
    }

    const folder = (req.body.folder || 'general').replace(/[^a-z0-9_-]/gi, '');
    const altText = req.body.alt_text || req.file.originalname.replace(/\.[^.]+$/, '');

    const uploaded = await uploadImageBuffer(req.file.buffer, req.file.originalname, `waak_occasionwear/${folder}`);

    const adminEmail = (req as any).admin?.email || 'atelier@waak.in';
    const asset = await addMediaAsset(
      {
        filename: req.file.originalname,
        url: uploaded.secure_url,
        public_id: uploaded.public_id,
        file_type: 'image',
        size_bytes: req.file.size,
        width: uploaded.width || 0,
        height: uploaded.height || 0,
        alt_text: altText,
        folder,
      },
      adminEmail
    );

    res.status(201).json({ success: true, asset, message: `Uploaded "${asset.filename}" to Media Library.` });
  } catch (err: any) {
    console.error('Media upload error:', err);
    res.status(500).json({ error: err.message || 'Media upload failed' });
  }
});

adminCmsRouter.delete('/media/:id', adminAuth, async (req: Request, res: Response) => {
  try {
    await deleteMediaAsset(String(req.params.id));
    res.json({ success: true, message: `Media asset "${req.params.id}" deleted from library.` });
  } catch (err: any) {
    res.status(400).json({ error: err.message || 'Cannot delete media asset' });
  }
});

export { storeCmsRouter, adminCmsRouter };
