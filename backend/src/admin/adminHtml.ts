export const adminDashboardHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>WAAK Atelier — Merchant & Commerce Portal</title>
  <script>
    window.FALLBACK_THUMB = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='60' height='75' viewBox='0 0 60 75' fill='%232a080d'><rect width='60' height='75' fill='%232a080d' stroke='%23c5a265' stroke-width='1'/><text x='50%' y='44%' dominant-baseline='middle' text-anchor='middle' fill='%23dfc28d' font-family='serif' font-size='9' font-weight='600' letter-spacing='1'>WAAK</text><text x='50%' y='60%' dominant-baseline='middle' text-anchor='middle' fill='%23bfa79f' font-family='sans-serif' font-size='6' letter-spacing='0.5'>ATELIER</text></svg>";
  </script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Plus+Jakarta+Sans:wght@300;400;500;600&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg-deep: #2a080d;
      --bg-card: #3d0c13;
      --bg-input: #1f0509;
      --accent-gold: #c5a265;
      --accent-gold-light: #dfc28d;
      --text-ivory: #f4efe6;
      --text-muted: #bfa79f;
      --border-gold: rgba(197, 162, 101, 0.25);
      --border-gold-strong: rgba(197, 162, 101, 0.6);
      --badge-green: #2e7d32;
      --badge-blue: #1565c0;
      --badge-orange: #ef6c00;
      --badge-red: #c62828;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: radial-gradient(circle at 50% 0%, #461017 0%, var(--bg-deep) 100%);
      color: var(--text-ivory);
      font-family: 'Plus Jakarta Sans', sans-serif;
      min-height: 100vh;
      padding: 24px 20px;
    }
    .header {
      max-width: 1300px;
      margin: 0 auto 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid var(--border-gold);
      padding-bottom: 16px;
      flex-wrap: wrap;
      gap: 16px;
    }
    .brand-title {
      font-family: 'Cinzel', serif;
      font-size: 24px;
      letter-spacing: 0.18em;
      color: var(--accent-gold);
    }
    .brand-sub {
      font-size: 11px;
      letter-spacing: 0.22em;
      text-transform: uppercase;
      color: var(--text-muted);
      margin-top: 4px;
    }
    .btn {
      background: linear-gradient(135deg, #c5a265 0%, #a68244 100%);
      color: #2a080d;
      font-weight: 600;
      font-size: 12px;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      padding: 9px 18px;
      border: none;
      cursor: pointer;
      transition: all 0.2s ease;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      border-radius: 2px;
    }
    .btn:hover { filter: brightness(1.15); }
    .btn-outline {
      background: transparent;
      color: var(--accent-gold);
      border: 1px solid var(--border-gold);
    }
    .btn-outline:hover { background: rgba(197, 162, 101, 0.12); }
    .btn-danger {
      background: rgba(198, 40, 40, 0.2);
      color: #ef9a9a;
      border: 1px solid rgba(198, 40, 40, 0.5);
    }
    .btn-danger:hover {
      background: rgba(198, 40, 40, 0.4);
    }
    .container { max-width: 1300px; margin: 0 auto; }
    
    /* Navigation Tabs */
    .tabs-nav {
      display: flex;
      gap: 8px;
      margin-bottom: 24px;
      border-bottom: 1px solid var(--border-gold);
      padding-bottom: 8px;
    }
    .tab-btn {
      background: transparent;
      border: 1px solid transparent;
      color: var(--text-muted);
      padding: 10px 20px;
      font-family: 'Cinzel', serif;
      font-size: 13px;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      cursor: pointer;
      transition: all 0.2s;
      border-radius: 2px 2px 0 0;
    }
    .tab-btn:hover {
      color: var(--text-ivory);
      background: rgba(197, 162, 101, 0.08);
    }
    .tab-btn.active {
      color: var(--accent-gold-light);
      background: var(--bg-card);
      border: 1px solid var(--border-gold);
      border-bottom: 2px solid var(--accent-gold);
    }

    .auth-box {
      max-width: 420px;
      margin: 80px auto;
      background: var(--bg-card);
      border: 1px solid var(--border-gold);
      padding: 36px;
      text-align: center;
      box-shadow: 0 10px 40px rgba(0,0,0,0.5);
    }
    .auth-box input {
      width: 100%;
      padding: 12px 14px;
      margin: 10px 0 16px;
      background: var(--bg-input);
      border: 1px solid var(--border-gold);
      color: var(--text-ivory);
      font-size: 14px;
    }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 16px;
      margin-bottom: 24px;
    }
    .stat-card {
      background: var(--bg-card);
      border: 1px solid var(--border-gold);
      padding: 20px;
    }
    .stat-val {
      font-family: 'Cinzel', serif;
      font-size: 28px;
      color: var(--accent-gold-light);
      margin-top: 6px;
    }
    .stat-label {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      color: var(--text-muted);
    }
    .section-title {
      font-family: 'Cinzel', serif;
      font-size: 19px;
      color: var(--accent-gold);
      margin: 24px 0 16px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
    }
    
    /* Toolbar & Filter Bar */
    .filter-bar {
      display: flex;
      gap: 12px;
      margin-bottom: 20px;
      flex-wrap: wrap;
      align-items: center;
      background: var(--bg-card);
      padding: 14px 18px;
      border: 1px solid var(--border-gold);
    }
    .filter-input, .filter-select {
      background: var(--bg-input);
      border: 1px solid var(--border-gold);
      color: var(--text-ivory);
      padding: 8px 12px;
      font-size: 13px;
      border-radius: 2px;
      outline: none;
    }
    .filter-input:focus, .filter-select:focus {
      border-color: var(--accent-gold);
    }
    .filter-input { min-width: 240px; flex-grow: 1; }

    /* Tables */
    .data-table-wrapper {
      overflow-x: auto;
      border: 1px solid var(--border-gold);
      background: var(--bg-card);
      margin-bottom: 32px;
    }
    .data-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13px;
    }
    .data-table th, .data-table td {
      padding: 12px 16px;
      text-align: left;
      border-bottom: 1px solid var(--border-gold);
      vertical-align: middle;
    }
    .data-table th {
      background: rgba(0,0,0,0.3);
      color: var(--accent-gold);
      text-transform: uppercase;
      letter-spacing: 0.08em;
      font-size: 11px;
      white-space: nowrap;
    }
    .data-table tr:hover td {
      background: rgba(197, 162, 101, 0.04);
    }

    /* Badges */
    .status-badge {
      display: inline-block;
      padding: 3px 8px;
      border-radius: 2px;
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .status-paid { background: rgba(46, 125, 50, 0.25); color: #81c784; border: 1px solid #81c784; }
    .status-pending { background: rgba(239, 108, 0, 0.25); color: #ffb74d; border: 1px solid #ffb74d; }
    .status-shipped { background: rgba(21, 101, 192, 0.25); color: #64b5f6; border: 1px solid #64b5f6; }
    .status-delivered { background: rgba(76, 175, 80, 0.25); color: #a5d6a7; border: 1px solid #a5d6a7; }
    .status-cancelled { background: rgba(211, 47, 47, 0.25); color: #ef9a9a; border: 1px solid #ef9a9a; }
    
    .badge-published { background: rgba(46, 125, 50, 0.2); color: #81c784; border: 1px solid rgba(129, 199, 132, 0.5); }
    .badge-draft { background: rgba(239, 108, 0, 0.2); color: #ffb74d; border: 1px solid rgba(255, 183, 77, 0.5); }
    .badge-instock { background: rgba(46, 125, 50, 0.15); color: #a5d6a7; }
    .badge-lowstock { background: rgba(239, 108, 0, 0.15); color: #ffcc80; }
    .badge-nostock { background: rgba(198, 40, 40, 0.2); color: #ef9a9a; }

    .tag-pill {
      display: inline-block;
      font-size: 10px;
      padding: 2px 6px;
      background: rgba(197, 162, 101, 0.12);
      border: 1px solid rgba(197, 162, 101, 0.3);
      color: var(--accent-gold-light);
      margin-right: 4px;
      margin-top: 4px;
      border-radius: 2px;
    }

    .product-thumb {
      width: 48px;
      height: 60px;
      object-fit: cover;
      border: 1px solid var(--border-gold);
      background: #120507;
      border-radius: 2px;
      transition: transform 0.2s ease;
      will-change: transform;
      transform-origin: center;
    }
    .product-thumb:hover {
      transform: scale(1.6);
      z-index: 10;
      box-shadow: 0 4px 16px rgba(0,0,0,0.8);
    }

    /* Modal Overlay & Card */
    .modal-overlay {
      position: fixed;
      top: 0; left: 0; right: 0; bottom: 0;
      background: rgba(15, 2, 4, 0.88);
      backdrop-filter: blur(4px);
      -webkit-backdrop-filter: blur(4px);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      padding: 20px;
      will-change: opacity;
    }
    .modal-card {
      background: var(--bg-card);
      border: 1px solid var(--border-gold);
      width: 100%;
      max-width: 900px;
      max-height: 90vh;
      overflow-y: auto;
      padding: 28px;
      box-shadow: 0 16px 48px rgba(0,0,0,0.8);
      position: relative;
    }
    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid var(--border-gold);
      padding-bottom: 16px;
      margin-bottom: 20px;
    }
    .modal-title {
      font-family: 'Cinzel', serif;
      font-size: 20px;
      color: var(--accent-gold);
    }
    .modal-close {
      background: transparent;
      border: none;
      color: var(--text-muted);
      font-size: 24px;
      cursor: pointer;
      line-height: 1;
    }
    .modal-close:hover { color: var(--accent-gold); }

    .form-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 18px;
    }
    @media (max-width: 768px) {
      .form-grid { grid-template-columns: 1fr; }
    }
    .form-group {
      display: flex;
      flex-direction: column;
      gap: 6px;
      margin-bottom: 14px;
    }
    .form-label {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: var(--accent-gold);
      font-weight: 600;
    }
    .form-input, .form-textarea, .form-select {
      background: var(--bg-input);
      border: 1px solid var(--border-gold);
      color: var(--text-ivory);
      padding: 9px 12px;
      font-size: 13px;
      border-radius: 2px;
      outline: none;
    }
    .form-input:focus, .form-textarea:focus, .form-select:focus {
      border-color: var(--accent-gold);
    }
    .form-textarea { resize: vertical; min-height: 80px; }
    
    .checkbox-row {
      display: flex;
      gap: 18px;
      flex-wrap: wrap;
      margin: 12px 0;
      background: rgba(0,0,0,0.2);
      padding: 10px 14px;
      border: 1px solid var(--border-gold);
    }
    .checkbox-label {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      cursor: pointer;
      color: var(--text-ivory);
    }

    /* Size allocation grid */
    .sizes-matrix {
      background: rgba(0,0,0,0.25);
      border: 1px solid var(--border-gold);
      padding: 14px;
      margin-top: 10px;
    }
    .size-row {
      display: grid;
      grid-template-columns: 80px 100px 1fr;
      gap: 12px;
      align-items: center;
      margin-bottom: 8px;
      padding-bottom: 8px;
      border-bottom: 1px solid rgba(197, 162, 101, 0.15);
    }
    .size-row:last-child { border-bottom: none; margin-bottom: 0; padding-bottom: 0; }

    /* Media Manager & Dropzone */
    .image-dropzone {
      border: 1px dashed var(--border-gold);
      background: rgba(42, 8, 13, 0.4);
      padding: 16px;
      text-align: center;
      cursor: pointer;
      border-radius: 2px;
      transition: all 0.2s ease;
      margin-bottom: 10px;
    }
    .image-dropzone:hover, .image-dropzone.dragover {
      background: rgba(197, 162, 101, 0.12);
      border-color: var(--accent-gold);
    }
    .gallery-tiles-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(78px, 1fr));
      gap: 8px;
      margin-top: 8px;
      max-height: 180px;
      overflow-y: auto;
      padding: 6px;
      background: rgba(0,0,0,0.25);
      border: 1px solid var(--border-gold);
      border-radius: 2px;
    }
    .gallery-tile {
      position: relative;
      width: 100%;
      height: 94px;
      border: 1px solid var(--border-gold);
      background: #120507;
      overflow: hidden;
      border-radius: 2px;
    }
    .gallery-tile.is-cover {
      border: 2px solid var(--accent-gold);
      box-shadow: 0 0 8px rgba(197, 162, 101, 0.5);
    }
    .gallery-tile img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .tile-cover-badge {
      position: absolute;
      top: 2px;
      left: 2px;
      background: var(--accent-gold);
      color: #1a0407;
      font-size: 8px;
      font-weight: 700;
      text-transform: uppercase;
      padding: 2px 4px;
      letter-spacing: 0.5px;
      border-radius: 1px;
    }
    .tile-overlay-btns {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      background: rgba(15, 2, 4, 0.88);
      display: flex;
      justify-content: space-around;
      align-items: center;
      padding: 3px 2px;
    }
    .tile-btn {
      background: transparent;
      border: none;
      color: var(--accent-gold);
      cursor: pointer;
      font-size: 11px;
      padding: 1px 3px;
      line-height: 1;
    }
    .tile-btn:hover {
      color: #ffffff;
      transform: scale(1.15);
    }
    .tile-btn.btn-del:hover {
      color: #ef9a9a;
    }

    /* Toast Notification */
    #toast-notification {
      position: fixed;
      bottom: 24px;
      right: 24px;
      background: #3d0c13;
      border: 1px solid var(--accent-gold);
      color: var(--text-ivory);
      padding: 12px 20px;
      font-size: 13px;
      box-shadow: 0 8px 24px rgba(0,0,0,0.6);
      display: none;
      z-index: 2000;
      border-radius: 2px;
    }

    /* Bulk Wizard & Stepper */
    .wizard-stepper {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 24px;
      padding: 14px 20px;
      background: var(--bg-card);
      border: 1px solid var(--border-gold);
      border-radius: 4px;
    }
    .wizard-step {
      display: flex;
      align-items: center;
      gap: 10px;
      cursor: pointer;
      opacity: 0.55;
      transition: all 0.25s ease;
    }
    .wizard-step.active {
      opacity: 1;
    }
    .wizard-step.completed {
      opacity: 0.95;
    }
    .step-num {
      width: 26px;
      height: 26px;
      border-radius: 50%;
      background: var(--bg-input);
      border: 1px solid var(--border-gold);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 11px;
      font-weight: 700;
      color: var(--accent-gold);
    }
    .wizard-step.active .step-num {
      background: var(--accent-burgundy);
      color: #fff;
      border-color: var(--accent-gold);
      box-shadow: 0 0 10px rgba(197, 162, 101, 0.4);
    }
    .wizard-step.completed .step-num {
      background: #25d366;
      border-color: #25d366;
      color: #120507;
    }
    .step-label {
      font-size: 12px;
      font-weight: 600;
      letter-spacing: 0.05em;
      color: var(--text-ivory);
    }
    .wizard-step-line {
      flex: 1;
      height: 1px;
      background: var(--border-gold);
      margin: 0 14px;
      opacity: 0.35;
    }
    .upload-dropzone {
      border: 2px dashed rgba(197, 162, 101, 0.45);
      border-radius: 4px;
      padding: 36px 20px;
      text-align: center;
      background: rgba(30, 18, 20, 0.6);
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .upload-dropzone:hover, .upload-dropzone.dragover {
      border-color: var(--accent-gold);
      background: rgba(90, 18, 26, 0.25);
    }
    .diff-badge {
      display: inline-block;
      font-size: 10px;
      padding: 2px 6px;
      border-radius: 2px;
      margin: 2px 0;
      font-family: monospace;
    }
    .diff-badge.diff-changed {
      background: rgba(197, 162, 101, 0.18);
      color: var(--accent-gold);
      border: 1px solid rgba(197, 162, 101, 0.4);
    }
    .diff-badge.diff-new {
      background: rgba(37, 211, 102, 0.15);
      color: #25d366;
      border: 1px solid rgba(37, 211, 102, 0.4);
    }
    .diff-badge.diff-error {
      background: rgba(239, 83, 80, 0.15);
      color: #ef9a9a;
      border: 1px solid rgba(239, 83, 80, 0.4);
    }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand-title">WAAK ATELIER</div>
      <div class="brand-sub">Luxury Occasionwear — Commerce Operations Portal</div>
    </div>
    <div id="nav-actions" style="display:none; align-items:center;">
      <span id="admin-user-label" style="font-size:12px; margin-right:16px; color:var(--text-muted);"></span>
      <button class="btn btn-outline" onclick="logoutAdmin()">Sign Out</button>
    </div>
  </div>

  <div class="container">
    <!-- Login Panel -->
    <div id="auth-panel" class="auth-box">
      <h2 style="font-family:'Cinzel',serif; color:var(--accent-gold); margin-bottom:12px;">Atelier Portal Login</h2>
      <p style="font-size:12px; color:var(--text-muted); margin-bottom:20px;">Authenticated merchant console for catalogue, inventory, & orders</p>
      <input type="email" id="login-email" value="atelier@waak.in" placeholder="Admin Email" />
      <input type="password" id="login-password" value="waakAdmin2026!" placeholder="Password" />
      <button class="btn" style="width:100%;" onclick="loginAdmin()">Authenticate Session</button>
      <div id="login-error" style="color:#ef9a9a; font-size:12px; margin-top:12px;"></div>
    </div>

    <!-- Authenticated Dashboard -->
    <div id="dashboard-panel" style="display:none;">
      <!-- Navigation Tabs -->
      <div class="tabs-nav">
        <button class="tab-btn active" id="tab-btn-products" onclick="switchTab('products')">Garment Catalogue & Products</button>
        <button class="tab-btn" id="tab-btn-orders" onclick="switchTab('orders')">Bespoke Orders & Fulfillment</button>
        <button class="tab-btn" id="tab-btn-categories" onclick="switchTab('categories')">Category Management</button>
        <button class="tab-btn" id="tab-btn-sizes" onclick="switchTab('sizes')">Size Management</button>
        <button class="tab-btn" id="tab-btn-bulk" onclick="switchTab('bulk')">✦ Bulk Import & Media</button>
        <button class="tab-btn" id="tab-btn-cms" onclick="switchTab('cms')">✦ Website CMS</button>
      </div>

      <!-- High-level Operations Overview -->
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-label">Total Realized Revenue</div>
          <div class="stat-val" id="stat-revenue">₹0</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Orders Placed</div>
          <div class="stat-val" id="stat-orders">0</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Catalogue Garments</div>
          <div class="stat-val" id="stat-products">0</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Live Inventory Units</div>
          <div class="stat-val" id="stat-total-stock">0</div>
        </div>
      </div>

      <!-- ============================================== -->
      <!-- TAB 1: PRODUCT CATALOGUE MANAGEMENT            -->
      <!-- ============================================== -->
      <div id="view-products">
        <div class="section-title">
          <span>Atelier Occasionwear Collection</span>
          <button class="btn" onclick="openAddProductModal()">
            <span>+</span> Add New Garment
          </button>
        </div>

        <!-- Filter & Search Toolbar (Instant in-memory filtering) -->
        <div class="filter-bar">
          <input type="text" id="prod-search" class="filter-input" placeholder="Search by garment title, ID, or SKU..." oninput="applyLocalFilters()" />
          
          <select id="prod-category-filter" class="filter-select" onchange="applyLocalFilters()">
            <option value="All">All Categories</option>
            <option value="Sherwanis">Sherwanis</option>
            <option value="Kurta Sets">Kurta Sets</option>
            <option value="Indo-Western">Indo-Western</option>
            <option value="Suits & Blazers">Suits & Blazers</option>
            <option value="Waistcoats">Waistcoats</option>
            <option value="Indian Wear">Indian Wear</option>
          </select>

          <select id="prod-status-filter" class="filter-select" onchange="applyLocalFilters()">
            <option value="all">All Visibility</option>
            <option value="published">Published in Store</option>
            <option value="draft">Draft / Unpublished</option>
          </select>

          <select id="prod-stock-filter" class="filter-select" onchange="applyLocalFilters()">
            <option value="all">All Stock Levels</option>
            <option value="in_stock">In Stock (>4)</option>
            <option value="low_stock">Low Stock (1-4)</option>
            <option value="out_of_stock">Out of Stock (0)</option>
          </select>

          <button class="btn btn-outline" style="padding:7px 12px; font-size:11px;" onclick="fetchProductsFromServer(true)">Refresh</button>
          <button class="btn btn-outline" style="padding:7px 12px; font-size:11px;" onclick="exportAllProducts('xlsx')">📥 Export (Excel)</button>
          <button class="btn btn-outline" style="padding:7px 12px; font-size:11px;" onclick="exportAllProducts('csv')">📥 Export (CSV)</button>
        </div>

        <!-- Sticky Bulk Selection Actions Bar (Task 8) -->
        <div id="bulk-actions-toolbar" style="display:none; background:#2c0c11; border:1px solid var(--accent-gold); padding:10px 16px; margin-bottom:14px; border-radius:2px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <div style="font-size:12px; font-weight:600; color:var(--text-ivory);">
            <span id="bulk-selected-count" style="color:var(--accent-gold); font-size:14px; font-weight:700;">0</span> garments selected
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            <button class="btn btn-outline" style="font-size:11px; padding:5px 10px;" onclick="bulkPublishSelected(true)">Publish Selected</button>
            <button class="btn btn-outline" style="font-size:11px; padding:5px 10px;" onclick="bulkPublishSelected(false)">Unpublish (Draft)</button>
            <button class="btn btn-outline" style="font-size:11px; padding:5px 10px;" onclick="openBulkCategoryModal()">Assign Category...</button>
            <button class="btn btn-outline" style="font-size:11px; padding:5px 10px;" onclick="bulkToggleBestseller()">Toggle Bestseller</button>
            <button class="btn btn-outline" style="font-size:11px; padding:5px 10px;" onclick="openBulkPriceModal()">Adjust Prices...</button>
            <button class="btn btn-outline" style="font-size:11px; padding:5px 10px;" onclick="exportSelectedProducts('xlsx')">Export Selected</button>
            <button class="btn btn-outline" style="font-size:11px; padding:5px 10px; color:#ef9a9a; border-color:rgba(239,83,80,0.4);" onclick="clearProductSelection()">Clear</button>
          </div>
        </div>

        <!-- Products Table -->
        <div class="data-table-wrapper">
          <table class="data-table">
            <thead>
              <tr>
                <th style="width:36px; text-align:center;"><input type="checkbox" id="select-all-chk" onchange="toggleSelectAllProducts(this.checked)" /></th>
                <th style="width:50px;">Preview</th>
                <th>Garment Title & Handle</th>
                <th>Category / Occasion</th>
                <th>Price (INR)</th>
                <th>Stock / Sizing Allocation</th>
                <th>Status</th>
                <th style="text-align:right;">Actions</th>
              </tr>
            </thead>
            <tbody id="products-table-body">
              <tr><td colspan="7" style="text-align:center; padding:32px; color:var(--text-muted);">Loading Atelier collection...</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- ============================================== -->
      <!-- TAB 2: ORDERS & FULFILLMENT                    -->
      <!-- ============================================== -->
      <div id="view-orders" style="display:none;">
        <div class="section-title">
          <span>Bespoke Orders & Fulfillment</span>
          <button class="btn btn-outline" style="font-size:11px;" onclick="loadOrders()">Refresh Orders</button>
        </div>
        <div class="data-table-wrapper">
          <table class="data-table">
            <thead>
              <tr>
                <th>Order Ref</th>
                <th>Client / Contact</th>
                <th>Garments & Sizing</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Fulfillment</th>
                <th>Update Status</th>
              </tr>
            </thead>
            <tbody id="orders-tbody">
              <tr><td colspan="7" style="text-align:center; padding:32px; color:var(--text-muted);">Loading client orders...</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- ============================================== -->
      <!-- TAB 3: CATEGORY MANAGEMENT                     -->
      <!-- ============================================== -->
      <div id="view-categories" style="display:none;">
        <div class="section-title">
          <span>Occasionwear Categories</span>
          <div style="display:flex; gap:12px; align-items:center;">
            <input type="text" id="category-search-input" class="form-input" style="width:220px; padding:6px 12px; font-size:12px;" placeholder="Search categories..." oninput="filterCategories()" />
            <button class="btn" style="font-size:11px;" onclick="openCategoryModal()">+ Add New Category</button>
          </div>
        </div>
        <div class="data-table-wrapper">
          <table class="data-table">
            <thead>
              <tr>
                <th style="width:70px;">Cover</th>
                <th>Category Name</th>
                <th>Slug</th>
                <th>Description</th>
                <th style="width:90px; text-align:center;">Order</th>
                <th style="width:110px; text-align:center;">Silhouettes</th>
                <th style="width:100px; text-align:center;">Status</th>
                <th style="width:160px; text-align:center;">Actions</th>
              </tr>
            </thead>
            <tbody id="categories-tbody">
              <tr><td colspan="8" style="text-align:center; padding:32px; color:var(--text-muted);">Loading categories...</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- ============================================== -->
      <!-- TAB 4: SIZE MANAGEMENT                         -->
      <!-- ============================================== -->
      <div id="view-sizes" style="display:none;">
        <div class="section-title">
          <span>Atelier Sizes & Variant Profiles</span>
          <div style="display:flex; gap:12px; align-items:center;">
            <input type="text" id="size-search-input" class="form-input" style="width:200px; padding:6px 12px; font-size:12px;" placeholder="Search sizes..." oninput="filterSizes()" />
            <button class="btn" style="font-size:11px;" onclick="openSizeModal()">+ Add New Size</button>
          </div>
        </div>
        <div class="data-table-wrapper">
          <table class="data-table">
            <thead>
              <tr>
                <th>Size Label</th>
                <th>Type</th>
                <th style="width:90px; text-align:center;">Display Order</th>
                <th style="width:130px; text-align:center;">Garment Usage</th>
                <th style="width:100px; text-align:center;">Status</th>
                <th style="width:160px; text-align:center;">Actions</th>
              </tr>
            </thead>
            <tbody id="sizes-tbody">
              <tr><td colspan="6" style="text-align:center; padding:32px; color:var(--text-muted);">Loading sizes...</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- ============================================== -->
      <!-- TAB 5: BULK PRODUCT & IMAGE IMPORT (Gate 5.4)  -->
      <!-- ============================================== -->
      <div id="view-bulk" style="display:none;">
        <div class="section-title">
          <span>Mass Garment & Media Import Wizard</span>
          <div style="display:flex; gap:10px; flex-wrap:wrap;">
            <a href="/admin/bulk/template/xlsx" class="btn btn-outline" style="font-size:11px;" download>📥 Sample Excel (.xlsx)</a>
            <a href="/admin/bulk/template/csv" class="btn btn-outline" style="font-size:11px;" download>📥 Sample CSV (.csv)</a>
            <button class="btn btn-outline" style="font-size:11px;" onclick="openInstructionsModal()">📖 Column Guide</button>
          </div>
        </div>

        <!-- 5-Step Wizard Navigation Stepper -->
        <div class="wizard-stepper">
          <div class="wizard-step active" id="wiz-step-1" onclick="jumpToWizardStep(1)">
            <span class="step-num">1</span>
            <span class="step-label">Upload Sheet</span>
          </div>
          <div class="wizard-step-line" id="wiz-line-1"></div>
          <div class="wizard-step" id="wiz-step-2" onclick="jumpToWizardStep(2)">
            <span class="step-num">2</span>
            <span class="step-label">Upload Images</span>
          </div>
          <div class="wizard-step-line" id="wiz-line-2"></div>
          <div class="wizard-step" id="wiz-step-3" onclick="jumpToWizardStep(3)">
            <span class="step-num">3</span>
            <span class="step-label">SKU Matching</span>
          </div>
          <div class="wizard-step-line" id="wiz-line-3"></div>
          <div class="wizard-step" id="wiz-step-4" onclick="jumpToWizardStep(4)">
            <span class="step-num">4</span>
            <span class="step-label">Validation Preview</span>
          </div>
          <div class="wizard-step-line" id="wiz-line-4"></div>
          <div class="wizard-step" id="wiz-step-5" onclick="jumpToWizardStep(5)">
            <span class="step-num">5</span>
            <span class="step-label">Import Results</span>
          </div>
        </div>

        <!-- STEP 1 PANE: UPLOAD SPREADSHEET -->
        <div id="wizard-pane-1" class="wizard-pane">
          <div class="card" style="padding:28px; margin-bottom:20px;">
            <h4 style="color:var(--accent-gold); margin-bottom:8px; font-family:'Cinzel',serif;">Step 1: Select Catalogue Spreadsheet (.xlsx or .csv)</h4>
            <p style="font-size:12px; color:var(--text-muted); margin-bottom:20px; line-height:1.6;">
              Upload your spreadsheet containing garments and variant sizing matrix. You can use our official sample template with predefined headers for prices, categories, occasions, sizes, and stock.
            </p>

            <div class="upload-dropzone" id="sheet-dropzone" onclick="document.getElementById('sheet-file-input').click()">
              <input type="file" id="sheet-file-input" accept=".xlsx,.xls,.csv" style="display:none;" onchange="handleSpreadsheetFileSelect(event)" />
              <div style="font-size:32px; margin-bottom:12px;">📊</div>
              <div style="font-size:14px; font-weight:600; color:var(--text-ivory); margin-bottom:6px;" id="sheet-filename-display">
                Click to browse or drag & drop .xlsx / .csv spreadsheet here
              </div>
              <div style="font-size:11px; color:var(--text-muted);">
                Supports Excel (.xlsx) and Comma-Separated Values (.csv) up to 25 MB
              </div>
            </div>

            <div id="sheet-status-box" style="display:none; margin-top:16px; padding:12px 16px; background:rgba(197,162,101,0.12); border:1px solid var(--border-gold); border-radius:2px; font-size:12px; color:var(--text-ivory);">
              ✓ Selected file: <strong id="sheet-status-name" style="color:var(--accent-gold);"></strong> (<span id="sheet-status-size"></span>)
            </div>

            <div style="display:flex; justify-content:flex-end; margin-top:24px;">
              <button class="btn" id="btn-next-step-1" onclick="proceedToStep2()" disabled>Next: Upload Media & Images →</button>
            </div>
          </div>
        </div>

        <!-- STEP 2 PANE: BULK IMAGE / ZIP UPLOAD -->
        <div id="wizard-pane-2" class="wizard-pane" style="display:none;">
          <div class="card" style="padding:28px; margin-bottom:20px;">
            <h4 style="color:var(--accent-gold); margin-bottom:8px; font-family:'Cinzel',serif;">Step 2: Upload Garment Imagery (Images or ZIP Archive)</h4>
            <p style="font-size:12px; color:var(--text-muted); margin-bottom:20px; line-height:1.6;">
              Upload individual image files or a single ZIP archive containing hundreds of garment photographs. Files named with the Product SKU (e.g. <code>WAAK-001_01.jpg</code>) will be matched automatically.
            </p>

            <div style="display:grid; grid-template-columns:1fr 1fr; gap:20px; margin-bottom:24px;">
              <!-- ZIP Dropzone -->
              <div class="upload-dropzone" onclick="document.getElementById('zip-file-input').click()">
                <input type="file" id="zip-file-input" accept=".zip" style="display:none;" onchange="handleZipFileSelect(event)" />
                <div style="font-size:28px; margin-bottom:8px;">🗜️</div>
                <div style="font-size:13px; font-weight:600; color:var(--text-ivory); margin-bottom:4px;">Upload Compressed ZIP Archive</div>
                <div style="font-size:11px; color:var(--text-muted);">ZIP containing .jpg, .png, .webp (up to 100 MB)</div>
                <div id="zip-selected-label" style="font-size:11px; color:var(--accent-gold); margin-top:6px; font-weight:600;"></div>
              </div>

              <!-- Multiple Images Dropzone -->
              <div class="upload-dropzone" onclick="document.getElementById('multi-images-input').click()">
                <input type="file" id="multi-images-input" accept="image/jpeg,image/png,image/webp" multiple style="display:none;" onchange="handleImageFilesSelect(event)" />
                <div style="font-size:28px; margin-bottom:8px;">🖼️</div>
                <div style="font-size:13px; font-weight:600; color:var(--text-ivory); margin-bottom:4px;">Upload Multiple Images</div>
                <div style="font-size:11px; color:var(--text-muted);">Select up to 100 images simultaneously</div>
                <div id="images-selected-label" style="font-size:11px; color:var(--accent-gold); margin-top:6px; font-weight:600;"></div>
              </div>
            </div>

            <!-- Upload Action & Progress -->
            <div id="image-upload-progress-box" style="display:none; margin-bottom:20px;">
              <div style="display:flex; justify-content:space-between; font-size:12px; margin-bottom:6px;">
                <span id="upload-progress-status" style="color:var(--text-ivory);">Uploading to Atelier CDN...</span>
                <span id="upload-progress-pct" style="color:var(--accent-gold); font-weight:600;">0%</span>
              </div>
              <div style="height:6px; background:var(--bg-input); border-radius:3px; overflow:hidden;">
                <div id="upload-progress-bar" style="height:100%; width:0%; background:var(--accent-gold); transition:width 0.3s ease;"></div>
              </div>
            </div>

            <div style="display:flex; justify-content:space-between; align-items:center;">
              <button class="btn btn-outline" onclick="jumpToWizardStep(1)">← Back to Sheet</button>
              <div style="display:flex; gap:12px;">
                <button class="btn btn-outline" id="btn-skip-images" onclick="proceedToStep3(true)">Skip Image Upload</button>
                <button class="btn" id="btn-upload-images" onclick="uploadStagedMedia()">Upload & Match Media →</button>
              </div>
            </div>
          </div>
        </div>

        <!-- STEP 3 PANE: SKU MATCHING MATRIX -->
        <div id="wizard-pane-3" class="wizard-pane" style="display:none;">
          <div class="card" style="padding:28px; margin-bottom:20px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
              <div>
                <h4 style="color:var(--accent-gold); font-family:'Cinzel',serif; margin-bottom:4px;">Step 3: SKU-Based Automatic Image Pairing</h4>
                <p style="font-size:12px; color:var(--text-muted); margin:0;">
                  Imagery is matched deterministically by Product SKU. Primary thumbnails are indicated in gold.
                </p>
              </div>
              <div style="display:flex; gap:12px; font-size:12px;">
                <span class="tag-pill" id="match-summary-matched" style="color:#25d366;">0 Matched</span>
                <span class="tag-pill" id="match-summary-unmatched" style="color:#c67d00;">0 Unmatched</span>
                <span class="tag-pill" id="match-summary-missing" style="color:#ef9a9a;">0 Missing Images</span>
              </div>
            </div>

            <!-- Matched Products Grid -->
            <div id="matched-products-list" style="max-height:420px; overflow-y:auto; border:1px solid var(--border-gold); border-radius:2px; padding:12px; margin-bottom:24px; background:rgba(18,5,7,0.5);">
              <!-- Rendered via JS -->
            </div>

            <div style="display:flex; justify-content:space-between; align-items:center;">
              <button class="btn btn-outline" onclick="jumpToWizardStep(2)">← Back to Media</button>
              <button class="btn" onclick="proceedToStep4()">Next: Review & Validate →</button>
            </div>
          </div>
        </div>

        <!-- STEP 4 PANE: VALIDATION PREVIEW & DIFF -->
        <div id="wizard-pane-4" class="wizard-pane" style="display:none;">
          <div class="card" style="padding:24px; margin-bottom:20px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; flex-wrap:wrap; gap:12px;">
              <div>
                <h4 style="color:var(--accent-gold); font-family:'Cinzel',serif; margin-bottom:4px;">Step 4: Product Catalogue Validation Preview</h4>
                <p style="font-size:12px; color:var(--text-muted); margin:0;">
                  Preview all changes before writing to database. Inspect new additions, price diffs, and validation warnings.
                </p>
              </div>
              <div style="display:flex; gap:8px; flex-wrap:wrap;" id="preview-summary-chips">
                <!-- Summary Chips rendered dynamically -->
              </div>
            </div>

            <!-- Import Configuration Toggles -->
            <div style="background:rgba(18,5,7,0.7); border:1px solid var(--border-gold); padding:14px 18px; margin-bottom:20px; border-radius:2px; display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:14px;">
              <label class="checkbox-label" style="font-size:12px;">
                <input type="checkbox" id="import-opt-update" />
                <span>Update Existing Products (Match SKU)</span>
              </label>
              <label class="checkbox-label" style="font-size:12px;">
                <input type="checkbox" id="import-opt-auto-cats" />
                <span>Auto-Create Missing Categories</span>
              </label>
              <label class="checkbox-label" style="font-size:12px;">
                <input type="checkbox" id="import-opt-auto-sizes" />
                <span>Auto-Create Missing Master Sizes</span>
              </label>
              <label class="checkbox-label" style="font-size:12px;">
                <input type="checkbox" id="import-opt-publish" />
                <span>Publish Immediately (Default is Draft)</span>
              </label>
            </div>

            <!-- Preview Filter Bar -->
            <div style="display:flex; gap:12px; margin-bottom:14px; align-items:center;">
              <input type="text" id="preview-search" class="form-input" style="max-width:280px; padding:6px 12px; font-size:12px;" placeholder="Filter preview by SKU or Title..." oninput="filterPreviewTable()" />
              <select id="preview-filter-status" class="form-select" style="max-width:180px; padding:6px 10px; font-size:12px;" onchange="filterPreviewTable()">
                <option value="all">All Rows</option>
                <option value="new">New Products Only</option>
                <option value="existing">Existing Products (Updates)</option>
                <option value="warning">Warnings Only</option>
                <option value="error">Errors Only</option>
              </select>
            </div>

            <!-- Validation Preview Table -->
            <div class="data-table-wrapper" style="max-height:480px; overflow-y:auto; margin-bottom:24px;">
              <table class="data-table">
                <thead>
                  <tr>
                    <th style="width:70px;">Status</th>
                    <th style="width:50px;">Preview</th>
                    <th>Product SKU</th>
                    <th>Garment Title</th>
                    <th>Category & Occasion</th>
                    <th>Price (INR)</th>
                    <th>Variants</th>
                    <th>Images</th>
                    <th>Validation / Field Diff</th>
                  </tr>
                </thead>
                <tbody id="preview-tbody">
                  <tr><td colspan="9" style="text-align:center; padding:32px; color:var(--text-muted);">Generating preview...</td></tr>
                </tbody>
              </table>
            </div>

            <div style="display:flex; justify-content:space-between; align-items:center;">
              <button class="btn btn-outline" onclick="jumpToWizardStep(3)">← Back to Matching</button>
              <button class="btn" id="btn-commit-import" style="padding:10px 24px;" onclick="executeBulkImportCommit()">
                ✦ Confirm & Commit Import to Catalogue
              </button>
            </div>
          </div>
        </div>

        <!-- STEP 5 PANE: IMPORT RESULTS -->
        <div id="wizard-pane-5" class="wizard-pane" style="display:none;">
          <div class="card" style="padding:32px; text-align:center; max-width:640px; margin:0 auto 20px;">
            <div style="font-size:48px; margin-bottom:12px;" id="results-icon">🎉</div>
            <h3 style="font-family:'Cinzel',serif; color:var(--accent-gold); margin-bottom:8px;" id="results-heading">
              Bulk Import Successfully Executed
            </h3>
            <p style="font-size:13px; color:var(--text-muted); margin-bottom:24px;" id="results-subtitle">
              Your garments have been synchronized into the atelier database.
            </p>

            <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:12px; margin-bottom:28px;">
              <div style="background:var(--bg-input); padding:14px; border:1px solid var(--border-gold); border-radius:2px;">
                <div style="font-size:10px; color:var(--text-muted); text-transform:uppercase;">Created</div>
                <div style="font-size:22px; font-weight:700; color:#25d366;" id="res-created-count">0</div>
              </div>
              <div style="background:var(--bg-input); padding:14px; border:1px solid var(--border-gold); border-radius:2px;">
                <div style="font-size:10px; color:var(--text-muted); text-transform:uppercase;">Updated</div>
                <div style="font-size:22px; font-weight:700; color:var(--accent-gold);" id="res-updated-count">0</div>
              </div>
              <div style="background:var(--bg-input); padding:14px; border:1px solid var(--border-gold); border-radius:2px;">
                <div style="font-size:10px; color:var(--text-muted); text-transform:uppercase;">Variants</div>
                <div style="font-size:22px; font-weight:700; color:var(--text-ivory);" id="res-variants-count">0</div>
              </div>
              <div style="background:var(--bg-input); padding:14px; border:1px solid var(--border-gold); border-radius:2px;">
                <div style="font-size:10px; color:var(--text-muted); text-transform:uppercase;">Errors</div>
                <div style="font-size:22px; font-weight:700; color:#ef9a9a;" id="res-errors-count">0</div>
              </div>
            </div>

            <!-- Error Download Section if errors occurred -->
            <div id="results-error-box" style="display:none; margin-bottom:24px; padding:12px; background:rgba(239,83,80,0.12); border:1px solid rgba(239,83,80,0.4); border-radius:2px;">
              <span style="font-size:12px; color:#ef9a9a;">Some items encountered errors during commit.</span>
              <button class="btn btn-outline" style="font-size:11px; margin-left:12px; padding:4px 10px;" onclick="downloadErrorReport()">Download Error Report (.json)</button>
            </div>

            <div style="display:flex; justify-content:center; gap:16px;">
              <button class="btn btn-outline" onclick="resetWizard()">+ Start Another Import</button>
              <button class="btn" onclick="switchTab('products')">View Catalogue Garments →</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- ============================================== -->
  
      <!-- ============================================== -->
      <!-- TAB 6: WEBSITE CONTENT MANAGEMENT SYSTEM (CMS) -->
      <!-- ============================================== -->
      <div id="view-cms" style="display:none;">
        <div class="card" style="margin-bottom:24px; padding:24px 28px;">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:16px; border-bottom:1px solid var(--border-gold); padding-bottom:18px; margin-bottom:20px;">
            <div>
              <div style="display:flex; align-items:center; gap:12px; margin-bottom:6px;">
                <h2 style="font-family:'Cinzel',serif; font-size:22px; color:var(--accent-gold); letter-spacing:0.06em;">✦ Website Content Management System</h2>
                <span id="cms-live-version-badge" class="tag-pill" style="color:#25d366; border-color:#25d366; font-weight:600;">Live Version: #1</span>
                <span id="cms-draft-badge" class="tag-pill" style="color:var(--accent-gold); border-color:var(--accent-gold);">Drafts: Ready</span>
              </div>
              <p style="font-size:12px; color:var(--text-muted); max-width:750px; line-height:1.6;">
                All modifications are saved safely to an isolated draft layer. Storefront visitors only see published content.
                Preview draft changes in the live storefront before atomic publishing.
              </p>
            </div>
            <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap;">
              <button class="btn btn-outline" onclick="openCmsPreview()" style="font-size:11px; padding:8px 16px;">
                👁 Preview Draft Changes
              </button>
              <button class="btn" onclick="openPublishModal()" style="font-size:11px; padding:8px 20px;">
                ✦ Publish All to Storefront
              </button>
            </div>
          </div>

          <!-- CMS Subtabs Navigation -->
          <div style="display:flex; gap:8px; border-bottom:1px solid rgba(197,162,101,0.2); padding-bottom:10px; margin-bottom:24px; flex-wrap:wrap;">
            <button class="tab-btn active" id="cms-subtab-btn-hero" onclick="switchCmsSubtab('hero')">Hero Banner</button>
            <button class="tab-btn" id="cms-subtab-btn-sections" onclick="switchCmsSubtab('sections')">Sections & BodhX</button>
            <button class="tab-btn" id="cms-subtab-btn-media" onclick="switchCmsSubtab('media')">Media Library</button>
            <button class="tab-btn" id="cms-subtab-btn-pages" onclick="switchCmsSubtab('pages')">Pages & Policies</button>
            <button class="tab-btn" id="cms-subtab-btn-settings" onclick="switchCmsSubtab('settings')">Navigation & Brand</button>
            <button class="tab-btn" id="cms-subtab-btn-seo" onclick="switchCmsSubtab('seo')">SEO Metadata</button>
            <button class="tab-btn" id="cms-subtab-btn-history" onclick="switchCmsSubtab('history')">Version History & Rollbacks</button>
          </div>

          <!-- ---------------------------------------------------------------- -->
          <!-- PANE 1: HERO BANNER                                              -->
          <!-- ---------------------------------------------------------------- -->
          <div id="cms-pane-hero" class="cms-pane" style="display:block;">
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:24px;">
              <div>
                <div class="form-group" style="margin-bottom:16px;">
                  <label class="form-label">Tagline Eyebrow</label>
                  <input type="text" id="cms-hero-eyebrow" class="form-input" placeholder="e.g. HAUTE COUTURE · ROYAL ATELIER" />
                </div>
                <div class="form-group" style="margin-bottom:16px;">
                  <label class="form-label">Hero Main Title</label>
                  <input type="text" id="cms-hero-title" class="form-input" placeholder="e.g. Imperial Heritage, Reimagined" />
                </div>
                <div class="form-group" style="margin-bottom:16px;">
                  <label class="form-label">Brand Narrative / Subtitle</label>
                  <textarea id="cms-hero-subtitle" class="form-input" rows="3" placeholder="Enter introductory atelier narrative..."></textarea>
                </div>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:14px; margin-bottom:16px;">
                  <div>
                    <label class="form-label">Primary CTA Text</label>
                    <input type="text" id="cms-hero-cta-text" class="form-input" placeholder="e.g. Explore The Collection" />
                  </div>
                  <div>
                    <label class="form-label">Primary CTA Target Link</label>
                    <input type="text" id="cms-hero-cta-link" class="form-input" placeholder="e.g. #collection-section" />
                  </div>
                </div>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:14px; margin-bottom:16px;">
                  <div>
                    <label class="form-label">Secondary CTA Text</label>
                    <input type="text" id="cms-hero-sec-text" class="form-input" placeholder="e.g. The Bridal Dossier →" />
                  </div>
                  <div>
                    <label class="form-label">Secondary CTA Category / Link</label>
                    <input type="text" id="cms-hero-sec-link" class="form-input" placeholder="e.g. Indian Wear" />
                  </div>
                </div>
              </div>

              <div>
                <div style="display:grid; grid-template-columns:140px 1fr; gap:14px; margin-bottom:16px;">
                  <div>
                    <label class="form-label">Backdrop Type</label>
                    <select id="cms-hero-media-type" class="form-select">
                      <option value="image">Image</option>
                      <option value="video">Video</option>
                    </select>
                  </div>
                  <div>
                    <label class="form-label">Media Asset URL</label>
                    <div style="display:flex; gap:8px;">
                      <input type="text" id="cms-hero-media-url" class="form-input" placeholder="/assets/campaign-hero-palace.jpg or https://..." oninput="updateHeroPreviewThumb()" />
                      <button class="btn btn-outline" style="padding:4px 10px; font-size:11px;" onclick="switchCmsSubtab('media')">Library</button>
                    </div>
                  </div>
                </div>

                <div style="margin-bottom:16px;">
                  <label class="form-label">Backdrop Preview</label>
                  <div style="position:relative; width:100%; height:160px; background:#120507; border:1px solid var(--border-gold); border-radius:2px; overflow:hidden;">
                    <img id="cms-hero-thumb-preview" src="/assets/campaign-hero-palace.jpg" style="width:100%; height:100%; object-fit:cover;" onerror="this.onerror=null; if(window.FALLBACK_THUMB) this.src=window.FALLBACK_THUMB;" />
                    <div id="cms-hero-thumb-overlay" style="position:absolute; inset:0; background:rgba(0,0,0,0.65); display:flex; flex-direction:column; justify-content:center; align-items:center; text-align:center; padding:16px;">
                      <span id="cms-hero-preview-eyebrow" style="font-size:9px; letter-spacing:0.2em; color:var(--accent-gold); text-transform:uppercase;">WAAK ATELIER</span>
                      <span id="cms-hero-preview-heading" style="font-family:'Cinzel',serif; font-size:16px; color:#fff; margin:4px 0;">Imperial Heritage</span>
                    </div>
                  </div>
                </div>

                <div style="display:grid; grid-template-columns:1fr 1fr; gap:14px; margin-bottom:16px;">
                  <div>
                    <label class="form-label">Text Alignment</label>
                    <select id="cms-hero-align" class="form-select">
                      <option value="center">Center</option>
                      <option value="left">Left Aligned</option>
                      <option value="right">Right Aligned</option>
                    </select>
                  </div>
                  <div>
                    <label class="form-label">Dark Overlay Opacity: <span id="cms-hero-opacity-val">0.65</span></label>
                    <input type="range" id="cms-hero-opacity" min="0" max="1" step="0.05" value="0.65" style="width:100%; accent-color:var(--accent-gold);" oninput="document.getElementById('cms-hero-opacity-val').innerText = this.value; document.getElementById('cms-hero-thumb-overlay').style.background = 'rgba(0,0,0,' + this.value + ')';" />
                  </div>
                </div>

                <div style="margin-bottom:20px;">
                  <label class="checkbox-label" style="font-size:12px;">
                    <input type="checkbox" id="cms-hero-visible" checked />
                    <span>Hero Banner Section Visible on Storefront</span>
                  </label>
                </div>

                <div style="text-align:right;">
                  <button class="btn" onclick="saveCmsHeroDraft()" style="padding:10px 24px;">
                    ✦ Save Hero Banner Draft
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- ---------------------------------------------------------------- -->
          <!-- PANE 2: SECTIONS & BODHX                                         -->
          <!-- ---------------------------------------------------------------- -->
          <div id="cms-pane-sections" class="cms-pane" style="display:none;">
            <p style="font-size:12px; color:var(--text-muted); margin-bottom:16px;">
              Reorder homepage narrative sections or toggle visibility. Visitors experience the homepage strictly in this designated sequence.
            </p>
            <div id="cms-sections-container" style="display:flex; flex-direction:column; gap:10px; margin-bottom:24px;">
              <!-- Dynamic sections rows rendered by JS -->
            </div>

            <!-- BodhX AI Concierge Settings Card -->
            <div style="background:rgba(18,5,7,0.85); border:1px solid var(--border-gold); padding:20px 24px; border-radius:2px; margin-bottom:24px;">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
                <h3 style="font-family:'Cinzel',serif; font-size:16px; color:var(--accent-gold);">✦ BodhX AI Shopping Concierge Configuration</h3>
                <label class="checkbox-label" style="font-size:12px;">
                  <input type="checkbox" id="cms-bodhx-enabled" checked />
                  <span>Floating Widget Trigger Enabled</span>
                </label>
              </div>
              <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px; margin-bottom:14px;">
                <div>
                  <label class="form-label">Concierge Heading</label>
                  <input type="text" id="cms-bodhx-title" class="form-input" placeholder="e.g. BodhX AI Shopping Concierge" />
                </div>
                <div>
                  <label class="form-label">Concierge Subtitle / Tagline</label>
                  <input type="text" id="cms-bodhx-subtitle" class="form-input" placeholder="e.g. Bespoke fit consultations & royal styling" />
                </div>
              </div>
              <div>
                <label class="form-label">Initial Suggested Prompts (One prompt per line)</label>
                <textarea id="cms-bodhx-prompts" class="form-input" rows="3" placeholder="I am looking for an Ivory Sherwani for a royal evening wedding&#10;What are the best fabrics for summer occasionwear?&#10;How does bespoke alteration work at WAAK?"></textarea>
              </div>
            </div>

            <div style="text-align:right;">
              <button class="btn" onclick="saveCmsSectionsDraft()" style="padding:10px 24px;">
                ✦ Save Sections & BodhX Draft
              </button>
            </div>
          </div>

          <!-- ---------------------------------------------------------------- -->
          <!-- PANE 3: MEDIA LIBRARY                                            -->
          <!-- ---------------------------------------------------------------- -->
          <div id="cms-pane-media" class="cms-pane" style="display:none;">
            <!-- Upload Box -->
            <div style="background:rgba(18,5,7,0.7); border:1px dashed var(--border-gold); padding:20px; border-radius:2px; margin-bottom:20px; display:flex; flex-wrap:wrap; gap:16px; align-items:flex-end;">
              <div style="flex:1; min-width:240px;">
                <label class="form-label">Upload New Media Asset (JPG, PNG, WebP)</label>
                <input type="file" id="cms-media-file" class="form-input" accept="image/jpeg,image/png,image/webp" />
              </div>
              <div style="width:160px;">
                <label class="form-label">Folder</label>
                <select id="cms-media-folder" class="form-select">
                  <option value="general">General</option>
                  <option value="hero">Hero Banners</option>
                  <option value="editorial">Editorial / Campaign</option>
                  <option value="products">Garments</option>
                </select>
              </div>
              <div style="flex:1; min-width:200px;">
                <label class="form-label">Alt Text (Accessibility & SEO)</label>
                <input type="text" id="cms-media-alt" class="form-input" placeholder="e.g. Royal Ivory Raw Silk Sherwani front detail" />
              </div>
              <div>
                <button class="btn" onclick="handleMediaUploadSubmit()" id="btn-upload-media">
                  ✦ Upload to Cloudinary
                </button>
              </div>
            </div>

            <!-- Filter Bar -->
            <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; margin-bottom:16px; flex-wrap:wrap;">
              <div style="display:flex; gap:10px; align-items:center; flex:1;">
                <input type="text" id="cms-media-search" class="form-input" style="max-width:280px; font-size:12px;" placeholder="Search media by filename or alt text..." oninput="filterMediaGrid()" />
                <select id="cms-media-filter-folder" class="form-select" style="max-width:180px; font-size:12px;" onchange="filterMediaGrid()">
                  <option value="all">All Folders</option>
                  <option value="general">General</option>
                  <option value="hero">Hero Banners</option>
                  <option value="editorial">Editorial</option>
                  <option value="products">Garments</option>
                </select>
              </div>
              <div style="font-size:12px; color:var(--text-muted);" id="cms-media-count-label">Loading assets...</div>
            </div>

            <!-- Assets Grid -->
            <div id="cms-media-grid" style="display:grid; grid-template-columns:repeat(auto-fill, minmax(200px, 1fr)); gap:16px;">
              <!-- Asset cards injected by JS -->
            </div>
          </div>

          <!-- ---------------------------------------------------------------- -->
          <!-- PANE 4: PAGES & POLICIES                                         -->
          <!-- ---------------------------------------------------------------- -->
          <div id="cms-pane-pages" class="cms-pane" style="display:none;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
              <div>
                <h3 style="font-family:'Cinzel',serif; font-size:16px; color:var(--accent-gold);">Custom Editorial & Institutional Pages</h3>
                <p style="font-size:12px; color:var(--text-muted);">Manage brand narrative pages, legal policies, and bespoke concierge documents.</p>
              </div>
              <button class="btn" onclick="openPageModal()">+ Create New Page</button>
            </div>

            <div style="overflow-x:auto;">
              <table class="table" style="width:100%; font-size:12px;">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Slug URL</th>
                    <th>Status</th>
                    <th>Type</th>
                    <th>Last Modified</th>
                    <th style="text-align:right;">Actions</th>
                  </tr>
                </thead>
                <tbody id="cms-pages-tbody">
                  <tr><td colspan="6" style="text-align:center; padding:24px; color:var(--text-muted);">Loading pages...</td></tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- ---------------------------------------------------------------- -->
          <!-- PANE 5: NAVIGATION & BRAND SETTINGS                              -->
          <!-- ---------------------------------------------------------------- -->
          <div id="cms-pane-settings" class="cms-pane" style="display:none;">
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:24px;">
              <div>
                <h3 style="font-family:'Cinzel',serif; font-size:16px; color:var(--accent-gold); margin-bottom:12px;">Storefront Announcement Ribbon</h3>
                <div class="form-group" style="margin-bottom:14px;">
                  <label class="checkbox-label" style="font-size:12px;">
                    <input type="checkbox" id="cms-setting-announcement-enabled" checked />
                    <span>Display Top Announcement Bar</span>
                  </label>
                </div>
                <div class="form-group" style="margin-bottom:14px;">
                  <label class="form-label">Announcement Message</label>
                  <textarea id="cms-setting-announcement-bar" class="form-input" rows="2" placeholder="e.g. Complimentary Alteration Consultation at the Atelier | Pan-India Delivery"></textarea>
                </div>
                <div class="form-group" style="margin-bottom:20px;">
                  <label class="form-label">Announcement Target Link (Optional)</label>
                  <input type="text" id="cms-setting-announcement-link" class="form-input" placeholder="e.g. /contact or #collection-section" />
                </div>

                <h3 style="font-family:'Cinzel',serif; font-size:16px; color:var(--accent-gold); margin-bottom:12px;">Brand & Legal Entity Information</h3>
                <div class="form-group" style="margin-bottom:14px;">
                  <label class="form-label">Brand Name</label>
                  <input type="text" id="cms-setting-brand-name" class="form-input" placeholder="WAAK Occasionwear" />
                </div>
                <div class="form-group" style="margin-bottom:14px;">
                  <label class="form-label">Support Email</label>
                  <input type="email" id="cms-setting-email" class="form-input" placeholder="atelier@waak.in" />
                </div>
                <div class="form-group" style="margin-bottom:14px;">
                  <label class="form-label">Concierge Phone / WhatsApp</label>
                  <input type="text" id="cms-setting-phone" class="form-input" placeholder="+91 98765 43210" />
                </div>
              </div>

              <div>
                <h3 style="font-family:'Cinzel',serif; font-size:16px; color:var(--accent-gold); margin-bottom:12px;">Atelier Location & Corporate Identity</h3>
                <div class="form-group" style="margin-bottom:14px;">
                  <label class="form-label">Physical Atelier Address</label>
                  <textarea id="cms-setting-address" class="form-input" rows="3" placeholder="WAAK Flagship Atelier, Defence Colony, New Delhi, India"></textarea>
                </div>
                <div class="form-group" style="margin-bottom:14px;">
                  <label class="form-label">GSTIN / Tax Identification</label>
                  <input type="text" id="cms-setting-gstin" class="form-input" placeholder="07AAAAA0000A1Z5" />
                </div>
                <div class="form-group" style="margin-bottom:20px;">
                  <label class="form-label">Copyright Notice</label>
                  <input type="text" id="cms-setting-copyright" class="form-input" placeholder="© 2026 WAAK Occasionwear. All Royal Rights Reserved." />
                </div>

                <h3 style="font-family:'Cinzel',serif; font-size:16px; color:var(--accent-gold); margin-bottom:12px;">Social Media & Channels</h3>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:20px;">
                  <div>
                    <label class="form-label">Instagram Handle / URL</label>
                    <input type="text" id="cms-setting-instagram" class="form-input" placeholder="https://instagram.com/waak.in" />
                  </div>
                  <div>
                    <label class="form-label">Facebook URL</label>
                    <input type="text" id="cms-setting-facebook" class="form-input" placeholder="https://facebook.com/waak" />
                  </div>
                </div>

                <div style="text-align:right;">
                  <button class="btn" onclick="saveCmsSettingsDraft()" style="padding:10px 24px;">
                    ✦ Save Brand Settings Draft
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- ---------------------------------------------------------------- -->
          <!-- PANE 6: SEO METADATA                                             -->
          <!-- ---------------------------------------------------------------- -->
          <div id="cms-pane-seo" class="cms-pane" style="display:none;">
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:24px;">
              <div>
                <div class="form-group" style="margin-bottom:16px;">
                  <div style="display:flex; justify-content:space-between;">
                    <label class="form-label">Homepage Meta Title</label>
                    <span id="cms-seo-title-count" style="font-size:11px; color:var(--text-muted);">0 / 60 chars</span>
                  </div>
                  <input type="text" id="cms-seo-title" class="form-input" placeholder="WAAK | Luxury Indian Occasionwear & Menswear Atelier" oninput="updateSeoPreview()" />
                </div>
                <div class="form-group" style="margin-bottom:16px;">
                  <div style="display:flex; justify-content:space-between;">
                    <label class="form-label">Homepage Meta Description</label>
                    <span id="cms-seo-desc-count" style="font-size:11px; color:var(--text-muted);">0 / 160 chars</span>
                  </div>
                  <textarea id="cms-seo-description" class="form-input" rows="3" placeholder="Handcrafted raw silk sherwanis, bandhgalas, kurtas, and luxury Indian occasionwear rooted in heritage and authority." oninput="updateSeoPreview()"></textarea>
                </div>
                <div class="form-group" style="margin-bottom:16px;">
                  <label class="form-label">Open Graph / Social Share Card Image URL</label>
                  <input type="text" id="cms-seo-og" class="form-input" placeholder="/assets/campaign-hero-palace.jpg or https://..." oninput="updateSeoPreview()" />
                </div>
                <div class="form-group" style="margin-bottom:20px;">
                  <label class="form-label">Canonical URL</label>
                  <input type="text" id="cms-seo-canonical" class="form-input" placeholder="https://waakshop.com" oninput="updateSeoPreview()" />
                </div>
                <div style="text-align:right;">
                  <button class="btn" onclick="saveCmsSeoDraft()" style="padding:10px 24px;">
                    ✦ Save SEO Metadata Draft
                  </button>
                </div>
              </div>

              <div>
                <label class="form-label">Google Search Snippet Simulation</label>
                <div style="background:#202124; padding:18px 22px; border-radius:8px; border:1px solid #3c4043; margin-bottom:20px; font-family:Arial, sans-serif;">
                  <div style="display:flex; align-items:center; gap:8px; margin-bottom:4px;">
                    <div style="width:18px; height:18px; border-radius:50%; background:#c5a265; display:flex; align-items:center; justify-content:center; color:#120507; font-weight:700; font-size:10px;">W</div>
                    <div>
                      <div style="font-size:12px; color:#bdc1c6;" id="seo-preview-site">WAAK Occasionwear</div>
                      <div style="font-size:10px; color:#9aa0a6;" id="seo-preview-url">https://waakshop.com</div>
                    </div>
                  </div>
                  <div style="color:#8ab4f8; font-size:16px; line-height:1.3; font-weight:400; margin-bottom:4px; text-decoration:none;" id="seo-preview-title">
                    WAAK | Luxury Indian Occasionwear & Menswear Atelier
                  </div>
                  <div style="color:#bdc1c6; font-size:12px; line-height:1.5;" id="seo-preview-desc">
                    Handcrafted raw silk sherwanis, bandhgalas, kurtas, and luxury Indian occasionwear rooted in heritage and authority.
                  </div>
                </div>

                <label class="form-label">Social Share Card Preview</label>
                <div style="background:#120507; border:1px solid var(--border-gold); border-radius:4px; overflow:hidden;">
                  <img id="seo-preview-og-img" src="/assets/campaign-hero-palace.jpg" style="width:100%; height:140px; object-fit:cover;" onerror="this.onerror=null; if(window.FALLBACK_THUMB) this.src=window.FALLBACK_THUMB;" />
                  <div style="padding:10px 14px;">
                    <div style="font-size:10px; color:var(--accent-gold); text-transform:uppercase;">WAAKSHOP.COM</div>
                    <div style="font-size:13px; font-weight:600; color:#fff;" id="seo-preview-og-title">Imperial Heritage, Reimagined</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- ---------------------------------------------------------------- -->
          <!-- PANE 7: VERSION HISTORY & ROLLBACKS                              -->
          <!-- ---------------------------------------------------------------- -->
          <div id="cms-pane-history" class="cms-pane" style="display:none;">
            <p style="font-size:12px; color:var(--text-muted); margin-bottom:16px;">
              Every publication creates an immutable snapshot of all website copy, media references, and SEO tags.
              You can instantly revert the live storefront to any previous snapshot.
            </p>
            <div style="overflow-x:auto;">
              <table class="table" style="width:100%; font-size:12px;">
                <thead>
                  <tr>
                    <th>Version</th>
                    <th>Published At</th>
                    <th>Publisher</th>
                    <th>Description / Changes</th>
                    <th style="text-align:right;">Storefront Action</th>
                  </tr>
                </thead>
                <tbody id="cms-versions-tbody">
                  <tr><td colspan="5" style="text-align:center; padding:24px; color:var(--text-muted);">Loading snapshot history...</td></tr>
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </div>

  <!-- ADD / EDIT PRODUCT MODAL                       -->
  <!-- ============================================== -->
  <div id="product-modal" class="modal-overlay" style="display:none;">
    <div class="modal-card">
      <div class="modal-header">
        <h3 class="modal-title" id="modal-product-heading">Add New Atelier Garment</h3>
        <button class="modal-close" onclick="closeProductModal()">&times;</button>
      </div>

      <form id="product-form" onsubmit="handleProductFormSubmit(event)">
        <input type="hidden" id="form-is-edit" value="false" />
        <input type="hidden" id="form-product-id" value="" />

        <div class="form-grid">
          <!-- Column 1: Details -->
          <div>
            <div class="form-group">
              <label class="form-label">Garment Title *</label>
              <input type="text" id="form-title" class="form-input" required placeholder="e.g. The Ivory Zardozi Sherwani" oninput="autoGenerateId()" />
            </div>

            <div class="form-group">
              <label class="form-label">Handle / Product ID * (Unique)</label>
              <input type="text" id="form-custom-id" class="form-input" required placeholder="e.g. waak-05-emerald-kurta" />
              <small style="font-size:10px; color:var(--text-muted);">Used in URLs and variant SKU prefix</small>
            </div>

            <div class="form-group">
              <label class="form-label">Subtitle / Craft Note</label>
              <input type="text" id="form-subtitle" class="form-input" placeholder="e.g. Spun Banarasi Silk with Handcrafted Antique Wirework" />
            </div>

            <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
              <div class="form-group">
                <label class="form-label">Category *</label>
                <select id="form-category" class="form-select" required>
                  <option value="Sherwanis">Sherwanis</option>
                  <option value="Kurta Sets">Kurta Sets</option>
                  <option value="Indo-Western">Indo-Western</option>
                  <option value="Suits & Blazers">Suits & Blazers</option>
                  <option value="Waistcoats">Waistcoats</option>
                  <option value="Indian Wear">Indian Wear</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label">Occasion *</label>
                <select id="form-occasion" class="form-select" required>
                  <option value="Wedding">Wedding</option>
                  <option value="Reception">Reception</option>
                  <option value="Sangeet">Sangeet</option>
                  <option value="Mehendi">Mehendi</option>
                  <option value="Festive">Festive</option>
                  <option value="Formal">Formal</option>
                  <option value="Cocktail">Cocktail</option>
                </select>
              </div>
            </div>

            <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
              <div class="form-group">
                <label class="form-label">Price (INR ₹) *</label>
                <input type="number" id="form-price" class="form-input" min="1" required placeholder="49500" />
              </div>

              <div class="form-group">
                <label class="form-label">Compare-at Price (INR ₹)</label>
                <input type="number" id="form-original-price" class="form-input" min="0" placeholder="Optional original price" />
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Collection / Series</label>
              <input type="text" id="form-collection" class="form-input" placeholder="e.g. Royal Heritage 2026" />
            </div>

            <div class="checkbox-row">
              <label class="checkbox-label">
                <input type="checkbox" id="form-published" checked />
                <span>Published in Store</span>
              </label>
              <label class="checkbox-label">
                <input type="checkbox" id="form-bestseller" />
                <span>Best Seller</span>
              </label>
              <label class="checkbox-label">
                <input type="checkbox" id="form-new-arrival" />
                <span>New Arrival</span>
              </label>
              <label class="checkbox-label">
                <input type="checkbox" id="form-on-sale" />
                <span>On Sale</span>
              </label>
            </div>

            <div class="form-group">
              <label class="form-label">Atelier Description</label>
              <textarea id="form-description" class="form-textarea" placeholder="Detailed garment description, tailoring details, and craftsmanship notes..."></textarea>
            </div>
          </div>

          <!-- Column 2: Imagery & Sizing Matrix -->
          <div>
            <div class="form-group">
              <label class="form-label">Garment Photography & Gallery *</label>
              
              <!-- Cloudinary Dropzone -->
              <div id="image-dropzone" class="image-dropzone" onclick="document.getElementById('file-upload-input').click()" ondragover="handleDragOver(event)" ondragleave="handleDragLeave(event)" ondrop="handleDrop(event)">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#c5a265" stroke-width="1.6"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                <div style="color:var(--text-ivory); font-size:12px; font-weight:600; margin-top:4px;">Upload Photos from Computer</div>
                <div style="color:var(--text-muted); font-size:10px;">Drag & drop or click to browse (JPEG, PNG, WebP · Max 5MB each)</div>
                <input type="file" id="file-upload-input" multiple accept="image/jpeg,image/png,image/webp" style="display:none;" onchange="handleFileSelect(event)" />
              </div>

              <div id="upload-progress-box" style="display:none; margin-bottom:8px; font-size:11px; color:var(--accent-gold); align-items:center; gap:8px;">
                <span id="upload-progress-text">Uploading to Atelier media storage...</span>
              </div>

              <!-- Visual Gallery Tiles -->
              <div style="display:flex; justify-content:space-between; align-items:center; margin-top:4px;">
                <span style="font-size:11px; color:var(--text-muted);">Current Garment Photos (<span id="gallery-count">0</span>):</span>
                <span style="font-size:10px; color:var(--accent-gold);">Click ★ to set Cover Photo</span>
              </div>
              <div id="gallery-tiles-container" class="gallery-tiles-grid">
                <!-- Injected via renderGalleryTiles() -->
              </div>

              <!-- Quick Studio Presets -->
              <div style="display:flex; justify-content:space-between; align-items:center; margin-top:8px; font-size:11px; color:var(--text-muted);">
                <span>Quick Studio Presets:</span>
                <div>
                  <a href="#" onclick="addPresetImage('/assets/products/ivory-sherwani.jpg'); return false;" style="color:var(--accent-gold); margin-right:6px;">Ivory</a>
                  <a href="#" onclick="addPresetImage('/assets/products/midnight-sherwani.jpg'); return false;" style="color:var(--accent-gold); margin-right:6px;">Midnight</a>
                  <a href="#" onclick="addPresetImage('/assets/products/emerald-kurta.jpg'); return false;" style="color:var(--accent-gold); margin-right:6px;">Emerald</a>
                  <a href="#" onclick="addPresetImage('/assets/products/mauve-bandhgala.jpg'); return false;" style="color:var(--accent-gold);">Mauve</a>
                </div>
              </div>

              <!-- Synchronized Storage Fields -->
              <input type="hidden" id="form-thumbnail" required />
              <textarea id="form-images" style="display:none;"></textarea>
            </div>

            <div class="form-group">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                <label class="form-label" style="margin:0;">Dynamic Sizing & Inventory Allocation</label>
                <div style="display:flex; gap:6px;">
                  <button type="button" class="btn btn-outline" style="padding:2px 8px; font-size:10px;" onclick="addStandardNumericSizes()">+ 36–44</button>
                  <button type="button" class="btn btn-outline" style="padding:2px 8px; font-size:10px;" onclick="addStandardAlphaSizes()">+ XS–XXL</button>
                  <button type="button" class="btn" style="padding:2px 8px; font-size:10px;" onclick="addVariantRow()">+ Add Size</button>
                </div>
              </div>

              <div class="sizes-matrix" style="max-height:280px; overflow-y:auto; padding-right:4px;">
                <div style="display:grid; grid-template-columns:85px 80px 90px 1fr 30px; gap:8px; font-size:10px; color:var(--accent-gold); font-weight:600; text-transform:uppercase; margin-bottom:8px; padding-bottom:4px; border-bottom:1px solid rgba(197, 162, 101, 0.2);">
                  <span>Size</span>
                  <span>Stock Qty</span>
                  <span>Price (₹)</span>
                  <span>Generated SKU</span>
                  <span></span>
                </div>
                <div id="dynamic-variants-list">
                  <!-- Populated dynamically -->
                </div>
              </div>
            </div>
          </div>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; margin-top:24px; border-top:1px solid var(--border-gold); padding-top:16px;">
          <div>
            <button type="button" id="modal-delete-btn" class="btn btn-danger" style="display:none;" onclick="triggerDeleteFromModal()">Delete Garment</button>
          </div>
          <div style="display:flex; gap:12px;">
            <button type="button" class="btn btn-outline" onclick="closeProductModal()">Cancel</button>
            <button type="submit" id="modal-submit-btn" class="btn">Save Garment</button>
          </div>
        </div>
      </form>
    </div>
  </div>

  <!-- ============================================== -->
  <!-- ADD / EDIT CATEGORY MODAL                      -->
  <!-- ============================================== -->
  <div id="category-modal" class="modal-overlay" style="display:none;">
    <div class="modal-card" style="max-width:550px;">
      <div class="modal-header">
        <h3 class="modal-title" id="modal-category-heading">Add New Category</h3>
        <button class="modal-close" onclick="closeCategoryModal()">&times;</button>
      </div>

      <form id="category-form" onsubmit="handleCategoryFormSubmit(event)">
        <input type="hidden" id="category-form-id" value="" />

        <div class="form-group">
          <label class="form-label">Category Name *</label>
          <input type="text" id="category-form-name" class="form-input" required placeholder="e.g. Bandhgalas & Royal Achkans" oninput="autoGenerateCategorySlug()" />
        </div>

        <div class="form-group">
          <label class="form-label">URL Slug *</label>
          <input type="text" id="category-form-slug" class="form-input" required placeholder="e.g. bandhgalas-royal-achkans" />
        </div>

        <div class="form-group">
          <label class="form-label">Description</label>
          <textarea id="category-form-desc" class="form-textarea" style="height:70px;" placeholder="Curatorial description for storefront category discovery..."></textarea>
        </div>

        <div class="form-group">
          <label class="form-label">Cover Image URL</label>
          <div style="display:flex; gap:8px;">
            <input type="text" id="category-form-image" class="form-input" placeholder="/assets/categories/indian-wear.png or Cloudinary URL" onchange="previewCategoryModalImage()" />
            <button type="button" class="btn btn-outline" style="font-size:11px; white-space:nowrap;" onclick="document.getElementById('category-file-upload').click()">Upload</button>
          </div>
          <input type="file" id="category-file-upload" accept="image/*" style="display:none;" onchange="handleCategoryFileUpload(event)" />
          <div id="category-image-preview" style="margin-top:8px; display:none;">
            <img id="category-preview-img" src="" alt="Preview" style="height:60px; width:90px; object-fit:cover; border-radius:4px; border:1px solid var(--border-gold);" />
          </div>
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
          <div class="form-group">
            <label class="form-label">Display Order</label>
            <input type="number" id="category-form-order" class="form-input" value="0" />
          </div>
          <div class="form-group" style="display:flex; align-items:center; padding-top:24px;">
            <label class="checkbox-label">
              <input type="checkbox" id="category-form-active" checked />
              <span>Active in Storefront</span>
            </label>
          </div>
        </div>

        <div style="display:flex; justify-content:flex-end; gap:12px; margin-top:20px; border-top:1px solid var(--border-gold); padding-top:16px;">
          <button type="button" class="btn btn-outline" onclick="closeCategoryModal()">Cancel</button>
          <button type="submit" id="category-form-submit-btn" class="btn">Save Category</button>
        </div>
      </form>
    </div>
  </div>

  <!-- ============================================== -->
  <!-- ADD / EDIT SIZE MODAL                          -->
  <!-- ============================================== -->
  <div id="size-modal" class="modal-overlay" style="display:none;">
    <div class="modal-card" style="max-width:480px;">
      <div class="modal-header">
        <h3 class="modal-title" id="modal-size-heading">Add New Master Size</h3>
        <button class="modal-close" onclick="closeSizeModal()">&times;</button>
      </div>

      <form id="size-form" onsubmit="handleSizeFormSubmit(event)">
        <input type="hidden" id="size-form-id" value="" />

        <div class="form-group">
          <label class="form-label">Size Label *</label>
          <input type="text" id="size-form-label" class="form-input" required placeholder="e.g. 46, 3XL, or Bespoke" />
        </div>

        <div class="form-group">
          <label class="form-label">Size Type</label>
          <select id="size-form-type" class="form-select">
            <option value="numeric">Numeric (e.g. 36, 38, 40, 42, 44, 46)</option>
            <option value="alphabetic">Alphabetic (e.g. XS, S, M, L, XL, XXL)</option>
            <option value="custom">Custom / Bespoke Tailoring</option>
          </select>
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
          <div class="form-group">
            <label class="form-label">Display Order</label>
            <input type="number" id="size-form-order" class="form-input" value="0" />
          </div>
          <div class="form-group" style="display:flex; align-items:center; padding-top:24px;">
            <label class="checkbox-label">
              <input type="checkbox" id="size-form-active" checked />
              <span>Active for Allocation</span>
            </label>
          </div>
        </div>

        <div style="display:flex; justify-content:flex-end; gap:12px; margin-top:20px; border-top:1px solid var(--border-gold); padding-top:16px;">
          <button type="button" class="btn btn-outline" onclick="closeSizeModal()">Cancel</button>
          <button type="submit" id="size-form-submit-btn" class="btn">Save Size</button>
        </div>
      </form>
    </div>
  </div>

  <!-- ============================================== -->
  <!-- BULK PRICE ADJUSTMENT MODAL (Task 8)           -->
  <!-- ============================================== -->
  <div id="bulk-price-modal" class="modal-overlay" style="display:none;">
    <div class="modal-card" style="max-width:440px;">
      <div class="modal-header">
        <h3 class="modal-title">Adjust Prices on Selected Garments</h3>
        <button class="modal-close" onclick="closeBulkPriceModal()">&times;</button>
      </div>
      <form onsubmit="submitBulkPriceAdjustment(event)">
        <p style="font-size:12px; color:var(--text-muted); margin-bottom:16px;">
          Adjust selling prices and all variant prices for <strong id="bulk-price-count" style="color:var(--accent-gold);">0</strong> selected garments.
        </p>
        <div class="form-group">
          <label class="form-label">Adjustment Type</label>
          <select id="bulk-price-type" class="form-select">
            <option value="percent">Percentage Change (%)</option>
            <option value="fixed">Fixed INR Amount (₹)</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Direction</label>
          <select id="bulk-price-dir" class="form-select">
            <option value="increase">Increase Price (+)</option>
            <option value="decrease">Decrease Price (-)</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Amount / Percentage *</label>
          <input type="number" id="bulk-price-val" class="form-input" required min="1" step="any" placeholder="e.g. 10 for 10% or 2000 for ₹2,000" />
        </div>
        <div style="display:flex; justify-content:flex-end; gap:12px; margin-top:20px; border-top:1px solid var(--border-gold); padding-top:16px;">
          <button type="button" class="btn btn-outline" onclick="closeBulkPriceModal()">Cancel</button>
          <button type="submit" class="btn">Apply Price Changes</button>
        </div>
      </form>
    </div>
  </div>

  <!-- ============================================== -->
  <!-- BULK CATEGORY REASSIGNMENT MODAL (Task 8)      -->
  <!-- ============================================== -->
  <div id="bulk-category-modal" class="modal-overlay" style="display:none;">
    <div class="modal-card" style="max-width:440px;">
      <div class="modal-header">
        <h3 class="modal-title">Bulk Assign Category</h3>
        <button class="modal-close" onclick="closeBulkCategoryModal()">&times;</button>
      </div>
      <form onsubmit="submitBulkCategoryAssignment(event)">
        <p style="font-size:12px; color:var(--text-muted); margin-bottom:16px;">
          Reassign <strong id="bulk-cat-count" style="color:var(--accent-gold);">0</strong> selected garments to a master category.
        </p>
        <div class="form-group">
          <label class="form-label">Destination Category</label>
          <select id="bulk-category-select" class="form-select">
            <!-- Populated from allCategories -->
          </select>
        </div>
        <div style="display:flex; justify-content:flex-end; gap:12px; margin-top:20px; border-top:1px solid var(--border-gold); padding-top:16px;">
          <button type="button" class="btn btn-outline" onclick="closeBulkCategoryModal()">Cancel</button>
          <button type="submit" class="btn">Update Category</button>
        </div>
      </form>
    </div>
  </div>

  <!-- ============================================== -->
  <!-- COLUMN INSTRUCTIONS GUIDE MODAL (Task 1)       -->
  <!-- ============================================== -->
  <div id="bulk-instructions-modal" class="modal-overlay" style="display:none;">
    <div class="modal-card" style="max-width:720px; max-height:85vh; overflow-y:auto;">
      <div class="modal-header">
        <h3 class="modal-title">Bulk Import Field Guide & Media Rules</h3>
        <button class="modal-close" onclick="closeInstructionsModal()">&times;</button>
      </div>
      <div style="padding:10px 0; font-size:12px; color:var(--text-ivory); line-height:1.6;">
        <h4 style="color:var(--accent-gold); margin-bottom:6px; font-family:'Cinzel',serif;">Spreadsheet Columns</h4>
        <div class="data-table-wrapper" style="margin-bottom:20px;">
          <table class="data-table" style="font-size:11px;">
            <thead>
              <tr>
                <th>Column Header</th>
                <th>Required</th>
                <th>Example Value</th>
                <th>Guidelines & Purpose</th>
              </tr>
            </thead>
            <tbody id="instructions-tbody">
              <!-- Populated dynamically from API -->
            </tbody>
          </table>
        </div>

        <h4 style="color:var(--accent-gold); margin-bottom:6px; font-family:'Cinzel',serif;">Automatic SKU Image Matching Rules</h4>
        <ul style="padding-left:18px; margin-bottom:20px; color:var(--text-muted);">
          <li>Name image files using the exact Product SKU prefix: <code>WAAK-001_01.jpg</code>, <code>WAAK-001_02.png</code>.</li>
          <li>Files containing <code>_01</code>, <code>-1</code>, or <code>_front</code> automatically become the primary storefront silhouette cover.</li>
          <li>Subsequent images become the full-screen interactive PDP gallery perspectives in natural alphanumeric sequence.</li>
          <li>You may upload individual images or bundle them into a single <code>.zip</code> archive.</li>
        </ul>
      </div>
      <div style="display:flex; justify-content:flex-end; border-top:1px solid var(--border-gold); padding-top:14px;">
        <button type="button" class="btn" onclick="closeInstructionsModal()">Close Guide</button>
      </div>
    </div>
  </div>

  <!-- ============================================== -->
  <!-- CMS PAGE MODAL (CREATE / EDIT EDITORIAL PAGE) -->
  <!-- ============================================== -->
  <div id="cms-page-modal" class="modal-overlay" style="display:none;">
    <div class="modal-box" style="max-width:760px; max-height:90vh; overflow-y:auto;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px; border-bottom:1px solid var(--border-gold); padding-bottom:12px;">
        <h3 style="font-family:'Cinzel',serif; color:var(--accent-gold); font-size:18px;" id="cms-page-modal-title">✦ Edit Editorial Page</h3>
        <button class="btn btn-outline" style="padding:4px 10px; font-size:11px;" onclick="closePageModal()">✕</button>
      </div>

      <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px; margin-bottom:14px;">
        <div>
          <label class="form-label">Page Title</label>
          <input type="text" id="cms-page-input-title" class="form-input" placeholder="e.g. The Atelier Heritage" oninput="autoGeneratePageSlug()" />
        </div>
        <div>
          <label class="form-label">URL Slug</label>
          <input type="text" id="cms-page-input-slug" class="form-input" placeholder="e.g. atelier-heritage" />
        </div>
      </div>

      <div class="form-group" style="margin-bottom:14px;">
        <label class="form-label">Short Excerpt / Summary</label>
        <textarea id="cms-page-input-excerpt" class="form-input" rows="2" placeholder="Brief summary displayed in search and header..."></textarea>
      </div>

      <div class="form-group" style="margin-bottom:14px;">
        <label class="form-label">Page Body Content (Markdown & HTML supported)</label>
        <textarea id="cms-page-input-content" class="form-input" rows="10" placeholder="Write page copy here..."></textarea>
      </div>

      <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px; margin-bottom:14px;">
        <div>
          <label class="form-label">Meta Title (SEO)</label>
          <input type="text" id="cms-page-input-meta-title" class="form-input" placeholder="e.g. The Atelier Heritage | WAAK" />
        </div>
        <div>
          <label class="form-label">Meta Description (SEO)</label>
          <input type="text" id="cms-page-input-meta-desc" class="form-input" placeholder="Discover the royal history..." />
        </div>
      </div>

      <div class="form-group" style="margin-bottom:24px;">
        <label class="checkbox-label" style="font-size:12px;">
          <input type="checkbox" id="cms-page-input-published" checked />
          <span>Page is Live & Accessible to Public</span>
        </label>
      </div>

      <div style="display:flex; justify-content:flex-end; gap:12px;">
        <button class="btn btn-outline" onclick="closePageModal()">Cancel</button>
        <button class="btn" onclick="savePageModalData()">✦ Save Page Draft</button>
      </div>
    </div>
  </div>

  <!-- ============================================== -->
  <!-- CMS ATOMIC PUBLISH MODAL                       -->
  <!-- ============================================== -->
  <div id="cms-publish-modal" class="modal-overlay" style="display:none;">
    <div class="modal-box" style="max-width:540px;">
      <h3 style="font-family:'Cinzel',serif; color:var(--accent-gold); font-size:18px; margin-bottom:10px;">✦ Publish All Drafts to Live Storefront</h3>
      <p style="font-size:12px; color:var(--text-muted); line-height:1.6; margin-bottom:16px;">
        This will promote all saved draft changes (Hero banner, section ordering, BodhX controls, editorial pages, brand settings, and SEO) directly to the public live website in a single atomic transaction.
        A rollback snapshot will be permanently saved.
      </p>

      <div class="form-group" style="margin-bottom:20px;">
        <label class="form-label">Publication Notes / Description</label>
        <input type="text" id="cms-publish-notes" class="form-input" placeholder="e.g. Updated festive hero campaign and BodhX prompts" />
      </div>

      <div style="display:flex; justify-content:flex-end; gap:12px;">
        <button class="btn btn-outline" onclick="closePublishModal()">Cancel</button>
        <button class="btn" id="btn-confirm-cms-publish" onclick="confirmPublishAllCms()">✦ Confirm & Publish Live</button>
      </div>
    </div>
  </div>

    <!-- Toast Notification element -->
  <div id="toast-notification">Notification message</div>

  <script>
    let adminToken = localStorage.getItem('waak_admin_token');
    let allProducts = [];
    let allCategories = [];
    let allSizes = [];
    let currentEditingCategoryId = null;
    let currentEditingSizeId = null;
    let selectedProductIds = new Set();
    let currentWizardStep = 1;
    let stagedSpreadsheetFile = null;
    let stagedImageFiles = [];
    let stagedZipFile = null;
    let uploadedImageRefs = [];
    let currentPreviewData = null;
    const FALLBACK_THUMB = window.FALLBACK_THUMB;

    // Tab Switching
    function switchTab(tab) {
      document.getElementById('view-products').style.display = tab === 'products' ? 'block' : 'none';
      document.getElementById('view-orders').style.display = tab === 'orders' ? 'block' : 'none';
      document.getElementById('view-categories').style.display = tab === 'categories' ? 'block' : 'none';
      document.getElementById('view-sizes').style.display = tab === 'sizes' ? 'block' : 'none';
      document.getElementById('view-bulk').style.display = tab === 'bulk' ? 'block' : 'none';
      document.getElementById('view-cms').style.display = tab === 'cms' ? 'block' : 'none';
      document.getElementById('tab-btn-products').className = 'tab-btn ' + (tab === 'products' ? 'active' : '');
      document.getElementById('tab-btn-orders').className = 'tab-btn ' + (tab === 'orders' ? 'active' : '');
      document.getElementById('tab-btn-categories').className = 'tab-btn ' + (tab === 'categories' ? 'active' : '');
      document.getElementById('tab-btn-sizes').className = 'tab-btn ' + (tab === 'sizes' ? 'active' : '');
      document.getElementById('tab-btn-bulk').className = 'tab-btn ' + (tab === 'bulk' ? 'active' : '');
      document.getElementById('tab-btn-cms').className = 'tab-btn ' + (tab === 'cms' ? 'active' : '');
      if (tab === 'orders') loadOrders();
      if (tab === 'categories') loadCategories();
      if (tab === 'sizes') loadSizes();
      if (tab === 'products') {
        if (allProducts.length === 0) {
          fetchProductsFromServer();
        } else {
          applyLocalFilters();
        }
      }
      if (tab === 'bulk') initBulkWizard();
      if (tab === 'cms') loadCmsData();
    }

    // Toast Alert
    function showToast(msg, isError = false) {
      const toast = document.getElementById('toast-notification');
      toast.innerText = msg;
      toast.style.borderColor = isError ? '#ef9a9a' : '#c5a265';
      toast.style.color = isError ? '#ef9a9a' : '#f4efe6';
      toast.style.display = 'block';
      setTimeout(() => { toast.style.display = 'none'; }, 4000);
    }

    // Authentication
    async function loginAdmin() {
      const email = document.getElementById('login-email').value;
      const password = document.getElementById('login-password').value;
      const errorDiv = document.getElementById('login-error');
      errorDiv.innerText = '';

      try {
        const res = await fetch('/admin/auth/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Authentication failed');

        adminToken = data.token;
        localStorage.setItem('waak_admin_token', adminToken);
        localStorage.setItem('waak_admin_user', JSON.stringify(data.admin));
        showDashboard();
      } catch (err) {
        errorDiv.innerText = err.message;
      }
    }

    function logoutAdmin() {
      localStorage.removeItem('waak_admin_token');
      localStorage.removeItem('waak_admin_user');
      adminToken = null;
      allProducts = [];
      document.getElementById('dashboard-panel').style.display = 'none';
      document.getElementById('nav-actions').style.display = 'none';
      document.getElementById('auth-panel').style.display = 'block';
    }

    function showDashboard() {
      document.getElementById('auth-panel').style.display = 'none';
      document.getElementById('dashboard-panel').style.display = 'block';
      document.getElementById('nav-actions').style.display = 'flex';
      const user = JSON.parse(localStorage.getItem('waak_admin_user') || '{}');
      document.getElementById('admin-user-label').innerText = 'Signed in as ' + (user.email || 'Admin');
      loadStats();
      fetchProductsFromServer();
      loadCategories();
      loadSizes();
    }

    async function loadStats() {
      if (!adminToken) return;
      try {
        const res = await fetch('/admin/stats', { headers: { 'Authorization': 'Bearer ' + adminToken } });
        if (res.status === 401 || res.status === 403) return logoutAdmin();
        const stats = await res.json();
        document.getElementById('stat-revenue').innerText = '₹' + (stats.total_revenue || 0).toLocaleString('en-IN');
        document.getElementById('stat-orders').innerText = stats.total_orders || 0;
      } catch (e) {
        console.error('Failed to load stats', e);
      }
    }

    // Fast In-Memory Catalogue Synchronization
    async function fetchProductsFromServer(notify = false) {
      if (!adminToken) return;
      try {
        const res = await fetch('/admin/products', {
          headers: { 'Authorization': 'Bearer ' + adminToken }
        });
        if (res.status === 401 || res.status === 403) return logoutAdmin();
        const data = await res.json();
        allProducts = data.products || [];

        // Update aggregate counts
        document.getElementById('stat-products').innerText = allProducts.length;
        const totalUnits = allProducts.reduce((acc, p) => acc + (p.total_inventory || 0), 0);
        document.getElementById('stat-total-stock').innerText = totalUnits;

        applyLocalFilters();
        if (notify) showToast('Catalogue synchronized with database');
      } catch (err) {
        showToast('Failed to load products: ' + err.message, true);
      }
    }

    // Instant Synchronous Client-Side Filtering (0ms network latency on typing/filter changes)
    function applyLocalFilters() {
      const search = (document.getElementById('prod-search').value || '').trim().toLowerCase();
      const category = document.getElementById('prod-category-filter').value;
      const status = document.getElementById('prod-status-filter').value;
      const stock = document.getElementById('prod-stock-filter').value;

      const filtered = allProducts.filter(p => {
        // 1. Search filter: matches title, id, subtitle, or variant sku
        if (search) {
          const matchTitle = (p.title || '').toLowerCase().includes(search);
          const matchId = (p.id || '').toLowerCase().includes(search);
          const matchSubtitle = (p.subtitle || '').toLowerCase().includes(search);
          const matchSku = (p.variants || []).some(v => (v.sku || '').toLowerCase().includes(search));
          if (!matchTitle && !matchId && !matchSubtitle && !matchSku) return false;
        }

        // 2. Category filter
        if (category && category !== 'All' && category !== 'all') {
          if ((p.category || '').toLowerCase() !== category.toLowerCase()) return false;
        }

        // 3. Status filter
        if (status === 'published') {
          if (p.is_published === false) return false;
        } else if (status === 'draft') {
          if (p.is_published !== false) return false;
        }

        // 4. Stock filter
        const totalStock = p.total_inventory !== undefined ? p.total_inventory : (p.variants || []).reduce((acc, v) => acc + (v.stock_quantity || 0), 0);
        if (stock === 'in_stock') {
          if (totalStock <= 4) return false;
        } else if (stock === 'low_stock') {
          if (totalStock === 0 || totalStock > 4) return false;
        } else if (stock === 'out_of_stock') {
          if (totalStock > 0) return false;
        }

        return true;
      });

      renderProductsTable(filtered);
    }

    function renderProductsTable(products) {
      const tbody = document.getElementById('products-table-body');
      if (products.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align:center; padding:36px; color:var(--text-muted);">No garments match the current criteria.</td></tr>';
        updateBulkToolbar();
        return;
      }

      tbody.innerHTML = products.map(p => {
        const totalStock = p.total_inventory !== undefined ? p.total_inventory : (p.variants || []).reduce((acc, v) => acc + (v.stock_quantity || 0), 0);
        let stockBadge = '<span class="status-badge badge-instock">' + totalStock + ' in stock</span>';
        if (totalStock === 0) {
          stockBadge = '<span class="status-badge badge-nostock">Out of Stock</span>';
        } else if (totalStock <= 4) {
          stockBadge = '<span class="status-badge badge-lowstock">' + totalStock + ' low stock</span>';
        }

        const isPub = p.is_published !== false;
        const statusBadge = isPub 
          ? '<span class="status-badge badge-published">Published</span>' 
          : '<span class="status-badge badge-draft">Draft</span>';

        // Size breakdown pills
        const sizePills = (p.variants || []).map(v => 
          '<span class="tag-pill">Sz ' + v.size + ': ' + v.stock_quantity + '</span>'
        ).join('');

        const comparePrice = p.original_price ? '<span style="text-decoration:line-through; font-size:11px; color:var(--text-muted); margin-left:6px;">₹' + p.original_price.toLocaleString('en-IN') + '</span>' : '';

        return '<tr>' +
          '<td style="text-align:center;"><input type="checkbox" class="prod-row-chk" value="' + p.id + '" onchange="handleProductCheckboxChange()" ' + (selectedProductIds.has(p.id) ? 'checked' : '') + ' /></td>' +
          '<td><img src="' + (p.thumbnail || FALLBACK_THUMB) + '" class="product-thumb" alt="' + p.title + '" loading="lazy" onerror="this.onerror=null; this.src=FALLBACK_THUMB;" /></td>' +
          '<td>' +
            '<strong style="color:var(--text-ivory); font-size:14px;">' + p.title + '</strong><br/>' +
            '<small style="font-family:monospace; color:var(--accent-gold); font-size:11px;">' + p.id + '</small>' +
            (p.subtitle ? '<br/><small style="color:var(--text-muted); font-size:11px;">' + p.subtitle + '</small>' : '') +
          '</td>' +
          '<td>' +
            '<div>' + p.category + '</div>' +
            '<small style="color:var(--text-muted);">' + p.occasion + '</small>' +
          '</td>' +
          '<td>' +
            '<strong>₹' + p.price.toLocaleString('en-IN') + '</strong>' + comparePrice +
          '</td>' +
          '<td>' +
            '<div>' + stockBadge + '</div>' +
            '<div style="margin-top:4px;">' + (sizePills || '<small style="color:var(--text-muted);">No sizes registered</small>') + '</div>' +
          '</td>' +
          '<td>' +
            '<a href="#" onclick="toggleProductPublish(\\'' + p.id + '\\', ' + (!isPub) + '); return false;" style="text-decoration:none;" title="Click to toggle store publication">' +
              statusBadge +
            '</a>' +
          '</td>' +
          '<td style="text-align:right; white-space:nowrap;">' +
            '<button class="btn btn-outline" style="padding:4px 10px; font-size:11px; margin-right:6px;" onclick="openEditProductModal(\\'' + p.id + '\\')">Edit</button>' +
            '<button class="btn btn-danger" style="padding:4px 8px; font-size:11px;" onclick="confirmDeleteProduct(\\'' + p.id + '\\', \\'' + p.title.replace(/'/g, "\\\\'") + '\\')">Delete</button>' +
          '</td>' +
        '</tr>';
      }).join('');
    }

    // Toggle Published / Draft
    async function toggleProductPublish(productId, newStatus) {
      if (!adminToken) return;
      try {
        const res = await fetch('/admin/products/' + productId + '/publish', {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + adminToken
          },
          body: JSON.stringify({ is_published: newStatus })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to update publication status');
        showToast('Garment ' + (newStatus ? 'published in store' : 'moved to draft'));
        await fetchProductsFromServer();
      } catch (err) {
        showToast(err.message, true);
      }
    }

    // Modal Operations
    function openAddProductModal() {
      document.getElementById('modal-product-heading').innerText = 'Add New Atelier Garment';
      document.getElementById('form-is-edit').value = 'false';
      document.getElementById('form-product-id').value = '';
      document.getElementById('form-custom-id').readOnly = false;
      document.getElementById('modal-delete-btn').style.display = 'none';

      // Reset fields
      document.getElementById('form-title').value = '';
      document.getElementById('form-custom-id').value = '';
      document.getElementById('form-subtitle').value = '';
      populateCategoryDropdown('Sherwanis');
      document.getElementById('form-occasion').value = 'Wedding';
      document.getElementById('form-price').value = '';
      document.getElementById('form-original-price').value = '';
      document.getElementById('form-collection').value = '';
      document.getElementById('form-published').checked = true;
      document.getElementById('form-bestseller').checked = false;
      document.getElementById('form-new-arrival').checked = true;
      document.getElementById('form-on-sale').checked = false;
      document.getElementById('form-description').value = '';

      // Reset media manager
      currentModalImages = ['/assets/products/ivory-sherwani.jpg'];
      currentCoverImage = '/assets/products/ivory-sherwani.jpg';
      renderGalleryTiles();

      // Reset dynamic variants
      renderProductVariants([]);
      document.getElementById('product-modal').style.display = 'flex';
    }

    async function openEditProductModal(productId) {
      if (!adminToken) return;
      try {
        const res = await fetch('/admin/products/' + productId, {
          headers: { 'Authorization': 'Bearer ' + adminToken }
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to fetch garment details');
        const p = data.product;

        document.getElementById('modal-product-heading').innerText = 'Edit Garment: ' + p.title;
        document.getElementById('form-is-edit').value = 'true';
        document.getElementById('form-product-id').value = p.id;
        document.getElementById('form-custom-id').value = p.id;
        document.getElementById('form-custom-id').readOnly = true;
        document.getElementById('modal-delete-btn').style.display = 'inline-block';

        document.getElementById('form-title').value = p.title || '';
        document.getElementById('form-subtitle').value = p.subtitle || '';
        populateCategoryDropdown(p.category || 'Sherwanis');
        document.getElementById('form-occasion').value = p.occasion || 'Wedding';
        document.getElementById('form-price').value = p.price || '';
        document.getElementById('form-original-price').value = p.original_price || '';
        document.getElementById('form-collection').value = p.collection || '';
        document.getElementById('form-published').checked = p.is_published !== false;
        document.getElementById('form-bestseller').checked = Boolean(p.is_bestseller);
        document.getElementById('form-new-arrival').checked = Boolean(p.is_new_arrival);
        document.getElementById('form-on-sale').checked = Boolean(p.on_sale);
        document.getElementById('form-description').value = p.description || '';

        // Non-destructive image loading: preserve all existing photos
        const existingThumb = (p.thumbnail || '').trim();
        const existingImgs = (p.images || []).map(s => (s || '').trim()).filter(Boolean);
        const combined = [existingThumb, ...existingImgs].filter(Boolean);
        currentModalImages = Array.from(new Set(combined));
        if (currentModalImages.length === 0) {
          currentModalImages = ['/assets/products/ivory-sherwani.jpg'];
        }
        currentCoverImage = existingThumb || currentModalImages[0];
        renderGalleryTiles();

        // Populate dynamic variants
        renderProductVariants(p.variants || []);
        document.getElementById('product-modal').style.display = 'flex';
      } catch (err) {
        showToast(err.message, true);
      }
    }

    function closeProductModal() {
      document.getElementById('product-modal').style.display = 'none';
    }

    function autoGenerateId() {
      if (document.getElementById('form-is-edit').value === 'true') return;
      const title = document.getElementById('form-title').value;
      const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      document.getElementById('form-custom-id').value = slug ? ('waak-' + slug) : '';
      updateSkuPreviews(slug ? ('waak-' + slug) : 'waak-new');
    }

    function updateSkuPreviews(prefix) {
      const cleanPrefix = (prefix || 'WAAK').toUpperCase();
      ['36','38','40','42','44'].forEach(sz => {
        document.getElementById('sku-preview-' + sz).innerText = 'WAAK-' + cleanPrefix + '-' + sz;
      });
    }

    // Media Manager Studio State & Methods
    let currentModalImages = [];
    let currentCoverImage = '';

    function renderGalleryTiles() {
      const container = document.getElementById('gallery-tiles-container');
      const countEl = document.getElementById('gallery-count');
      if (!container) return;

      if (!currentModalImages || currentModalImages.length === 0) {
        container.innerHTML = '<div style="grid-column: 1 / -1; text-align:center; padding:16px; font-size:11px; color:var(--text-muted);">No photos attached. Upload photos from your computer or choose a preset.</div>';
        if (countEl) countEl.innerText = '0';
        document.getElementById('form-thumbnail').value = '';
        document.getElementById('form-images').value = '';
        return;
      }

      if (!currentCoverImage || !currentModalImages.includes(currentCoverImage)) {
        currentCoverImage = currentModalImages[0];
      }

      if (countEl) countEl.innerText = currentModalImages.length;
      document.getElementById('form-thumbnail').value = currentCoverImage;
      document.getElementById('form-images').value = currentModalImages.join('\\n');

      container.innerHTML = currentModalImages.map((url, idx) => {
        const isCover = url === currentCoverImage;
        const leftDisabled = idx === 0 ? 'opacity:0.25; pointer-events:none;' : '';
        const rightDisabled = idx === currentModalImages.length - 1 ? 'opacity:0.25; pointer-events:none;' : '';
        const safeUrl = url.replace(/'/g, "\\\\'");

        return '<div class="gallery-tile ' + (isCover ? 'is-cover' : '') + '">' +
          '<img src="' + url + '" onerror="this.onerror=null; this.src=FALLBACK_THUMB;" />' +
          (isCover ? '<span class="tile-cover-badge">★ Cover</span>' : '') +
          '<div class="tile-overlay-btns">' +
            '<button type="button" class="tile-btn" title="Set as Cover Photo" onclick="setCoverPhoto(\\'' + safeUrl + '\\')">' + (isCover ? '★' : '☆') + '</button>' +
            '<button type="button" class="tile-btn" style="' + leftDisabled + '" title="Move Left" onclick="moveGalleryPhoto(' + idx + ', -1)">◀</button>' +
            '<button type="button" class="tile-btn" style="' + rightDisabled + '" title="Move Right" onclick="moveGalleryPhoto(' + idx + ', 1)">▶</button>' +
            '<button type="button" class="tile-btn btn-del" title="Remove Photo" onclick="removeGalleryPhoto(' + idx + ')">×</button>' +
          '</div>' +
        '</div>';
      }).join('');
    }

    function setCoverPhoto(url) {
      currentCoverImage = url;
      renderGalleryTiles();
    }

    function moveGalleryPhoto(idx, dir) {
      const targetIdx = idx + dir;
      if (targetIdx < 0 || targetIdx >= currentModalImages.length) return;
      const temp = currentModalImages[idx];
      currentModalImages[idx] = currentModalImages[targetIdx];
      currentModalImages[targetIdx] = temp;
      renderGalleryTiles();
    }

    function removeGalleryPhoto(idx) {
      const removed = currentModalImages.splice(idx, 1)[0];
      if (currentCoverImage === removed) {
        currentCoverImage = currentModalImages[0] || '';
      }
      renderGalleryTiles();
    }

    function addPresetImage(url) {
      if (!currentModalImages.includes(url)) {
        currentModalImages.push(url);
      }
      if (!currentCoverImage) currentCoverImage = url;
      renderGalleryTiles();
    }

    // Drag and Drop & File Upload Handlers
    function handleDragOver(e) {
      e.preventDefault();
      e.stopPropagation();
      const el = document.getElementById('image-dropzone');
      if (el) el.classList.add('dragover');
    }

    function handleDragLeave(e) {
      e.preventDefault();
      e.stopPropagation();
      const el = document.getElementById('image-dropzone');
      if (el) el.classList.remove('dragover');
    }

    function handleDrop(e) {
      e.preventDefault();
      e.stopPropagation();
      const el = document.getElementById('image-dropzone');
      if (el) el.classList.remove('dragover');
      const files = e.dataTransfer && e.dataTransfer.files;
      if (files && files.length > 0) {
        uploadFilesToServer(files);
      }
    }

    function handleFileSelect(e) {
      const files = e.target.files;
      if (files && files.length > 0) {
        uploadFilesToServer(files);
      }
      e.target.value = '';
    }

    async function uploadFilesToServer(fileList) {
      if (!adminToken) return;
      const progressBox = document.getElementById('upload-progress-box');
      const progressText = document.getElementById('upload-progress-text');

      const formData = new FormData();
      let validCount = 0;

      for (let i = 0; i < fileList.length; i++) {
        const file = fileList[i];
        if (file.size > 5 * 1024 * 1024) {
          showToast('Image ' + file.name + ' exceeds 5MB limit.', true);
          continue;
        }
        formData.append('images', file);
        validCount++;
      }

      if (validCount === 0) return;

      if (progressBox) progressBox.style.display = 'flex';
      if (progressText) progressText.innerText = 'Uploading ' + validCount + ' image(s) to Atelier cloud storage...';

      try {
        const res = await fetch('/admin/upload/images', {
          method: 'POST',
          headers: { 'Authorization': 'Bearer ' + adminToken },
          body: formData,
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Upload failed');

        (data.images || []).forEach(img => {
          const url = img.secure_url;
          if (!currentModalImages.includes(url)) {
            currentModalImages.push(url);
          }
        });

        if (!currentCoverImage && currentModalImages.length > 0) {
          currentCoverImage = currentModalImages[0];
        }

        renderGalleryTiles();
        showToast('Successfully uploaded ' + (data.images ? data.images.length : validCount) + ' image(s)');
      } catch (err) {
        showToast('Upload error: ' + err.message, true);
      } finally {
        if (progressBox) progressBox.style.display = 'none';
      }
    }

    // Submit Add or Edit Form
    async function handleProductFormSubmit(e) {
      e.preventDefault();
      if (!adminToken) return;

      const isEdit = document.getElementById('form-is-edit').value === 'true';
      const productId = document.getElementById('form-product-id').value || document.getElementById('form-custom-id').value;
      const submitBtn = document.getElementById('modal-submit-btn');
      submitBtn.innerText = 'Saving...';
      submitBtn.disabled = true;

      // Prepare dynamic variants
      const variantRows = document.querySelectorAll('.dynamic-variant-row');
      const variants = Array.from(variantRows).map(row => {
        const sizeInput = row.querySelector('.var-size');
        const stockInput = row.querySelector('.var-stock');
        const priceInput = row.querySelector('.var-price');
        return {
          size: sizeInput ? sizeInput.value.trim() : '',
          stock_quantity: stockInput ? parseInt(stockInput.value || '0', 10) : 0,
          price: priceInput && priceInput.value ? parseInt(priceInput.value, 10) : undefined,
        };
      }).filter(v => Boolean(v.size));

      // Prepare gallery images from media manager
      const rawImages = currentModalImages.length > 0
        ? currentModalImages
        : [currentCoverImage || document.getElementById('form-thumbnail').value || FALLBACK_THUMB];
      const thumbnailVal = currentCoverImage || rawImages[0] || FALLBACK_THUMB;

      const payload = {
        id: document.getElementById('form-custom-id').value.trim(),
        title: document.getElementById('form-title').value.trim(),
        subtitle: document.getElementById('form-subtitle').value.trim(),
        description: document.getElementById('form-description').value.trim(),
        price: parseInt(document.getElementById('form-price').value, 10),
        original_price: document.getElementById('form-original-price').value ? parseInt(document.getElementById('form-original-price').value, 10) : null,
        category: document.getElementById('form-category').value,
        occasion: document.getElementById('form-occasion').value,
        collection: document.getElementById('form-collection').value.trim(),
        is_published: document.getElementById('form-published').checked,
        is_bestseller: document.getElementById('form-bestseller').checked,
        is_new_arrival: document.getElementById('form-new-arrival').checked,
        on_sale: document.getElementById('form-on-sale').checked,
        thumbnail: thumbnailVal,
        images: rawImages,
        variants: variants,
      };

      try {
        const url = isEdit ? ('/admin/products/' + productId) : '/admin/products';
        const method = isEdit ? 'PUT' : 'POST';

        const res = await fetch(url, {
          method: method,
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + adminToken
          },
          body: JSON.stringify(payload)
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to save product');

        closeProductModal();
        showToast('Garment saved to Atelier catalogue successfully');
        await fetchProductsFromServer();
      } catch (err) {
        showToast(err.message, true);
      } finally {
        submitBtn.innerText = 'Save Garment';
        submitBtn.disabled = false;
      }
    }

    // Delete Operations
    function triggerDeleteFromModal() {
      const productId = document.getElementById('form-product-id').value;
      const title = document.getElementById('form-title').value;
      confirmDeleteProduct(productId, title);
    }

    async function confirmDeleteProduct(productId, title) {
      if (!adminToken) return;
      const confirmed = confirm('Are you sure you wish to delete garment "' + title + '"?\\n\\nNotice: Products linked to existing customer orders cannot be permanently deleted and must be unpublished instead.');
      if (!confirmed) return;

      try {
        const res = await fetch('/admin/products/' + productId, {
          method: 'DELETE',
          headers: { 'Authorization': 'Bearer ' + adminToken }
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Failed to delete product');
        }
        closeProductModal();
        showToast('Garment deleted successfully');
        await fetchProductsFromServer();
      } catch (err) {
        alert(err.message);
      }
    }

    // Orders Functions (Retained from existing console)
    async function loadOrders() {
      if (!adminToken) return;
      try {
        const ordersRes = await fetch('/admin/orders', { headers: { 'Authorization': 'Bearer ' + adminToken } });
        const ordersData = await ordersRes.json();
        renderOrders(ordersData.orders || []);
      } catch (err) {
        console.error('Failed to load orders', err);
      }
    }

    function renderOrders(orders) {
      const tbody = document.getElementById('orders-tbody');
      if (orders.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding:30px; color:var(--text-muted);">No orders recorded in database yet.</td></tr>';
        return;
      }

      tbody.innerHTML = orders.map(o => {
        const itemsSummary = (o.items || []).map(i => i.title + ' (Sz ' + i.size + ' × ' + i.quantity + ')').join('<br/>');
        return '<tr>' +
          '<td><strong style="color:var(--accent-gold);">' + o.display_id + '</strong><br/><small style="color:var(--text-muted);">' + new Date(o.created_at).toLocaleDateString() + '</small></td>' +
          '<td>' + o.email + '<br/><small style="color:var(--text-muted);">' + (o.shipping_address?.city || '') + ', ' + (o.shipping_address?.state || '') + '</small></td>' +
          '<td>' + (itemsSummary || 'Custom Order') + '</td>' +
          '<td><strong>₹' + o.total.toLocaleString('en-IN') + '</strong></td>' +
          '<td><span class="status-badge status-' + o.payment_status + '">' + o.payment_status + '</span></td>' +
          '<td><span class="status-badge status-' + o.fulfillment_status + '">' + o.fulfillment_status + '</span></td>' +
          '<td>' +
            ((o.payment_status === 'captured' && (o.status === 'paid' || o.status === 'processing'))
              ? '<select onchange="updateFulfillment(\\'' + o.id + '\\', this.value)" style="background:var(--bg-input); color:var(--text-ivory); border:1px solid var(--border-gold); padding:4px 6px;">' +
                  '<option value="">Update Progress...</option>' +
                  (o.fulfillment_status === 'not_fulfilled' ? '<option value="processing">Move to Processing</option>' : '') +
                  (o.fulfillment_status === 'processing' ? '<option value="fulfilled">Mark Fulfilled / Shipped</option>' : '') +
                  (o.fulfillment_status === 'fulfilled' ? '<option value="delivered">Mark Delivered</option>' : '') +
                  (o.fulfillment_status === 'delivered' ? '<option value="" disabled>Delivered (Completed)</option>' : '') +
                '</select>'
              : '<span style="color:var(--text-muted); font-size:11px; font-style:italic;">Awaiting Payment</span>') +
          '</td>' +
        '</tr>';
      }).join('');
    }

    async function updateFulfillment(orderId, status) {
      if (!status || !adminToken) return;
      try {
        const res = await fetch('/admin/orders/' + orderId + '/fulfillment', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + adminToken
          },
          body: JSON.stringify({ fulfillment_status: status })
        });
        const data = await res.json();
        if (!res.ok) {
          alert('Fulfillment update rejected: ' + (data.error || 'Server rejected status update'));
          loadOrders();
          return;
        }
        loadOrders();
      } catch (err) {
        alert('Network error while updating fulfillment status');
      }
    }

    // ==============================================================================
    // DYNAMIC CATEGORY MANAGEMENT (Gate 5.3)
    // ==============================================================================
    async function loadCategories() {
      if (!adminToken) return;
      try {
        const res = await fetch('/admin/categories', {
          headers: { 'Authorization': 'Bearer ' + adminToken }
        });
        if (res.status === 401 || res.status === 403) return logoutAdmin();
        const data = await res.json();
        allCategories = data.categories || [];
        renderCategoriesTable(allCategories);
        populateCategoryDropdown();
      } catch (err) {
        console.error('Failed to load categories', err);
      }
    }

    function renderCategoriesTable(cats) {
      const tbody = document.getElementById('categories-tbody');
      if (!tbody) return;
      if (!cats || cats.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align:center; padding:32px; color:var(--text-muted);">No categories found. Click "+ Add New Category" to create one.</td></tr>';
        return;
      }
      tbody.innerHTML = cats.map(c => {
        const coverImg = c.image ? '<img src="' + c.image + '" alt="' + c.name + '" style="width:48px; height:36px; object-fit:cover; border-radius:2px; border:1px solid var(--border-gold);" onerror="this.onerror=null; this.src=FALLBACK_THUMB;">' : '<div style="width:48px; height:36px; background:var(--bg-input); border:1px solid var(--border-gold); display:flex; align-items:center; justify-content:center; font-size:9px; color:var(--text-muted);">No Img</div>';
        const statusBadge = c.is_active
          ? '<span class="status-badge badge-active" style="cursor:pointer;" onclick="toggleCategoryStatus(\\'' + c.id + '\\', false)">Active</span>'
          : '<span class="status-badge badge-inactive" style="cursor:pointer;" onclick="toggleCategoryStatus(\\'' + c.id + '\\', true)">Inactive</span>';
        const prodCountBadge = '<span class="tag-pill" style="font-weight:600;">' + (c.product_count || 0) + ' items</span>';
        return '<tr>' +
          '<td>' + coverImg + '</td>' +
          '<td style="font-weight:600; color:var(--text-ivory);">' + c.name + '</td>' +
          '<td style="color:var(--text-muted); font-size:11px; font-family:monospace;">' + c.slug + '</td>' +
          '<td style="font-size:12px; color:var(--text-muted); max-width:240px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">' + (c.description || '—') + '</td>' +
          '<td style="text-align:center; color:var(--accent-gold);">' + (c.display_order || 0) + '</td>' +
          '<td style="text-align:center;">' + prodCountBadge + '</td>' +
          '<td style="text-align:center;">' + statusBadge + '</td>' +
          '<td style="text-align:center;">' +
            '<button class="btn btn-outline" style="padding:4px 8px; font-size:10px; margin-right:6px;" onclick="editCategory(\\'' + c.id + '\\')">Edit</button>' +
            '<button class="btn btn-outline" style="padding:4px 8px; font-size:10px; color:#ef9a9a; border-color:rgba(239,83,80,0.4);" onclick="deleteCategory(\\'' + c.id + '\\', \\'' + c.name.replace(/'/g, "\\\\'") + '\\', ' + (c.product_count || 0) + ')">Delete</button>' +
          '</td>' +
        '</tr>';
      }).join('');
    }

    function filterCategories() {
      const q = (document.getElementById('category-search-input').value || '').toLowerCase().trim();
      if (!q) {
        renderCategoriesTable(allCategories);
        return;
      }
      const filtered = allCategories.filter(c =>
        (c.name && c.name.toLowerCase().includes(q)) ||
        (c.slug && c.slug.toLowerCase().includes(q)) ||
        (c.description && c.description.toLowerCase().includes(q))
      );
      renderCategoriesTable(filtered);
    }

    function openCategoryModal(cat = null) {
      currentEditingCategoryId = cat ? cat.id : null;
      document.getElementById('modal-category-heading').innerText = cat ? 'Edit Category: ' + cat.name : 'Add New Category';
      document.getElementById('category-form-id').value = cat ? cat.id : '';
      document.getElementById('category-form-name').value = cat ? cat.name : '';
      document.getElementById('category-form-slug').value = cat ? cat.slug : '';
      document.getElementById('category-form-desc').value = cat ? cat.description || '' : '';
      document.getElementById('category-form-image').value = cat ? cat.image || '' : '';
      document.getElementById('category-form-order').value = cat ? (cat.display_order || 0) : 0;
      document.getElementById('category-form-active').checked = cat ? cat.is_active !== false : true;
      previewCategoryModalImage();
      document.getElementById('category-modal').style.display = 'flex';
    }

    function closeCategoryModal() {
      document.getElementById('category-modal').style.display = 'none';
      currentEditingCategoryId = null;
    }

    function autoGenerateCategorySlug() {
      if (currentEditingCategoryId) return;
      const name = document.getElementById('category-form-name').value;
      document.getElementById('category-form-slug').value = name.toLowerCase().trim().replace(/\\s+/g, '-').replace(/[^\\w\\-]+/g, '');
    }

    function previewCategoryModalImage() {
      const url = document.getElementById('category-form-image').value.trim();
      const wrap = document.getElementById('category-image-preview');
      const img = document.getElementById('category-preview-img');
      if (url) {
        img.src = url;
        wrap.style.display = 'block';
      } else {
        wrap.style.display = 'none';
      }
    }

    async function handleCategoryFileUpload(event) {
      const file = event.target.files && event.target.files[0];
      if (!file || !adminToken) return;
      const formData = new FormData();
      formData.append('images', file);
      try {
        const res = await fetch('/admin/upload/images', {
          method: 'POST',
          headers: { 'Authorization': 'Bearer ' + adminToken },
          body: formData
        });
        const data = await res.json();
        if (data.images && data.images[0]) {
          document.getElementById('category-form-image').value = data.images[0].secure_url;
          previewCategoryModalImage();
          showToast('Category cover photo uploaded successfully');
        } else {
          showToast(data.error || 'Upload failed', true);
        }
      } catch (err) {
        showToast('Upload error', true);
      }
    }

    async function handleCategoryFormSubmit(event) {
      event.preventDefault();
      if (!adminToken) return;
      const id = document.getElementById('category-form-id').value;
      const isEdit = Boolean(id);
      const payload = {
        name: document.getElementById('category-form-name').value.trim(),
        slug: document.getElementById('category-form-slug').value.trim(),
        description: document.getElementById('category-form-desc').value.trim(),
        image: document.getElementById('category-form-image').value.trim(),
        display_order: parseInt(document.getElementById('category-form-order').value || '0', 10),
        is_active: document.getElementById('category-form-active').checked
      };

      const btn = document.getElementById('category-form-submit-btn');
      btn.disabled = true;
      btn.innerText = 'Saving...';

      try {
        const url = isEdit ? ('/admin/categories/' + id) : '/admin/categories';
        const method = isEdit ? 'PUT' : 'POST';
        const res = await fetch(url, {
          method,
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + adminToken
          },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to save category');
        closeCategoryModal();
        showToast(isEdit ? 'Category updated successfully' : 'Category created successfully');
        await loadCategories();
      } catch (err) {
        showToast(err.message, true);
      } finally {
        btn.disabled = false;
        btn.innerText = 'Save Category';
      }
    }

    function editCategory(catId) {
      const cat = allCategories.find(c => c.id === catId);
      if (cat) openCategoryModal(cat);
    }

    async function toggleCategoryStatus(catId, newStatus) {
      if (!adminToken) return;
      try {
        const res = await fetch('/admin/categories/' + catId + '/status', {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + adminToken
          },
          body: JSON.stringify({ is_active: newStatus })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to update category status');
        showToast(data.message || 'Category status updated');
        await loadCategories();
      } catch (err) {
        showToast(err.message, true);
      }
    }

    async function deleteCategory(catId, name, productCount) {
      if (!adminToken) return;
      if (productCount > 0) {
        alert('Cannot delete category "' + name + '" because ' + productCount + ' garment(s) are assigned to it.\\n\\nPlease reassign the products first, or toggle the status to Inactive instead.');
        return;
      }
      if (!confirm('Are you sure you wish to delete category "' + name + '"?')) return;
      try {
        const res = await fetch('/admin/categories/' + catId, {
          method: 'DELETE',
          headers: { 'Authorization': 'Bearer ' + adminToken }
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to delete category');
        showToast(data.message || 'Category deleted');
        await loadCategories();
      } catch (err) {
        showToast(err.message, true);
      }
    }

    function populateCategoryDropdown(selectedVal = '') {
      const select = document.getElementById('form-category');
      if (!select) return;
      if (!allCategories || allCategories.length === 0) return;
      select.innerHTML = allCategories.map(c =>
        '<option value="' + c.name + '"' + (selectedVal === c.name ? ' selected' : '') + '>' + c.name + (c.is_active ? '' : ' (Inactive)') + '</option>'
      ).join('');
    }

    // ==============================================================================
    // DYNAMIC SIZE MANAGEMENT (Gate 5.3)
    // ==============================================================================
    async function loadSizes() {
      if (!adminToken) return;
      try {
        const res = await fetch('/admin/sizes', {
          headers: { 'Authorization': 'Bearer ' + adminToken }
        });
        if (res.status === 401 || res.status === 403) return logoutAdmin();
        const data = await res.json();
        allSizes = data.sizes || [];
        renderSizesTable(allSizes);
      } catch (err) {
        console.error('Failed to load sizes', err);
      }
    }

    function renderSizesTable(sizes) {
      const tbody = document.getElementById('sizes-tbody');
      if (!tbody) return;
      if (!sizes || sizes.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding:32px; color:var(--text-muted);">No sizes configured. Click "+ Add New Size" to create one.</td></tr>';
        return;
      }
      tbody.innerHTML = sizes.map(s => {
        const statusBadge = s.is_active
          ? '<span class="status-badge badge-active" style="cursor:pointer;" onclick="toggleSizeStatus(\\'' + s.id + '\\', false)">Active</span>'
          : '<span class="status-badge badge-inactive" style="cursor:pointer;" onclick="toggleSizeStatus(\\'' + s.id + '\\', true)">Inactive</span>';
        const typeBadge = '<span class="tag-pill" style="text-transform:capitalize;">' + s.size_type + '</span>';
        const usageBadge = '<span class="tag-pill" style="font-weight:600;">' + (s.variant_count || 0) + ' variants</span>';
        return '<tr>' +
          '<td style="font-weight:600; font-size:14px; color:var(--accent-gold);">' + s.label + '</td>' +
          '<td>' + typeBadge + '</td>' +
          '<td style="text-align:center; color:var(--text-muted);">' + (s.display_order || 0) + '</td>' +
          '<td style="text-align:center;">' + usageBadge + '</td>' +
          '<td style="text-align:center;">' + statusBadge + '</td>' +
          '<td style="text-align:center;">' +
            '<button class="btn btn-outline" style="padding:4px 8px; font-size:10px; margin-right:6px;" onclick="editSize(\\'' + s.id + '\\')">Edit</button>' +
            '<button class="btn btn-outline" style="padding:4px 8px; font-size:10px; color:#ef9a9a; border-color:rgba(239,83,80,0.4);" onclick="deleteSize(\\'' + s.id + '\\', \\'' + s.label.replace(/'/g, "\\\\'") + '\\', ' + (s.variant_count || 0) + ')">Delete</button>' +
          '</td>' +
        '</tr>';
      }).join('');
    }

    function filterSizes() {
      const q = (document.getElementById('size-search-input').value || '').toLowerCase().trim();
      if (!q) {
        renderSizesTable(allSizes);
        return;
      }
      const filtered = allSizes.filter(s =>
        (s.label && s.label.toLowerCase().includes(q)) ||
        (s.size_type && s.size_type.toLowerCase().includes(q))
      );
      renderSizesTable(filtered);
    }

    function openSizeModal(size = null) {
      currentEditingSizeId = size ? size.id : null;
      document.getElementById('modal-size-heading').innerText = size ? 'Edit Master Size: ' + size.label : 'Add New Master Size';
      document.getElementById('size-form-id').value = size ? size.id : '';
      document.getElementById('size-form-label').value = size ? size.label : '';
      document.getElementById('size-form-type').value = size ? (size.size_type || 'numeric') : 'numeric';
      document.getElementById('size-form-order').value = size ? (size.display_order || 0) : 0;
      document.getElementById('size-form-active').checked = size ? size.is_active !== false : true;
      document.getElementById('size-modal').style.display = 'flex';
    }

    function closeSizeModal() {
      document.getElementById('size-modal').style.display = 'none';
      currentEditingSizeId = null;
    }

    async function handleSizeFormSubmit(event) {
      event.preventDefault();
      if (!adminToken) return;
      const id = document.getElementById('size-form-id').value;
      const isEdit = Boolean(id);
      const payload = {
        label: document.getElementById('size-form-label').value.trim(),
        size_type: document.getElementById('size-form-type').value,
        display_order: parseInt(document.getElementById('size-form-order').value || '0', 10),
        is_active: document.getElementById('size-form-active').checked
      };

      const btn = document.getElementById('size-form-submit-btn');
      btn.disabled = true;
      btn.innerText = 'Saving...';

      try {
        const url = isEdit ? ('/admin/sizes/' + id) : '/admin/sizes';
        const method = isEdit ? 'PUT' : 'POST';
        const res = await fetch(url, {
          method,
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + adminToken
          },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to save size');
        closeSizeModal();
        showToast(isEdit ? 'Size updated successfully' : 'Size created successfully');
        await loadSizes();
      } catch (err) {
        showToast(err.message, true);
      } finally {
        btn.disabled = false;
        btn.innerText = 'Save Size';
      }
    }

    function editSize(sizeId) {
      const s = allSizes.find(item => item.id === sizeId);
      if (s) openSizeModal(s);
    }

    async function toggleSizeStatus(sizeId, newStatus) {
      if (!adminToken) return;
      try {
        const res = await fetch('/admin/sizes/' + sizeId + '/status', {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + adminToken
          },
          body: JSON.stringify({ is_active: newStatus })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to update size status');
        showToast(data.message || 'Size status updated');
        await loadSizes();
      } catch (err) {
        showToast(err.message, true);
      }
    }

    async function deleteSize(sizeId, label, variantCount) {
      if (!adminToken) return;
      if (variantCount > 0) {
        alert('Cannot delete size "' + label + '" because it is used by ' + variantCount + ' garment variant(s).\\n\\nPlease toggle the status to Inactive instead.');
        return;
      }
      if (!confirm('Are you sure you wish to delete size "' + label + '"?')) return;
      try {
        const res = await fetch('/admin/sizes/' + sizeId, {
          method: 'DELETE',
          headers: { 'Authorization': 'Bearer ' + adminToken }
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to delete size');
        showToast(data.message || 'Size deleted');
        await loadSizes();
      } catch (err) {
        showToast(err.message, true);
      }
    }

    // --- Dynamic Product Variants Editor ---
    function renderProductVariants(variants = []) {
      const container = document.getElementById('dynamic-variants-list');
      if (!container) return;
      container.innerHTML = '';
      if (!variants || variants.length === 0) {
        addStandardNumericSizes();
        return;
      }
      variants.forEach(v => {
        addVariantRow(v.size, v.stock_quantity !== undefined ? v.stock_quantity : 6, v.price || '');
      });
    }

    function addVariantRow(sizeLabel = '', stock = 6, price = '') {
      const container = document.getElementById('dynamic-variants-list');
      if (!container) return;
      const rowId = 'var-row-' + Math.random().toString(36).substring(2, 9);
      const row = document.createElement('div');
      row.className = 'dynamic-variant-row';
      row.id = rowId;
      row.style.cssText = 'display:grid; grid-template-columns:85px 80px 90px 1fr 30px; gap:8px; align-items:center; margin-bottom:6px;';

      const prodId = document.getElementById('form-custom-id').value.trim() || 'waak-new';
      const cleanSize = sizeLabel.toString().trim();
      const sku = 'WAAK-' + prodId.toUpperCase() + (cleanSize ? ('-' + cleanSize) : '');

      row.innerHTML = 
        '<input type="text" class="form-input var-size" style="padding:4px 6px; font-size:12px; font-weight:600; text-align:center;" value="' + cleanSize + '" placeholder="e.g. 38" oninput="updateRowSku(this)" required />' +
        '<input type="number" class="form-input var-stock" style="padding:4px 6px; font-size:12px; text-align:center;" min="0" value="' + stock + '" required />' +
        '<input type="number" class="form-input var-price" style="padding:4px 6px; font-size:12px; text-align:center;" min="0" placeholder="Default" value="' + (price || '') + '" />' +
        '<span class="var-sku-preview" style="font-size:10px; color:var(--text-muted); font-family:monospace; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">' + sku + '</span>' +
        '<button type="button" class="btn btn-outline" style="padding:2px 6px; color:#ef9a9a; border-color:rgba(239,83,80,0.3); font-size:11px;" onclick="removeVariantRow(\\'' + rowId + '\\')">&times;</button>';
      container.appendChild(row);
    }

    function removeVariantRow(rowId) {
      const row = document.getElementById(rowId);
      if (row) row.remove();
    }

    function updateRowSku(input) {
      const row = input.closest('.dynamic-variant-row');
      if (!row) return;
      const prodId = document.getElementById('form-custom-id').value.trim() || 'waak-new';
      const cleanSize = input.value.trim();
      const skuEl = row.querySelector('.var-sku-preview');
      if (skuEl) {
        skuEl.innerText = 'WAAK-' + prodId.toUpperCase() + (cleanSize ? ('-' + cleanSize) : '');
      }
    }

    function addStandardNumericSizes() {
      const container = document.getElementById('dynamic-variants-list');
      if (!container) return;
      container.innerHTML = '';
      ['36', '38', '40', '42', '44'].forEach(sz => {
        addVariantRow(sz, sz === '36' ? 0 : 6, '');
      });
    }

    function addStandardAlphaSizes() {
      const container = document.getElementById('dynamic-variants-list');
      if (!container) return;
      container.innerHTML = '';
      ['XS', 'S', 'M', 'L', 'XL', 'XXL'].forEach(sz => {
        addVariantRow(sz, sz === 'XS' ? 0 : 6, '');
      });
    }

    // ==============================================================================
    // BULK CATALOGUE MULTI-SELECT & BULK ACTIONS (Task 8)
    // ==============================================================================
    function toggleSelectAllProducts(checked) {
      const chks = document.querySelectorAll('.prod-row-chk');
      chks.forEach(chk => {
        chk.checked = checked;
        if (checked) selectedProductIds.add(chk.value);
        else selectedProductIds.delete(chk.value);
      });
      updateBulkToolbar();
    }

    function handleProductCheckboxChange() {
      selectedProductIds.clear();
      const chks = document.querySelectorAll('.prod-row-chk:checked');
      chks.forEach(chk => selectedProductIds.add(chk.value));
      const allChks = document.querySelectorAll('.prod-row-chk');
      const selectAll = document.getElementById('select-all-chk');
      if (selectAll) {
        selectAll.checked = allChks.length > 0 && selectedProductIds.size === allChks.length;
      }
      updateBulkToolbar();
    }

    function updateBulkToolbar() {
      const toolbar = document.getElementById('bulk-actions-toolbar');
      const countEl = document.getElementById('bulk-selected-count');
      if (!toolbar || !countEl) return;
      countEl.innerText = selectedProductIds.size;
      toolbar.style.display = selectedProductIds.size > 0 ? 'flex' : 'none';
    }

    function clearProductSelection() {
      selectedProductIds.clear();
      const selectAll = document.getElementById('select-all-chk');
      if (selectAll) selectAll.checked = false;
      document.querySelectorAll('.prod-row-chk').forEach(c => c.checked = false);
      updateBulkToolbar();
    }

    async function bulkPublishSelected(isPublished) {
      if (selectedProductIds.size === 0) return;
      const count = selectedProductIds.size;
      const action = isPublished ? 'publish' : 'unpublish (set to draft)';
      if (!confirm('Are you sure you want to ' + action + ' ' + count + ' selected garment(s)?')) return;

      try {
        const endpoint = isPublished ? '/admin/bulk/products/publish' : '/admin/bulk/products/unpublish';
        const res = await fetch(endpoint, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + adminToken },
          body: JSON.stringify({ product_ids: Array.from(selectedProductIds) })
        });
        const data = await res.json();
        if (res.ok) {
          showToast(data.message || 'Updated garments successfully');
          clearProductSelection();
          await fetchProductsFromServer();
        } else {
          showToast(data.error || 'Bulk update failed', true);
        }
      } catch (err) {
        showToast('Bulk update error', true);
      }
    }

    async function bulkToggleBestseller() {
      if (selectedProductIds.size === 0) return;
      if (!confirm('Toggle bestseller highlight on ' + selectedProductIds.size + ' selected garment(s)?')) return;

      try {
        const res = await fetch('/admin/bulk/products/bestseller', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + adminToken },
          body: JSON.stringify({ product_ids: Array.from(selectedProductIds), is_bestseller: true })
        });
        const data = await res.json();
        if (res.ok) {
          showToast(data.message || 'Updated bestseller status');
          clearProductSelection();
          await fetchProductsFromServer();
        } else {
          showToast(data.error || 'Failed to update', true);
        }
      } catch (err) {
        showToast('Bulk action error', true);
      }
    }

    function openBulkCategoryModal() {
      if (selectedProductIds.size === 0) return;
      document.getElementById('bulk-cat-count').innerText = selectedProductIds.size;
      const sel = document.getElementById('bulk-category-select');
      sel.innerHTML = allCategories.map(c => '<option value="' + c.name + '">' + c.name + '</option>').join('');
      document.getElementById('bulk-category-modal').style.display = 'flex';
    }

    function closeBulkCategoryModal() {
      document.getElementById('bulk-category-modal').style.display = 'none';
    }

    async function submitBulkCategoryAssignment(e) {
      e.preventDefault();
      const category = document.getElementById('bulk-category-select').value;
      if (!category || selectedProductIds.size === 0) return;

      try {
        const res = await fetch('/admin/bulk/products/category', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + adminToken },
          body: JSON.stringify({ product_ids: Array.from(selectedProductIds), category })
        });
        const data = await res.json();
        if (res.ok) {
          closeBulkCategoryModal();
          showToast(data.message || 'Category updated');
          clearProductSelection();
          await fetchProductsFromServer();
        } else {
          showToast(data.error || 'Failed to update category', true);
        }
      } catch (err) {
        showToast('Bulk category error', true);
      }
    }

    function openBulkPriceModal() {
      if (selectedProductIds.size === 0) return;
      document.getElementById('bulk-price-count').innerText = selectedProductIds.size;
      document.getElementById('bulk-price-val').value = '';
      document.getElementById('bulk-price-modal').style.display = 'flex';
    }

    function closeBulkPriceModal() {
      document.getElementById('bulk-price-modal').style.display = 'none';
    }

    async function submitBulkPriceAdjustment(e) {
      e.preventDefault();
      const adjustment_type = document.getElementById('bulk-price-type').value;
      const direction = document.getElementById('bulk-price-dir').value;
      const value = document.getElementById('bulk-price-val').value;
      if (!value || selectedProductIds.size === 0) return;

      try {
        const res = await fetch('/admin/bulk/products/price', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + adminToken },
          body: JSON.stringify({
            product_ids: Array.from(selectedProductIds),
            adjustment_type,
            direction,
            value: parseFloat(value)
          })
        });
        const data = await res.json();
        if (res.ok) {
          closeBulkPriceModal();
          showToast(data.message || 'Prices adjusted successfully');
          clearProductSelection();
          await fetchProductsFromServer();
        } else {
          showToast(data.error || 'Price adjustment failed', true);
        }
      } catch (err) {
        showToast('Bulk price error', true);
      }
    }

    function exportSelectedProducts(format = 'xlsx') {
      if (selectedProductIds.size === 0) return;
      const ids = Array.from(selectedProductIds).join(',');
      window.location.href = '/admin/bulk/export?format=' + format + '&ids=' + encodeURIComponent(ids);
    }

    function exportAllProducts(format = 'xlsx') {
      window.location.href = '/admin/bulk/export?format=' + format;
    }

    // ==============================================================================
    // BULK IMPORT WIZARD (Gate 5.4 Tasks 1 - 6)
    // ==============================================================================
    function initBulkWizard() {
      currentWizardStep = 1;
      jumpToWizardStep(1);
    }

    function jumpToWizardStep(step) {
      currentWizardStep = step;
      for (let i = 1; i <= 5; i++) {
        const pane = document.getElementById('wizard-pane-' + i);
        if (pane) pane.style.display = i === step ? 'block' : 'none';

        const stepEl = document.getElementById('wiz-step-' + i);
        if (stepEl) {
          if (i === step) {
            stepEl.className = 'wizard-step active';
          } else if (i < step) {
            stepEl.className = 'wizard-step completed';
          } else {
            stepEl.className = 'wizard-step';
          }
        }
      }
    }

    function handleSpreadsheetFileSelect(event) {
      const file = event.target.files && event.target.files[0];
      if (!file) return;
      stagedSpreadsheetFile = file;
      document.getElementById('sheet-filename-display').innerText = file.name;
      document.getElementById('sheet-status-name').innerText = file.name;
      document.getElementById('sheet-status-size').innerText = (file.size / 1024).toFixed(1) + ' KB';
      document.getElementById('sheet-status-box').style.display = 'block';
      document.getElementById('btn-next-step-1').disabled = false;
      showToast('Spreadsheet selected: ' + file.name);
    }

    function proceedToStep2() {
      if (!stagedSpreadsheetFile) {
        showToast('Please select a spreadsheet file first', true);
        return;
      }
      jumpToWizardStep(2);
    }

    function handleZipFileSelect(event) {
      const file = event.target.files && event.target.files[0];
      if (!file) return;
      stagedZipFile = file;
      document.getElementById('zip-selected-label').innerText = '✓ ' + file.name + ' (' + (file.size / (1024*1024)).toFixed(1) + ' MB)';
    }

    function handleImageFilesSelect(event) {
      const files = event.target.files;
      if (!files || files.length === 0) return;
      stagedImageFiles = Array.from(files);
      document.getElementById('images-selected-label').innerText = '✓ ' + files.length + ' images selected';
    }

    async function uploadStagedMedia() {
      if (!stagedZipFile && stagedImageFiles.length === 0) {
        showToast('Please select either image files or a ZIP archive to upload', true);
        return;
      }

      const pBox = document.getElementById('image-upload-progress-box');
      const pBar = document.getElementById('upload-progress-bar');
      const pPct = document.getElementById('upload-progress-pct');
      const pStatus = document.getElementById('upload-progress-status');
      const btn = document.getElementById('btn-upload-images');

      pBox.style.display = 'block';
      pBar.style.width = '20%';
      pPct.innerText = '20%';
      pStatus.innerText = 'Compressing and transmitting media package...';
      btn.disabled = true;

      const formData = new FormData();
      if (stagedZipFile) {
        formData.append('zip_file', stagedZipFile);
      }
      if (stagedImageFiles && stagedImageFiles.length > 0) {
        stagedImageFiles.forEach(f => formData.append('images', f));
      }

      try {
        pBar.style.width = '55%';
        pPct.innerText = '55%';
        pStatus.innerText = 'Decompressing archive and generating CDN assets...';

        const res = await fetch('/admin/bulk/upload-images', {
          method: 'POST',
          headers: { 'Authorization': 'Bearer ' + adminToken },
          body: formData
        });

        pBar.style.width = '90%';
        pPct.innerText = '90%';

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Media upload failed');
        }

        uploadedImageRefs = data.images || [];
        pBar.style.width = '100%';
        pPct.innerText = '100%';
        pStatus.innerText = 'Upload complete! ' + uploadedImageRefs.length + ' image(s) registered.';
        showToast('Successfully processed ' + uploadedImageRefs.length + ' image(s)');

        setTimeout(() => {
          proceedToStep3();
        }, 600);
      } catch (err) {
        pStatus.innerText = 'Error: ' + err.message;
        showToast(err.message, true);
        btn.disabled = false;
      }
    }

    async function proceedToStep3(skipMedia = false) {
      if (skipMedia) {
        uploadedImageRefs = [];
      }
      await runPreviewValidation(false);
      jumpToWizardStep(3);
    }

    async function runPreviewValidation(isFullPreview = false) {
      if (!stagedSpreadsheetFile) return;

      const formData = new FormData();
      formData.append('file', stagedSpreadsheetFile);
      formData.append('images', JSON.stringify(uploadedImageRefs));
      formData.append('options', JSON.stringify({
        auto_create_categories: document.getElementById('import-opt-auto-cats')?.checked ?? false,
        auto_create_sizes: document.getElementById('import-opt-auto-sizes')?.checked ?? false,
        update_existing: document.getElementById('import-opt-update')?.checked ?? false
      }));

      try {
        const res = await fetch('/admin/bulk/preview', {
          method: 'POST',
          headers: { 'Authorization': 'Bearer ' + adminToken },
          body: formData
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Failed to generate preview');
        }

        currentPreviewData = data;
        renderSkuMatchingMatrix(data.products || [], data.unmatched_images || []);
        if (isFullPreview) {
          renderValidationSummaryChips(data.summary);
          renderPreviewTable(data.products || []);
        }
      } catch (err) {
        showToast(err.message, true);
      }
    }

    function renderSkuMatchingMatrix(products, unmatchedImages) {
      const list = document.getElementById('matched-products-list');
      if (!list) return;

      let matchedCount = 0;
      let missingCount = 0;

      const html = products.map(p => {
        const hasImgs = p.images && p.images.length > 0 && p.images[0] !== '/assets/products/ivory-sherwani.jpg';
        if (hasImgs) matchedCount++;
        else missingCount++;

        const thumbsHtml = (p.images || []).map((imgUrl, idx) => {
          const isCover = idx === 0;
          return '<div style="position:relative; width:48px; height:48px; border-radius:2px; overflow:hidden; border:1px solid ' + (isCover ? 'var(--accent-gold)' : 'rgba(197,162,101,0.3)') + '; background:#120507;">' +
            '<img src="' + imgUrl + '" style="width:100%; height:100%; object-fit:cover;" onerror="this.src=FALLBACK_THUMB;" />' +
            (isCover ? '<span style="position:absolute; top:0; left:0; background:var(--accent-gold); color:#120507; font-size:7px; font-weight:700; padding:1px 3px;">COVER</span>' : '') +
          '</div>';
        }).join('');

        return '<div style="display:flex; justify-content:space-between; align-items:center; padding:10px 14px; border-bottom:1px solid rgba(197,162,101,0.15);">' +
          '<div>' +
            '<strong style="color:var(--text-ivory); font-size:13px;">' + p.title + '</strong>' +
            '<div style="font-family:monospace; font-size:11px; color:var(--accent-gold);">' + p.sku + ' &middot; ' + (p.category || 'Uncategorized') + '</div>' +
          '</div>' +
          '<div style="display:flex; align-items:center; gap:8px;">' +
            (hasImgs ? ('<div style="display:flex; gap:6px;">' + thumbsHtml + '</div><span style="font-size:11px; color:#25d366; font-weight:600;">' + p.images.length + ' paired</span>') : '<span style="font-size:11px; color:#ef9a9a;">No image matched</span>') +
          '</div>' +
        '</div>';
      }).join('');

      list.innerHTML = html || '<div style="text-align:center; padding:20px; color:var(--text-muted);">No products found in spreadsheet</div>';

      document.getElementById('match-summary-matched').innerText = matchedCount + ' Matched';
      document.getElementById('match-summary-unmatched').innerText = unmatchedImages.length + ' Unmatched';
      document.getElementById('match-summary-missing').innerText = missingCount + ' Missing';
    }

    async function proceedToStep4() {
      await runPreviewValidation(true);
      jumpToWizardStep(4);
    }

    function renderValidationSummaryChips(summary) {
      const wrap = document.getElementById('preview-summary-chips');
      if (!wrap || !summary) return;

      wrap.innerHTML = 
        '<span class="tag-pill" style="font-weight:600;">Total: ' + summary.total_products + ' garments</span>' +
        '<span class="tag-pill" style="color:#25d366;">' + summary.new_products_count + ' New</span>' +
        '<span class="tag-pill" style="color:var(--accent-gold);">' + summary.existing_products_count + ' Existing Updates</span>' +
        (summary.invalid_rows_count > 0 ? ('<span class="tag-pill" style="color:#ef9a9a; border-color:#ef9a9a;">' + summary.invalid_rows_count + ' Errors</span>') : '<span class="tag-pill" style="color:#25d366;">0 Errors</span>') +
        (summary.unknown_categories.length > 0 ? ('<span class="tag-pill" style="color:#c67d00;">' + summary.unknown_categories.length + ' New Categories</span>') : '') +
        (summary.unknown_sizes.length > 0 ? ('<span class="tag-pill" style="color:#c67d00;">' + summary.unknown_sizes.length + ' New Sizes</span>') : '');

      const commitBtn = document.getElementById('btn-commit-import');
      if (commitBtn) {
        if (summary.invalid_rows_count > 0) {
          commitBtn.disabled = true;
          commitBtn.innerText = '⚠️ Fix ' + summary.invalid_rows_count + ' Errors to Confirm Import';
          commitBtn.style.opacity = '0.5';
          commitBtn.style.cursor = 'not-allowed';
        } else {
          commitBtn.disabled = false;
          commitBtn.innerText = '✦ Confirm & Commit Import to Catalogue';
          commitBtn.style.opacity = '1';
          commitBtn.style.cursor = 'pointer';
        }
      }
    }

    function renderPreviewTable(products) {
      const tbody = document.getElementById('preview-tbody');
      if (!tbody) return;

      if (!products || products.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align:center; padding:32px; color:var(--text-muted);">No products to preview</td></tr>';
        return;
      }

      tbody.innerHTML = products.map(p => {
        let statusBadge = '<span class="status-badge badge-published">NEW</span>';
        if (p.is_existing) {
          statusBadge = '<span class="status-badge badge-lowstock">UPDATE</span>';
        }
        if (p.status === 'error') {
          statusBadge = '<span class="status-badge badge-nostock">ERROR</span>';
        } else if (p.status === 'warning') {
          statusBadge = '<span class="status-badge badge-draft">WARNING</span>';
        }

        // Issues / Diffs HTML
        let diffHtml = '';
        if (p.diff && Object.keys(p.diff).length > 0) {
          for (const [k, d] of Object.entries(p.diff)) {
            diffHtml += '<span class="diff-badge diff-changed">' + k + ': ' + d.old + ' → ' + d.new + '</span><br/>';
          }
        }
        if (p.issues && p.issues.length > 0) {
          p.issues.forEach(iss => {
            const cls = iss.type === 'error' ? 'diff-error' : 'diff-changed';
            diffHtml += '<span class="diff-badge ' + cls + '">' + iss.message + '</span><br/>';
          });
        }
        if (!diffHtml) {
          diffHtml = '<span style="color:#25d366; font-size:11px;">✓ Ready for import</span>';
        }

        // Size / variant pill
        const variantSummary = (p.variants || []).map(v => v.size + ' (' + v.stock_quantity + ')').join(', ');
        const totalStock = (p.variants || []).reduce((acc, v) => acc + (v.stock_quantity || 0), 0);

        return '<tr>' +
          '<td>' + statusBadge + '</td>' +
          '<td><img src="' + (p.thumbnail || FALLBACK_THUMB) + '" style="width:36px; height:48px; object-fit:cover; border-radius:2px; border:1px solid var(--border-gold);" onerror="this.src=FALLBACK_THUMB;" /></td>' +
          '<td style="font-family:monospace; font-weight:600; color:var(--accent-gold);">' + p.sku + '</td>' +
          '<td style="font-weight:600; color:var(--text-ivory);">' + p.title + '</td>' +
          '<td>' + (p.category || '—') + '<br/><small style="color:var(--text-muted);">' + (p.occasion || '—') + '</small></td>' +
          '<td><strong>₹' + (p.price ? p.price.toLocaleString('en-IN') : 0) + '</strong>' + (p.original_price ? ('<br/><small style="text-decoration:line-through; color:var(--text-muted);">₹' + p.original_price.toLocaleString('en-IN') + '</small>') : '') + '</td>' +
          '<td><span class="tag-pill">' + (p.variants?.length || 0) + ' sizes</span><br/><small style="color:var(--text-muted); font-size:10px;">' + (variantSummary || 'None') + '</small></td>' +
          '<td><span class="tag-pill" style="color:#25d366;">' + (p.images?.length || 0) + ' imgs</span></td>' +
          '<td style="font-size:11px; max-width:240px;">' + diffHtml + '</td>' +
        '</tr>';
      }).join('');
    }

    function filterPreviewTable() {
      if (!currentPreviewData || !currentPreviewData.products) return;
      const q = (document.getElementById('preview-search').value || '').toLowerCase().trim();
      const statusFilter = document.getElementById('preview-filter-status').value;

      const filtered = currentPreviewData.products.filter(p => {
        if (statusFilter === 'new' && p.is_existing) return false;
        if (statusFilter === 'existing' && !p.is_existing) return false;
        if (statusFilter === 'warning' && p.status !== 'warning') return false;
        if (statusFilter === 'error' && p.status !== 'error') return false;

        if (q) {
          const matchSku = p.sku && p.sku.toLowerCase().includes(q);
          const matchTitle = p.title && p.title.toLowerCase().includes(q);
          const matchCat = p.category && p.category.toLowerCase().includes(q);
          if (!matchSku && !matchTitle && !matchCat) return false;
        }
        return true;
      });

      renderPreviewTable(filtered);
    }

    async function executeBulkImportCommit() {
      if (!currentPreviewData || !currentPreviewData.products || currentPreviewData.products.length === 0) {
        showToast('No validated products to import', true);
        return;
      }

      const totalCount = currentPreviewData.products.length;
      if (!confirm('Commit import of ' + totalCount + ' garments into WAAK catalogue?\\n\\nNotice: New garments will be imported as Draft unless immediate publication was selected.')) {
        return;
      }

      const btn = document.getElementById('btn-commit-import');
      btn.disabled = true;
      btn.innerText = 'Transacting catalogue commit...';

      const options = {
        update_existing: document.getElementById('import-opt-update').checked,
        auto_create_categories: document.getElementById('import-opt-auto-cats').checked,
        auto_create_sizes: document.getElementById('import-opt-auto-sizes').checked,
        default_published: document.getElementById('import-opt-publish').checked
      };

      try {
        const res = await fetch('/admin/bulk/commit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + adminToken },
          body: JSON.stringify({
            products: currentPreviewData.products,
            options,
            file_name: stagedSpreadsheetFile ? stagedSpreadsheetFile.name : 'bulk_import.xlsx'
          })
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Import commit failed');
        }

        // Render Step 5 Results
        document.getElementById('res-created-count').innerText = data.products_created || 0;
        document.getElementById('res-updated-count').innerText = data.products_updated || 0;
        document.getElementById('res-variants-count').innerText = (data.variants_created || 0) + (data.variants_updated || 0);
        document.getElementById('res-errors-count').innerText = data.errors_count || 0;

        if (data.errors_count > 0) {
          document.getElementById('results-icon').innerText = '⚠️';
          document.getElementById('results-heading').innerText = 'Import Finished with Warnings / Errors';
          document.getElementById('results-subtitle').innerText = 'Some records could not be imported. Download the error report below for detailed audit logs.';
          document.getElementById('results-error-box').style.display = 'block';
          window._lastImportErrors = data.errors || [];
        } else {
          document.getElementById('results-icon').innerText = '🎉';
          document.getElementById('results-heading').innerText = 'Bulk Import Successfully Executed';
          document.getElementById('results-subtitle').innerText = 'All garments and variant inventory matrix have been successfully synchronized into the atelier database.';
          document.getElementById('results-error-box').style.display = 'none';
        }

        jumpToWizardStep(5);
        showToast('Bulk import committed successfully');
        await fetchProductsFromServer();
      } catch (err) {
        showToast(err.message, true);
        btn.disabled = false;
        btn.innerText = '✦ Confirm & Commit Import to Catalogue';
      }
    }

    function downloadErrorReport() {
      if (!window._lastImportErrors) return;
      const blob = new Blob([JSON.stringify(window._lastImportErrors, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'waak_import_errors.json';
      a.click();
    }

    function resetWizard() {
      stagedSpreadsheetFile = null;
      stagedImageFiles = [];
      stagedZipFile = null;
      uploadedImageRefs = [];
      currentPreviewData = null;
      document.getElementById('sheet-filename-display').innerText = 'Click to browse or drag & drop .xlsx / .csv spreadsheet here';
      document.getElementById('sheet-status-box').style.display = 'none';
      document.getElementById('btn-next-step-1').disabled = true;
      document.getElementById('zip-selected-label').innerText = '';
      document.getElementById('images-selected-label').innerText = '';
      document.getElementById('image-upload-progress-box').style.display = 'none';
      document.getElementById('btn-upload-images').disabled = false;
      jumpToWizardStep(1);
    }

    async function openInstructionsModal() {
      try {
        const res = await fetch('/admin/bulk/instructions', { headers: { 'Authorization': 'Bearer ' + adminToken } });
        const data = await res.json();
        const tbody = document.getElementById('instructions-tbody');
        if (tbody && data.columns) {
          tbody.innerHTML = data.columns.map(c => 
            '<tr>' +
              '<td style="font-family:monospace; color:var(--accent-gold); font-weight:600;">' + c.name + '</td>' +
              '<td><span class="status-badge ' + (c.required ? 'badge-nostock' : 'badge-draft') + '">' + (c.required ? 'REQUIRED' : 'OPTIONAL') + '</span></td>' +
              '<td style="font-size:11px; color:var(--text-muted);">' + c.example + '</td>' +
              '<td style="font-size:11px;">' + (c.note || '') + '</td>' +
            '</tr>'
          ).join('');
        }
        document.getElementById('bulk-instructions-modal').style.display = 'flex';
      } catch (err) {
        showToast('Failed to load column guide', true);
      }
    }


        function closeInstructionsModal() {
      document.getElementById('bulk-instructions-modal').style.display = 'none';
    }

    
    if (adminToken) {
      showDashboard();
    }
  </script>
  <script src="/admin/assets/admin-cms.js"></script>
</body>
</html>`;
