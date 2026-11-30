// =========================================================================
// WAAK Atelier — Website CMS Admin Client Logic
// Extracted from adminHtml.ts to eliminate nested template-literal escaping
// and enforce safe DOM rendering & event delegation.
// =========================================================================

let currentCmsSections = [];
let currentCmsPages = [];
let currentCmsMedia = [];
let currentCmsVersions = [];
let currentEditingPage = null;
let cmsSectionsListState = [];

function isSafeMediaUrl(rawUrl) {
  if (typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  // Allow root-relative paths like /assets/... but disallow protocol-relative //
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return true;
  }
  try {
    const parsed = new URL(trimmed, window.location.origin);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch (_e) {
    return false;
  }
}

function sanitizeMediaUrl(rawUrl, fallback) {
  const defaultFallback = fallback || (typeof FALLBACK_THUMB !== 'undefined' ? FALLBACK_THUMB : '/assets/campaign-hero-palace.jpg');
  return isSafeMediaUrl(rawUrl) ? rawUrl.trim() : defaultFallback;
}

function setDraftPendingBadge(text, color) {
  const badge = document.getElementById('cms-draft-badge');
  if (badge) {
    badge.textContent = text;
    badge.style.color = color;
  }
}

function switchCmsSubtab(subtab) {
  const subtabs = ['hero', 'sections', 'media', 'pages', 'settings', 'seo', 'history'];
  subtabs.forEach(s => {
    const pane = document.getElementById('cms-pane-' + s);
    const btn = document.getElementById('cms-subtab-btn-' + s);
    if (pane) pane.style.display = s === subtab ? 'block' : 'none';
    if (btn) btn.className = 'tab-btn ' + (s === subtab ? 'active' : '');
  });
  if (subtab === 'media') loadMediaLibrary();
  if (subtab === 'pages') loadCmsPages();
  if (subtab === 'history') loadCmsVersions();
}

async function loadCmsData() {
  try {
    const res = await fetch('/admin/cms/sections', {
      headers: { 'Authorization': 'Bearer ' + adminToken }
    });
    if (!res.ok) throw new Error('Failed to load CMS sections');
    const data = await res.json();
    currentCmsSections = data.sections || [];
    populateCmsForms();
    loadCmsVersions();
  } catch (err) {
    showToast(err.message, true);
  }
}

function populateCmsForms() {
  const secMap = {};
  currentCmsSections.forEach(s => {
    secMap[s.id] = s.draft_data || s.published_data;
  });

  // 1. Hero
  const hero = secMap['homepage_hero'] || {};
  document.getElementById('cms-hero-eyebrow').value = hero.eyebrow || '';
  document.getElementById('cms-hero-title').value = hero.title || '';
  document.getElementById('cms-hero-subtitle').value = hero.subtitle || '';
  document.getElementById('cms-hero-media-type').value = hero.media_type || 'image';
  document.getElementById('cms-hero-media-url').value = hero.media_url || '/assets/campaign-hero-palace.jpg';
  document.getElementById('cms-hero-cta-text').value = hero.cta_text || 'Explore The Collection';
  document.getElementById('cms-hero-cta-link').value = hero.cta_link || '#collection-section';
  document.getElementById('cms-hero-sec-text').value = hero.secondary_cta_text || 'The Bridal Dossier →';
  document.getElementById('cms-hero-sec-link').value = hero.secondary_cta_link || 'Indian Wear';
  document.getElementById('cms-hero-align').value = hero.text_align || 'center';
  document.getElementById('cms-hero-opacity').value = hero.overlay_opacity !== undefined ? hero.overlay_opacity : 0.65;
  document.getElementById('cms-hero-opacity-val').textContent = hero.overlay_opacity !== undefined ? String(hero.overlay_opacity) : '0.65';
  document.getElementById('cms-hero-visible').checked = hero.is_visible !== false;
  updateHeroPreviewThumb();

  // 2. Sections
  renderCmsSectionsList(secMap['homepage_sections'] && secMap['homepage_sections'].sections);
  const bodhxConfig = (secMap['homepage_sections'] && secMap['homepage_sections'].bodhx_config) || {};
  document.getElementById('cms-bodhx-enabled').checked = bodhxConfig.enabled !== false;
  document.getElementById('cms-bodhx-title').value = bodhxConfig.title || 'BodhX AI Shopping Concierge';
  document.getElementById('cms-bodhx-subtitle').value = bodhxConfig.subtitle || 'Personalized styling recommendations, bespoke fit consultations, and fabric guidance.';
  document.getElementById('cms-bodhx-prompts').value = (bodhxConfig.prompts || [
    'I am looking for an Ivory Sherwani for a royal evening wedding',
    'What are the best fabrics for summer occasionwear?',
    'How does bespoke alteration work at WAAK?'
  ]).join('\n');

  // 3. Settings
  const setts = secMap['global_settings'] || {};
  document.getElementById('cms-setting-announcement-enabled').checked = setts.announcement_enabled !== false;
  document.getElementById('cms-setting-announcement-bar').value = setts.announcement_bar || '';
  document.getElementById('cms-setting-announcement-link').value = setts.announcement_link || '';
  document.getElementById('cms-setting-brand-name').value = setts.brand_name || 'WAAK Occasionwear';
  document.getElementById('cms-setting-email').value = setts.contact_email || 'atelier@waak.in';
  document.getElementById('cms-setting-phone').value = setts.contact_phone || '+91 98765 43210';
  document.getElementById('cms-setting-address').value = setts.physical_address || 'WAAK Flagship Atelier, Defence Colony, New Delhi, India';
  document.getElementById('cms-setting-gstin').value = setts.gstin || '07AAAAA0000A1Z5';
  document.getElementById('cms-setting-copyright').value = setts.copyright_text || '© 2026 WAAK Occasionwear. All Royal Rights Reserved.';
  const soc = setts.social_links || {};
  document.getElementById('cms-setting-instagram').value = soc.instagram || 'https://instagram.com/waak.in';
  document.getElementById('cms-setting-facebook').value = soc.facebook || 'https://facebook.com/waak';

  // 4. SEO
  const seo = secMap['seo_homepage'] || {};
  document.getElementById('cms-seo-title').value = seo.meta_title || '';
  document.getElementById('cms-seo-description').value = seo.meta_description || '';
  document.getElementById('cms-seo-og').value = seo.og_image || '/assets/campaign-hero-palace.jpg';
  document.getElementById('cms-seo-canonical').value = seo.canonical_url || 'https://waakshop.com';
  updateSeoPreview();
}

function updateHeroPreviewThumb() {
  const urlInput = document.getElementById('cms-hero-media-url').value;
  const safeUrl = sanitizeMediaUrl(urlInput, '/assets/campaign-hero-palace.jpg');
  const thumb = document.getElementById('cms-hero-thumb-preview');
  if (thumb) thumb.src = safeUrl;
  const eb = document.getElementById('cms-hero-preview-eyebrow');
  if (eb) eb.textContent = document.getElementById('cms-hero-eyebrow').value || 'WAAK ATELIER';
  const head = document.getElementById('cms-hero-preview-heading');
  if (head) head.textContent = document.getElementById('cms-hero-title').value || 'Imperial Heritage';
}

async function saveCmsHeroDraft() {
  const rawMediaUrl = document.getElementById('cms-hero-media-url').value.trim();
  if (rawMediaUrl && !isSafeMediaUrl(rawMediaUrl)) {
    showToast('Invalid Hero Media URL. Use a relative /path or http(s):// URL.', true);
    return;
  }

  const heroData = {
    eyebrow: document.getElementById('cms-hero-eyebrow').value,
    title: document.getElementById('cms-hero-title').value,
    subtitle: document.getElementById('cms-hero-subtitle').value,
    media_type: document.getElementById('cms-hero-media-type').value,
    media_url: rawMediaUrl || '/assets/campaign-hero-palace.jpg',
    cta_text: document.getElementById('cms-hero-cta-text').value,
    cta_link: document.getElementById('cms-hero-cta-link').value,
    secondary_cta_text: document.getElementById('cms-hero-sec-text').value,
    secondary_cta_link: document.getElementById('cms-hero-sec-link').value,
    text_align: document.getElementById('cms-hero-align').value,
    overlay_opacity: parseFloat(document.getElementById('cms-hero-opacity').value),
    is_visible: document.getElementById('cms-hero-visible').checked
  };

  try {
    const res = await fetch('/admin/cms/sections/homepage_hero', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + adminToken },
      body: JSON.stringify({ draft_data: heroData })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to save hero draft');
    showToast('Hero Banner draft saved successfully.');
    setDraftPendingBadge('Draft: Changes Pending', '#ef6c00');
  } catch (err) {
    showToast(err.message, true);
  }
}

function renderCmsSectionsList(sections) {
  cmsSectionsListState = sections || [
    { id: 'curtain_reveal', label: 'Cinematic Velvet Curtain Reveal', enabled: true, display_order: 1 },
    { id: 'hero_banner', label: 'Editorial Hero Banner', enabled: true, display_order: 2 },
    { id: 'category_circles', label: 'Refined Category Navigation Circles', enabled: true, display_order: 3 },
    { id: 'new_arrivals', label: 'Just In — New Arrivals Showcase', enabled: true, display_order: 4, title: 'NEW ARRIVALS', eyebrow: 'JUST IN', limit: 4 },
    { id: 'shop_by_occasion', label: 'Curated Occasion Wear Grid', enabled: true, display_order: 5, title: 'Shop by Occasion', eyebrow: 'CURATED FOR CELEBRATIONS' },
    { id: 'collection_catalog', label: 'The WAAK Wardrobe (Product Catalog & Filters)', enabled: true, display_order: 6, title: 'Explore the Collection', eyebrow: 'THE WAAK WARDROBE' },
    { id: 'bodhx_assistant', label: 'BodhX AI Shopping Concierge', enabled: true, display_order: 7, title: 'BodhX AI Shopping Concierge' }
  ];

  const container = document.getElementById('cms-sections-container');
  if (!container) return;
  container.replaceChildren();

  cmsSectionsListState.forEach((sec, idx) => {
    const row = document.createElement('div');
    row.style.cssText = 'background:var(--bg-card); border:1px solid var(--border-gold); padding:12px 18px; border-radius:2px; display:flex; justify-content:space-between; align-items:center;';

    const left = document.createElement('div');
    left.style.cssText = 'display:flex; align-items:center; gap:12px;';

    const orderSpan = document.createElement('span');
    orderSpan.style.cssText = 'font-family:monospace; color:var(--accent-gold); font-weight:700;';
    orderSpan.textContent = '#' + (idx + 1);

    const meta = document.createElement('div');
    const titleDiv = document.createElement('div');
    titleDiv.style.cssText = 'font-weight:600; font-size:13px; color:var(--text-ivory);';
    titleDiv.textContent = sec.label || '';

    const idDiv = document.createElement('div');
    idDiv.style.cssText = 'font-size:11px; color:var(--text-muted); font-family:monospace;';
    idDiv.textContent = 'id: ' + (sec.id || '');

    meta.appendChild(titleDiv);
    meta.appendChild(idDiv);
    left.appendChild(orderSpan);
    left.appendChild(meta);

    const right = document.createElement('div');
    right.style.cssText = 'display:flex; align-items:center; gap:14px;';

    const label = document.createElement('label');
    label.className = 'checkbox-label';
    label.style.fontSize = '12px';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = Boolean(sec.enabled);
    checkbox.dataset.action = 'toggle-section';
    checkbox.dataset.idx = String(idx);

    const enabledSpan = document.createElement('span');
    enabledSpan.textContent = 'Enabled';

    label.appendChild(checkbox);
    label.appendChild(enabledSpan);

    const upBtn = document.createElement('button');
    upBtn.className = 'btn btn-outline';
    upBtn.style.cssText = 'padding:4px 8px; font-size:11px;';
    upBtn.textContent = '▲';
    upBtn.dataset.action = 'move-section';
    upBtn.dataset.idx = String(idx);
    upBtn.dataset.dir = '-1';
    if (idx === 0) {
      upBtn.disabled = true;
      upBtn.style.opacity = '0.3';
    }

    const downBtn = document.createElement('button');
    downBtn.className = 'btn btn-outline';
    downBtn.style.cssText = 'padding:4px 8px; font-size:11px;';
    downBtn.textContent = '▼';
    downBtn.dataset.action = 'move-section';
    downBtn.dataset.idx = String(idx);
    downBtn.dataset.dir = '1';
    if (idx === cmsSectionsListState.length - 1) {
      downBtn.disabled = true;
      downBtn.style.opacity = '0.3';
    }

    right.appendChild(label);
    right.appendChild(upBtn);
    right.appendChild(downBtn);

    row.appendChild(left);
    row.appendChild(right);
    container.appendChild(row);
  });
}

function toggleSectionState(idx) {
  if (cmsSectionsListState[idx]) {
    cmsSectionsListState[idx].enabled = !cmsSectionsListState[idx].enabled;
  }
}

function moveSection(idx, direction) {
  const targetIdx = idx + direction;
  if (targetIdx < 0 || targetIdx >= cmsSectionsListState.length) return;
  const temp = cmsSectionsListState[idx];
  cmsSectionsListState[idx] = cmsSectionsListState[targetIdx];
  cmsSectionsListState[targetIdx] = temp;
  cmsSectionsListState.forEach((s, i) => { s.display_order = i + 1; });
  renderCmsSectionsList(cmsSectionsListState);
}

async function saveCmsSectionsDraft() {
  const bodhxConfig = {
    enabled: document.getElementById('cms-bodhx-enabled').checked,
    title: document.getElementById('cms-bodhx-title').value,
    subtitle: document.getElementById('cms-bodhx-subtitle').value,
    prompts: document.getElementById('cms-bodhx-prompts').value.split('\n').map(p => p.trim()).filter(Boolean)
  };

  const payload = {
    sections: cmsSectionsListState,
    bodhx_config: bodhxConfig
  };

  try {
    const res = await fetch('/admin/cms/sections/homepage_sections', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + adminToken },
      body: JSON.stringify({ draft_data: payload })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to save section ordering');
    showToast('Section order & BodhX configuration draft saved.');
    setDraftPendingBadge('Draft: Changes Pending', '#ef6c00');
  } catch (err) {
    showToast(err.message, true);
  }
}

async function saveCmsSettingsDraft() {
  const settingsData = {
    brand_name: document.getElementById('cms-setting-brand-name').value,
    announcement_enabled: document.getElementById('cms-setting-announcement-enabled').checked,
    announcement_bar: document.getElementById('cms-setting-announcement-bar').value,
    announcement_link: document.getElementById('cms-setting-announcement-link').value,
    contact_email: document.getElementById('cms-setting-email').value,
    contact_phone: document.getElementById('cms-setting-phone').value,
    physical_address: document.getElementById('cms-setting-address').value,
    gstin: document.getElementById('cms-setting-gstin').value,
    copyright_text: document.getElementById('cms-setting-copyright').value,
    social_links: {
      instagram: document.getElementById('cms-setting-instagram').value,
      facebook: document.getElementById('cms-setting-facebook').value
    }
  };

  try {
    const res = await fetch('/admin/cms/sections/global_settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + adminToken },
      body: JSON.stringify({ draft_data: settingsData })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to save settings');
    showToast('Brand & Navigation settings draft saved.');
    setDraftPendingBadge('Draft: Changes Pending', '#ef6c00');
  } catch (err) {
    showToast(err.message, true);
  }
}

function updateSeoPreview() {
  const title = document.getElementById('cms-seo-title').value || '';
  const desc = document.getElementById('cms-seo-description').value || '';
  const og = sanitizeMediaUrl(document.getElementById('cms-seo-og').value, '/assets/campaign-hero-palace.jpg');
  const canon = document.getElementById('cms-seo-canonical').value || 'https://waakshop.com';

  document.getElementById('cms-seo-title-count').textContent = title.length + ' / 60 chars';
  document.getElementById('cms-seo-desc-count').textContent = desc.length + ' / 160 chars';

  document.getElementById('seo-preview-title').textContent = title || 'WAAK | Luxury Indian Occasionwear';
  document.getElementById('seo-preview-desc').textContent = desc || 'Handcrafted raw silk sherwanis and occasionwear.';
  document.getElementById('seo-preview-url').textContent = canon;
  document.getElementById('seo-preview-og-img').src = og;
  document.getElementById('seo-preview-og-title').textContent = title;
}

async function saveCmsSeoDraft() {
  const rawOg = document.getElementById('cms-seo-og').value.trim();
  if (rawOg && !isSafeMediaUrl(rawOg)) {
    showToast('Invalid OG Image URL. Use a relative /path or http(s):// URL.', true);
    return;
  }

  const seoData = {
    meta_title: document.getElementById('cms-seo-title').value,
    meta_description: document.getElementById('cms-seo-description').value,
    og_image: rawOg || '/assets/campaign-hero-palace.jpg',
    canonical_url: document.getElementById('cms-seo-canonical').value
  };

  try {
    const res = await fetch('/admin/cms/sections/seo_homepage', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + adminToken },
      body: JSON.stringify({ draft_data: seoData })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to save SEO draft');
    showToast('SEO Metadata draft saved.');
    setDraftPendingBadge('Draft: Changes Pending', '#ef6c00');
  } catch (err) {
    showToast(err.message, true);
  }
}

// Media Library
async function loadMediaLibrary() {
  try {
    const res = await fetch('/admin/cms/media', {
      headers: { 'Authorization': 'Bearer ' + adminToken }
    });
    const data = await res.json();
    currentCmsMedia = data.assets || [];
    filterMediaGrid();
  } catch (err) {
    showToast(err.message, true);
  }
}

function filterMediaGrid() {
  const q = (document.getElementById('cms-media-search').value || '').toLowerCase().trim();
  const folder = document.getElementById('cms-media-filter-folder').value;

  const filtered = currentCmsMedia.filter(a => {
    if (folder !== 'all' && a.folder !== folder) return false;
    if (q) {
      const matchName = (a.filename || '').toLowerCase().includes(q);
      const matchAlt = (a.alt_text || '').toLowerCase().includes(q);
      if (!matchName && !matchAlt) return false;
    }
    return true;
  });

  const grid = document.getElementById('cms-media-grid');
  const countLabel = document.getElementById('cms-media-count-label');
  if (countLabel) countLabel.textContent = filtered.length + ' of ' + currentCmsMedia.length + ' assets';

  if (!grid) return;
  grid.replaceChildren();

  if (filtered.length === 0) {
    const empty = document.createElement('div');
    empty.style.cssText = 'grid-column:1/-1; text-align:center; padding:32px; color:var(--text-muted);';
    empty.textContent = 'No media assets found in this folder';
    grid.appendChild(empty);
    return;
  }

  filtered.forEach(a => {
    const sizeKb = Math.round((a.size_bytes || 0) / 1024);
    const safeUrl = sanitizeMediaUrl(a.url);

    const card = document.createElement('div');
    card.style.cssText = 'background:var(--bg-card); border:1px solid var(--border-gold); border-radius:2px; overflow:hidden; display:flex; flex-direction:column;';

    const thumbBox = document.createElement('div');
    thumbBox.style.cssText = 'position:relative; width:100%; height:130px; background:#120507;';

    const img = document.createElement('img');
    img.src = safeUrl;
    img.alt = a.alt_text || a.filename || 'Media asset';
    img.style.cssText = 'width:100%; height:100%; object-fit:cover;';
    img.addEventListener('error', () => {
      if (typeof FALLBACK_THUMB !== 'undefined') img.src = FALLBACK_THUMB;
    });

    const folderBadge = document.createElement('span');
    folderBadge.style.cssText = 'position:absolute; top:4px; left:4px; background:rgba(18,5,7,0.85); font-size:9px; color:var(--accent-gold); padding:2px 6px; border-radius:2px; text-transform:uppercase;';
    folderBadge.textContent = a.folder || 'general';

    thumbBox.appendChild(img);
    thumbBox.appendChild(folderBadge);

    const body = document.createElement('div');
    body.style.cssText = 'padding:10px 12px; flex:1; display:flex; flex-direction:column; justify-content:space-between;';

    const info = document.createElement('div');
    info.style.marginBottom = '8px';

    const fname = document.createElement('div');
    fname.style.cssText = 'font-size:12px; font-weight:600; color:var(--text-ivory); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;';
    fname.title = a.filename || '';
    fname.textContent = a.filename || 'unnamed';

    const dims = document.createElement('div');
    dims.style.cssText = 'font-size:10px; color:var(--text-muted); font-family:monospace;';
    dims.textContent = (a.width || 0) + 'x' + (a.height || 0) + ' px · ' + sizeKb + ' KB';

    info.appendChild(fname);
    info.appendChild(dims);

    const actions = document.createElement('div');
    actions.style.cssText = 'display:flex; justify-content:space-between; gap:6px;';

    const copyBtn = document.createElement('button');
    copyBtn.className = 'btn btn-outline';
    copyBtn.style.cssText = 'padding:3px 8px; font-size:10px; flex:1;';
    copyBtn.textContent = 'Copy URL';
    copyBtn.dataset.action = 'copy-media-url';
    copyBtn.dataset.url = safeUrl;

    const delBtn = document.createElement('button');
    delBtn.className = 'btn btn-outline';
    delBtn.style.cssText = 'padding:3px 8px; font-size:10px; color:#ef9a9a; border-color:rgba(239,83,80,0.4);';
    delBtn.textContent = '✕';
    delBtn.dataset.action = 'delete-media';
    delBtn.dataset.id = String(a.id);

    actions.appendChild(copyBtn);
    actions.appendChild(delBtn);

    body.appendChild(info);
    body.appendChild(actions);

    card.appendChild(thumbBox);
    card.appendChild(body);
    grid.appendChild(card);
  });
}

async function handleMediaUploadSubmit() {
  const fileInput = document.getElementById('cms-media-file');
  const file = fileInput.files && fileInput.files[0];
  if (!file) {
    showToast('Please select an image file to upload.', true);
    return;
  }

  const folder = document.getElementById('cms-media-folder').value;
  const alt = document.getElementById('cms-media-alt').value;
  const btn = document.getElementById('btn-upload-media');
  btn.disabled = true;
  btn.textContent = 'Uploading...';

  const formData = new FormData();
  formData.append('file', file);
  formData.append('folder', folder);
  formData.append('alt_text', alt);

  try {
    const res = await fetch('/admin/cms/media/upload', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + adminToken },
      body: formData
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Upload failed');
    showToast('Uploaded "' + file.name + '" to Media Library.');
    fileInput.value = '';
    document.getElementById('cms-media-alt').value = '';
    loadMediaLibrary();
  } catch (err) {
    showToast(err.message, true);
  } finally {
    btn.disabled = false;
    btn.textContent = '✦ Upload to Cloudinary';
  }
}

async function deleteMediaAsset(id) {
  if (!confirm('Delete this media asset from the library?')) return;
  try {
    const res = await fetch('/admin/cms/media/' + encodeURIComponent(id), {
      method: 'DELETE',
      headers: { 'Authorization': 'Bearer ' + adminToken }
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to delete asset');
    showToast('Media asset removed.');
    loadMediaLibrary();
  } catch (err) {
    showToast(err.message, true);
  }
}

function copyToClipboard(text) {
  navigator.clipboard.writeText(text);
  showToast('Copied media URL to clipboard: ' + text);
}

// Pages & Policies
async function loadCmsPages() {
  try {
    const res = await fetch('/admin/cms/pages', {
      headers: { 'Authorization': 'Bearer ' + adminToken }
    });
    const data = await res.json();
    currentCmsPages = data.pages || [];
    renderCmsPagesTable();
  } catch (err) {
    showToast(err.message, true);
  }
}

function renderCmsPagesTable() {
  const tbody = document.getElementById('cms-pages-tbody');
  if (!tbody) return;
  tbody.replaceChildren();

  if (currentCmsPages.length === 0) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 6;
    td.style.cssText = 'text-align:center; padding:24px; color:var(--text-muted);';
    td.textContent = 'No custom editorial pages found';
    tr.appendChild(td);
    tbody.appendChild(tr);
    return;
  }

  currentCmsPages.forEach(p => {
    const isProtected = Boolean(p.is_system_protected);
    const updated = p.updated_at ? new Date(p.updated_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

    const tr = document.createElement('tr');

    const titleTd = document.createElement('td');
    titleTd.style.cssText = 'font-weight:600; color:var(--text-ivory);';
    titleTd.textContent = p.title || '';

    const slugTd = document.createElement('td');
    slugTd.style.cssText = 'font-family:monospace; color:var(--accent-gold);';
    slugTd.textContent = '/' + (p.slug || '');

    const statusTd = document.createElement('td');
    const statusBadge = document.createElement('span');
    statusBadge.className = p.is_published ? 'status-badge badge-published' : 'status-badge badge-draft';
    statusBadge.textContent = p.is_published ? 'PUBLISHED' : 'DRAFT';
    statusTd.appendChild(statusBadge);

    const typeTd = document.createElement('td');
    const typeBadge = document.createElement('span');
    typeBadge.className = 'tag-pill';
    if (isProtected) typeBadge.style.color = 'var(--accent-gold)';
    typeBadge.textContent = isProtected ? 'SYSTEM CORE' : 'CUSTOM';
    typeTd.appendChild(typeBadge);

    const updatedTd = document.createElement('td');
    updatedTd.textContent = updated;

    const actionsTd = document.createElement('td');
    actionsTd.style.textAlign = 'right';

    const editBtn = document.createElement('button');
    editBtn.className = 'btn btn-outline';
    editBtn.style.cssText = 'padding:4px 10px; font-size:11px; margin-right:6px;';
    editBtn.textContent = 'Edit';
    editBtn.dataset.action = 'edit-page';
    editBtn.dataset.pageId = String(p.id);
    actionsTd.appendChild(editBtn);

    if (!isProtected) {
      const delBtn = document.createElement('button');
      delBtn.className = 'btn btn-outline';
      delBtn.style.cssText = 'padding:4px 8px; font-size:11px; color:#ef9a9a; border-color:rgba(239,83,80,0.4);';
      delBtn.textContent = 'Delete';
      delBtn.dataset.action = 'delete-page';
      delBtn.dataset.pageId = String(p.id);
      actionsTd.appendChild(delBtn);
    }

    tr.appendChild(titleTd);
    tr.appendChild(slugTd);
    tr.appendChild(statusTd);
    tr.appendChild(typeTd);
    tr.appendChild(updatedTd);
    tr.appendChild(actionsTd);
    tbody.appendChild(tr);
  });
}

function openPageModal(pageId = null) {
  currentEditingPage = pageId ? currentCmsPages.find(p => p.id === pageId) : null;
  document.getElementById('cms-page-modal-title').textContent = currentEditingPage ? '✦ Edit Editorial Page' : '✦ Create New Editorial Page';
  document.getElementById('cms-page-input-title').value = currentEditingPage ? currentEditingPage.title : '';
  document.getElementById('cms-page-input-slug').value = currentEditingPage ? currentEditingPage.slug : '';
  document.getElementById('cms-page-input-slug').disabled = currentEditingPage ? Boolean(currentEditingPage.is_system_protected) : false;
  document.getElementById('cms-page-input-excerpt').value = currentEditingPage ? (currentEditingPage.excerpt || '') : '';
  document.getElementById('cms-page-input-content').value = currentEditingPage ? (currentEditingPage.content || '') : '';
  document.getElementById('cms-page-input-meta-title').value = currentEditingPage ? (currentEditingPage.meta_title || '') : '';
  document.getElementById('cms-page-input-meta-desc').value = currentEditingPage ? (currentEditingPage.meta_description || '') : '';
  document.getElementById('cms-page-input-published').checked = currentEditingPage ? Boolean(currentEditingPage.is_published) : true;
  document.getElementById('cms-page-modal').style.display = 'flex';
}

function autoGeneratePageSlug() {
  if (currentEditingPage && currentEditingPage.is_system_protected) return;
  const title = document.getElementById('cms-page-input-title').value;
  const slugInput = document.getElementById('cms-page-input-slug');
  if (!currentEditingPage || !slugInput.value) {
    slugInput.value = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }
}

function closePageModal() {
  document.getElementById('cms-page-modal').style.display = 'none';
  currentEditingPage = null;
}

async function savePageModalData() {
  const title = document.getElementById('cms-page-input-title').value.trim();
  const slug = document.getElementById('cms-page-input-slug').value.trim();
  if (!title || !slug) {
    showToast('Title and Slug are required.', true);
    return;
  }

  const payload = {
    title,
    slug,
    excerpt: document.getElementById('cms-page-input-excerpt').value,
    content: document.getElementById('cms-page-input-content').value,
    meta_title: document.getElementById('cms-page-input-meta-title').value,
    meta_description: document.getElementById('cms-page-input-meta-desc').value,
    is_published: document.getElementById('cms-page-input-published').checked
  };

  try {
    let res;
    if (currentEditingPage) {
      res = await fetch('/admin/cms/pages/' + encodeURIComponent(currentEditingPage.id), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + adminToken },
        body: JSON.stringify(payload)
      });
    } else {
      res = await fetch('/admin/cms/pages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + adminToken },
        body: JSON.stringify(payload)
      });
    }
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to save page');
    showToast('Page saved successfully.');
    closePageModal();
    loadCmsPages();
  } catch (err) {
    showToast(err.message, true);
  }
}

async function deleteCmsPage(id) {
  if (!confirm('Are you sure you want to permanently delete this page?')) return;
  try {
    const res = await fetch('/admin/cms/pages/' + encodeURIComponent(id), {
      method: 'DELETE',
      headers: { 'Authorization': 'Bearer ' + adminToken }
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to delete page');
    showToast('Page deleted.');
    loadCmsPages();
  } catch (err) {
    showToast(err.message, true);
  }
}

// Version History & Rollback
async function loadCmsVersions() {
  try {
    const res = await fetch('/admin/cms/publish/history', {
      headers: { 'Authorization': 'Bearer ' + adminToken }
    });
    const data = await res.json();
    currentCmsVersions = data.versions || [];
    renderCmsVersionsTable();
  } catch (err) {
    console.error('Error loading versions:', err);
  }
}

function renderCmsVersionsTable() {
  const tbody = document.getElementById('cms-versions-tbody');
  if (!tbody) return;
  tbody.replaceChildren();

  if (currentCmsVersions.length === 0) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 5;
    td.style.cssText = 'text-align:center; padding:24px; color:var(--text-muted);';
    td.textContent = 'No publication snapshots recorded yet';
    tr.appendChild(td);
    tbody.appendChild(tr);
    return;
  }

  const latestVer = currentCmsVersions[0] && currentCmsVersions[0].version_number;
  if (latestVer) {
    const badge = document.getElementById('cms-live-version-badge');
    if (badge) badge.textContent = 'Live Version: #' + latestVer;
  }

  currentCmsVersions.forEach((v, idx) => {
    const isCurrent = idx === 0;
    const pubDate = new Date(v.created_at).toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short'
    });

    const tr = document.createElement('tr');

    const verTd = document.createElement('td');
    const verStrong = document.createElement('strong');
    verStrong.style.cssText = 'color:var(--accent-gold); font-size:13px;';
    verStrong.textContent = 'Version #' + v.version_number;
    verTd.appendChild(verStrong);

    if (isCurrent) {
      verTd.appendChild(document.createTextNode(' '));
      const activeSpan = document.createElement('span');
      activeSpan.className = 'status-badge badge-published';
      activeSpan.style.fontSize = '9px';
      activeSpan.textContent = 'ACTIVE LIVE';
      verTd.appendChild(activeSpan);
    }

    const dateTd = document.createElement('td');
    dateTd.textContent = pubDate;

    const authorTd = document.createElement('td');
    authorTd.style.cssText = 'font-family:monospace; color:var(--text-muted);';
    authorTd.textContent = v.published_by || v.created_by || '';

    const descTd = document.createElement('td');
    descTd.textContent = v.description || 'Routine website content publication';

    const actionTd = document.createElement('td');
    actionTd.style.textAlign = 'right';

    if (!isCurrent) {
      const rbBtn = document.createElement('button');
      rbBtn.className = 'btn btn-outline';
      rbBtn.style.cssText = 'padding:4px 12px; font-size:11px; color:#c5a265;';
      rbBtn.textContent = 'Rollback to #' + v.version_number;
      rbBtn.dataset.action = 'restore-version';
      rbBtn.dataset.versionId = String(v.id);
      rbBtn.dataset.versionNum = String(v.version_number);
      actionTd.appendChild(rbBtn);
    } else {
      const servingSpan = document.createElement('span');
      servingSpan.style.cssText = 'color:#25d366; font-size:11px;';
      servingSpan.textContent = 'Currently Serving';
      actionTd.appendChild(servingSpan);
    }

    tr.appendChild(verTd);
    tr.appendChild(dateTd);
    tr.appendChild(authorTd);
    tr.appendChild(descTd);
    tr.appendChild(actionTd);
    tbody.appendChild(tr);
  });
}

function openPublishModal() {
  document.getElementById('cms-publish-notes').value = '';
  document.getElementById('cms-publish-modal').style.display = 'flex';
}

function closePublishModal() {
  document.getElementById('cms-publish-modal').style.display = 'none';
}

async function confirmPublishAllCms() {
  const desc = document.getElementById('cms-publish-notes').value.trim() || 'Website content publication';
  const btn = document.getElementById('btn-confirm-cms-publish');
  btn.disabled = true;
  btn.textContent = 'Publishing atomically...';

  try {
    const res = await fetch('/admin/cms/publish', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + adminToken },
      body: JSON.stringify({ description: desc })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to publish changes');
    showToast('✦ ' + data.message);
    setDraftPendingBadge('Drafts: Synchronized with Live', '#25d366');
    closePublishModal();
    loadCmsData();
  } catch (err) {
    showToast(err.message, true);
  } finally {
    btn.disabled = false;
    btn.textContent = '✦ Confirm & Publish Live';
  }
}

async function restoreCmsVersion(versionId, verNum) {
  if (!confirm('Rollback entire live website content to Version #' + verNum + '?\n\nThis will restore all sections, brand settings, and SEO to the state captured in that snapshot.')) {
    return;
  }

  try {
    const res = await fetch('/admin/cms/versions/' + encodeURIComponent(versionId) + '/restore', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + adminToken }
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Rollback failed');
    showToast('✦ ' + data.message);
    loadCmsData();
  } catch (err) {
    showToast(err.message, true);
  }
}

function openCmsPreview() {
  const previewUrl = 'http://localhost:5173/?cms_preview=' + encodeURIComponent(adminToken);
  window.open(previewUrl, '_blank');
}

// =========================================================================
// Event Delegation for Dynamic CMS Lists & Grids
// =========================================================================
function initCmsEventDelegation() {
  const sectionsContainer = document.getElementById('cms-sections-container');
  if (sectionsContainer) {
    sectionsContainer.addEventListener('change', (e) => {
      const target = e.target;
      if (target && target.dataset && target.dataset.action === 'toggle-section') {
        toggleSectionState(parseInt(target.dataset.idx, 10));
      }
    });
    sectionsContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-action="move-section"]');
      if (btn) {
        moveSection(parseInt(btn.dataset.idx, 10), parseInt(btn.dataset.dir, 10));
      }
    });
  }

  const mediaGrid = document.getElementById('cms-media-grid');
  if (mediaGrid) {
    mediaGrid.addEventListener('click', (e) => {
      const copyBtn = e.target.closest('button[data-action="copy-media-url"]');
      if (copyBtn) {
        copyToClipboard(copyBtn.dataset.url || '');
        return;
      }
      const delBtn = e.target.closest('button[data-action="delete-media"]');
      if (delBtn && delBtn.dataset.id) {
        deleteMediaAsset(delBtn.dataset.id);
      }
    });
  }

  const pagesTbody = document.getElementById('cms-pages-tbody');
  if (pagesTbody) {
    pagesTbody.addEventListener('click', (e) => {
      const editBtn = e.target.closest('button[data-action="edit-page"]');
      if (editBtn && editBtn.dataset.pageId) {
        openPageModal(editBtn.dataset.pageId);
        return;
      }
      const delBtn = e.target.closest('button[data-action="delete-page"]');
      if (delBtn && delBtn.dataset.pageId) {
        deleteCmsPage(delBtn.dataset.pageId);
      }
    });
  }

  const versionsTbody = document.getElementById('cms-versions-tbody');
  if (versionsTbody) {
    versionsTbody.addEventListener('click', (e) => {
      const rbBtn = e.target.closest('button[data-action="restore-version"]');
      if (rbBtn && rbBtn.dataset.versionId) {
        restoreCmsVersion(rbBtn.dataset.versionId, parseInt(rbBtn.dataset.versionNum, 10));
      }
    });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initCmsEventDelegation);
} else {
  initCmsEventDelegation();
}
