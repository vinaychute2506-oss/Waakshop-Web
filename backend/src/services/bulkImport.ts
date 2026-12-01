import * as XLSX from 'xlsx';
import AdmZip from 'adm-zip';
import path from 'path';
import crypto from 'crypto';
import { PoolClient } from 'pg';
import { uploadImageBuffer } from './cloudinary';

// Types
export interface RawRow {
  [key: string]: any;
}

export interface ParsedVariant {
  sku: string;
  size: string;
  price: number;
  stock_quantity: number;
  title?: string;
}

export interface ParsedProduct {
  sku: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  occasion: string;
  fabric: string;
  colour: string;
  price: number;
  original_price: number | null;
  is_bestseller: boolean;
  is_published: boolean;
  image_filenames: string[];
  thumbnail?: string;
  images?: string[];
  variants: ParsedVariant[];
}

export interface UploadedImageRef {
  filename: string;
  url: string;
  size?: number;
}

export interface ValidationIssue {
  type: 'error' | 'warning';
  field?: string;
  message: string;
  code: string;
}

export interface ValidatedProduct extends ParsedProduct {
  status: 'valid' | 'warning' | 'error';
  is_existing: boolean;
  existing_id?: string;
  issues: ValidationIssue[];
  diff?: {
    [key: string]: { old: any; new: any };
  };
}

export interface ImportPreviewResult {
  valid: boolean;
  summary: {
    total_products: number;
    total_variants: number;
    new_products_count: number;
    existing_products_count: number;
    valid_rows_count: number;
    invalid_rows_count: number;
    missing_images_count: number;
    unknown_categories: string[];
    unknown_sizes: string[];
  };
  products: ValidatedProduct[];
  unmatched_images: UploadedImageRef[];
}

export interface ImportCommitOptions {
  update_existing?: boolean;
  auto_create_categories?: boolean;
  auto_create_sizes?: boolean;
  default_published?: boolean;
}

export interface ImportCommitResult {
  job_id: string;
  total_products: number;
  products_created: number;
  products_updated: number;
  variants_created: number;
  variants_updated: number;
  errors_count: number;
  errors: Array<{ sku: string; error: string }>;
  status: 'completed' | 'partial' | 'failed';
}

// -----------------------------------------------------------------------------
// 1. Template Generation
// -----------------------------------------------------------------------------

export function generateSampleExcelTemplate(): Buffer {
  const wb = XLSX.utils.book_new();

  // 1. Products and Variants Data Sheet
  const sampleData = [
    {
      'Product SKU': 'WAAK-001',
      'Product Title': 'Royal Ivory Zardozi Ceremonial Sherwani',
      'Product Slug': 'royal-ivory-zardozi-sherwani',
      'Description': 'Handcrafted pure raw silk sherwani featuring intricate hand-embroidered antique gold zardozi motifs and silk lining.',
      'Category': 'Sherwanis',
      'Occasion': 'Wedding',
      'Fabric': 'Pure Raw Silk & Banarasi Brocade',
      'Colour': 'Ivory & Antique Gold',
      'Selling Price (INR)': 49500,
      'Compare-at Price (INR)': 56000,
      'Size': '38',
      'Variant SKU': 'WAAK-001-38',
      'Variant Price (INR)': 49500,
      'Stock Quantity': 6,
      'Image Filenames': 'WAAK-001_01.jpg; WAAK-001_02.jpg',
      'Is Bestseller': 'TRUE',
      'Is Published': 'FALSE',
    },
    {
      'Product SKU': 'WAAK-001',
      'Product Title': 'Royal Ivory Zardozi Ceremonial Sherwani',
      'Product Slug': 'royal-ivory-zardozi-sherwani',
      'Description': 'Handcrafted pure raw silk sherwani featuring intricate hand-embroidered antique gold zardozi motifs and silk lining.',
      'Category': 'Sherwanis',
      'Occasion': 'Wedding',
      'Fabric': 'Pure Raw Silk & Banarasi Brocade',
      'Colour': 'Ivory & Antique Gold',
      'Selling Price (INR)': 49500,
      'Compare-at Price (INR)': 56000,
      'Size': '40',
      'Variant SKU': 'WAAK-001-40',
      'Variant Price (INR)': 49500,
      'Stock Quantity': 10,
      'Image Filenames': '',
      'Is Bestseller': 'TRUE',
      'Is Published': 'FALSE',
    },
    {
      'Product SKU': 'WAAK-001',
      'Product Title': 'Royal Ivory Zardozi Ceremonial Sherwani',
      'Product Slug': 'royal-ivory-zardozi-sherwani',
      'Description': 'Handcrafted pure raw silk sherwani featuring intricate hand-embroidered antique gold zardozi motifs and silk lining.',
      'Category': 'Sherwanis',
      'Occasion': 'Wedding',
      'Fabric': 'Pure Raw Silk & Banarasi Brocade',
      'Colour': 'Ivory & Antique Gold',
      'Selling Price (INR)': 49500,
      'Compare-at Price (INR)': 56000,
      'Size': '42',
      'Variant SKU': 'WAAK-001-42',
      'Variant Price (INR)': 49500,
      'Stock Quantity': 8,
      'Image Filenames': '',
      'Is Bestseller': 'TRUE',
      'Is Published': 'FALSE',
    },
    {
      'Product SKU': 'WAAK-002',
      'Product Title': 'Midnight Blue Silk Velvet Embroidered Sherwani',
      'Product Slug': 'midnight-velvet-sherwani',
      'Description': 'Cut from structured deep midnight silk velvet with tone-on-tone resham dabka work on collar and cuffs.',
      'Category': 'Sherwanis',
      'Occasion': 'Reception',
      'Fabric': 'Silk Velvet & Satin Lining',
      'Colour': 'Midnight Navy',
      'Selling Price (INR)': 54500,
      'Compare-at Price (INR)': 62000,
      'Size': '40',
      'Variant SKU': 'WAAK-002-40',
      'Variant Price (INR)': 54500,
      'Stock Quantity': 5,
      'Image Filenames': 'WAAK-002_01.jpg',
      'Is Bestseller': 'FALSE',
      'Is Published': 'FALSE',
    },
    {
      'Product SKU': 'WAAK-003',
      'Product Title': 'Mauve Imperial Resham Bandhgala Jacket',
      'Product Slug': 'mauve-resham-bandhgala',
      'Description': 'Structured imperial bandhgala tailored in heritage matka silk with handcrafted brass monogram buttons.',
      'Category': 'Indo Western & Jodhpuri',
      'Occasion': 'Sangeet',
      'Fabric': 'Heritage Matka Silk',
      'Colour': 'Mauve Pink',
      'Selling Price (INR)': 38500,
      'Compare-at Price (INR)': 44000,
      'Size': '40',
      'Variant SKU': 'WAAK-003-40',
      'Variant Price (INR)': 38500,
      'Stock Quantity': 7,
      'Image Filenames': 'WAAK-003_01.jpg',
      'Is Bestseller': 'FALSE',
      'Is Published': 'FALSE',
    },
    {
      'Product SKU': 'WAAK-004',
      'Product Title': 'Emerald Green Classic Silk Kurta Set',
      'Product Slug': 'emerald-classic-kurta-set',
      'Description': 'Woven pure chanderi silk kurta with paired ivory silk churidar, ideal for celebratory rituals.',
      'Category': 'Kurta Sets',
      'Occasion': 'Mehendi / Haldi',
      'Fabric': 'Chanderi Silk',
      'Colour': 'Emerald Green',
      'Selling Price (INR)': 24500,
      'Compare-at Price (INR)': 29000,
      'Size': '38',
      'Variant SKU': 'WAAK-004-38',
      'Variant Price (INR)': 24500,
      'Stock Quantity': 8,
      'Image Filenames': 'WAAK-004_01.jpg',
      'Is Bestseller': 'TRUE',
      'Is Published': 'FALSE',
    },
  ];

  const wsData = XLSX.utils.json_to_sheet(sampleData);
  XLSX.utils.book_append_sheet(wb, wsData, 'Products_and_Variants');

  // 2. Instructions Sheet
  const instructions = [
    { Column: 'Product SKU', Required: 'YES', Description: 'Unique product identifier (e.g. WAAK-001). Multiple rows with the same SKU define multiple sizes/variants for that garment.' },
    { Column: 'Product Title', Required: 'YES', Description: 'Garment display title shown on the storefront and invoices.' },
    { Column: 'Product Slug', Required: 'NO', Description: 'URL slug (e.g. royal-ivory-sherwani). If left empty, auto-generated from title.' },
    { Column: 'Description', Required: 'NO', Description: 'Detailed editorial description and craftsmanship notes.' },
    { Column: 'Category', Required: 'YES', Description: 'Master category (e.g. Sherwanis, Indian Wear, Indo Western & Jodhpuri, Kurta Sets, Suits & Blazers, Waistcoats).' },
    { Column: 'Occasion', Required: 'YES', Description: 'Curated occasion (e.g. Wedding, Mehendi / Haldi, Sangeet, Reception, Formal, Cocktail).' },
    { Column: 'Fabric', Required: 'NO', Description: 'Fabric details and care specification.' },
    { Column: 'Colour', Required: 'NO', Description: 'Dominant hue/colour specification.' },
    { Column: 'Selling Price (INR)', Required: 'YES', Description: 'Selling price in Indian Rupees (positive integer).' },
    { Column: 'Compare-at Price (INR)', Required: 'NO', Description: 'Original/compare-at price for strikethrough display. Must be >= Selling Price.' },
    { Column: 'Size', Required: 'YES', Description: 'Variant chest measure or size label (e.g. 36, 38, 40, 42, 44, XS, S, M, L, XL, XXL, Custom Bespoke).' },
    { Column: 'Variant SKU', Required: 'NO', Description: 'Unique variant SKU. If left empty, auto-generated as [Product SKU]-[Size].' },
    { Column: 'Variant Price (INR)', Required: 'NO', Description: 'Optional custom variant price. If left empty, defaults to product Selling Price.' },
    { Column: 'Stock Quantity', Required: 'YES', Description: 'Available inventory units for this size (non-negative integer; 0 indicates Sold Out).' },
    { Column: 'Image Filenames', Required: 'NO', Description: 'Semicolon-separated image filenames (e.g. WAAK-001_01.jpg; WAAK-001_02.jpg). Automatic SKU matching also applies.' },
    { Column: 'Is Bestseller', Required: 'NO', Description: 'TRUE or FALSE (default: FALSE).' },
    { Column: 'Is Published', Required: 'NO', Description: 'TRUE or FALSE (default: FALSE to create as draft).' },
  ];

  const wsInstructions = XLSX.utils.json_to_sheet(instructions);
  XLSX.utils.book_append_sheet(wb, wsInstructions, 'Instructions');

  return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
}

export function generateSampleCsvTemplate(): string {
  const sampleData = [
    {
      'Product SKU': 'WAAK-001',
      'Product Title': 'Royal Ivory Zardozi Ceremonial Sherwani',
      'Product Slug': 'royal-ivory-zardozi-sherwani',
      'Description': 'Handcrafted pure raw silk sherwani with antique gold zardozi motifs.',
      'Category': 'Sherwanis',
      'Occasion': 'Wedding',
      'Fabric': 'Pure Raw Silk & Banarasi Brocade',
      'Colour': 'Ivory & Antique Gold',
      'Selling Price (INR)': 49500,
      'Compare-at Price (INR)': 56000,
      'Size': '38',
      'Variant SKU': 'WAAK-001-38',
      'Variant Price (INR)': 49500,
      'Stock Quantity': 6,
      'Image Filenames': 'WAAK-001_01.jpg; WAAK-001_02.jpg',
      'Is Bestseller': 'TRUE',
      'Is Published': 'FALSE',
    },
    {
      'Product SKU': 'WAAK-001',
      'Product Title': 'Royal Ivory Zardozi Ceremonial Sherwani',
      'Product Slug': 'royal-ivory-zardozi-sherwani',
      'Description': 'Handcrafted pure raw silk sherwani with antique gold zardozi motifs.',
      'Category': 'Sherwanis',
      'Occasion': 'Wedding',
      'Fabric': 'Pure Raw Silk & Banarasi Brocade',
      'Colour': 'Ivory & Antique Gold',
      'Selling Price (INR)': 49500,
      'Compare-at Price (INR)': 56000,
      'Size': '40',
      'Variant SKU': 'WAAK-001-40',
      'Variant Price (INR)': 49500,
      'Stock Quantity': 10,
      'Image Filenames': '',
      'Is Bestseller': 'TRUE',
      'Is Published': 'FALSE',
    },
    {
      'Product SKU': 'WAAK-002',
      'Product Title': 'Midnight Blue Silk Velvet Embroidered Sherwani',
      'Product Slug': 'midnight-velvet-sherwani',
      'Description': 'Cut from structured deep midnight silk velvet.',
      'Category': 'Sherwanis',
      'Occasion': 'Reception',
      'Fabric': 'Silk Velvet',
      'Colour': 'Midnight Navy',
      'Selling Price (INR)': 54500,
      'Compare-at Price (INR)': 62000,
      'Size': '40',
      'Variant SKU': 'WAAK-002-40',
      'Variant Price (INR)': 54500,
      'Stock Quantity': 5,
      'Image Filenames': 'WAAK-002_01.jpg',
      'Is Bestseller': 'FALSE',
      'Is Published': 'FALSE',
    },
  ];

  const ws = XLSX.utils.json_to_sheet(sampleData);
  return XLSX.utils.sheet_to_csv(ws);
}

// -----------------------------------------------------------------------------
// 2. Spreadsheet Parsing & Grouping
// -----------------------------------------------------------------------------

function normalizeKey(k: string): string {
  const clean = k.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (clean.includes('productsku') || clean === 'sku') return 'sku';
  if (clean.includes('title') || clean.includes('name') || clean === 'producttitle') return 'title';
  if (clean.includes('slug') || clean === 'handle') return 'slug';
  if (clean.includes('desc') || clean === 'description') return 'description';
  if (clean.includes('category') || clean === 'cat') return 'category';
  if (clean.includes('occasion')) return 'occasion';
  if (clean.includes('fabric')) return 'fabric';
  if (clean.includes('colour') || clean.includes('color')) return 'colour';
  if (clean.includes('compare') || clean.includes('original') || clean.includes('mrp')) return 'compare_at_price';
  if (clean.includes('price') || clean.includes('selling') || clean === 'sellingprice') return 'price';
  if (clean === 'size' || clean === 'chestsize' || clean.includes('size')) return 'size';
  if (clean.includes('variantsku')) return 'variant_sku';
  if (clean.includes('variantprice')) return 'variant_price';
  if (clean.includes('stock') || clean.includes('qty') || clean.includes('quantity')) return 'stock_quantity';
  if (clean.includes('image') || clean.includes('photos') || clean.includes('filenames')) return 'image_filenames';
  if (clean.includes('bestseller')) return 'is_bestseller';
  if (clean.includes('publish') || clean === 'status') return 'is_published';
  return clean;
}

export function parseSpreadsheetBuffer(buffer: Buffer): ParsedProduct[] {
  // Safe parsing: Disable formula and HTML parsing (Task 7 Security)
  const wb = XLSX.read(buffer, {
    type: 'buffer',
    cellFormula: false,
    cellHTML: false,
    raw: true,
  });

  const sheetName = wb.SheetNames[0];
  if (!sheetName) throw new Error('Spreadsheet does not contain any readable sheets');

  const sheet = wb.Sheets[sheetName];
  const rawRows: RawRow[] = XLSX.utils.sheet_to_json(sheet, { defval: '' });

  if (!rawRows || rawRows.length === 0) {
    throw new Error('Spreadsheet contains 0 product data rows');
  }

  // Normalize row keys
  const normalizedRows: RawRow[] = rawRows.map((r) => {
    const norm: RawRow = {};
    for (const [key, val] of Object.entries(r)) {
      norm[normalizeKey(key)] = typeof val === 'string' ? val.trim() : val;
    }
    return norm;
  });

  // Group by Product SKU
  const productMap = new Map<string, ParsedProduct>();

  for (const row of normalizedRows) {
    const rawSku = String(row.sku || '').trim();
    if (!rawSku) continue;

    let product = productMap.get(rawSku);

    if (!product) {
      const title = String(row.title || '').trim();
      const slug = String(row.slug || '').trim() || title.toLowerCase().replace(/\s+/g, '-').replace(/[^\w\-]+/g, '');
      const description = String(row.description || '').trim();
      const category = String(row.category || '').trim();
      const occasion = String(row.occasion || '').trim();
      const fabric = String(row.fabric || '').trim();
      const colour = String(row.colour || '').trim();
      const price = parseFloat(String(row.price || '0')) || 0;
      const comparePriceRaw = row.compare_at_price;
      const original_price = comparePriceRaw !== undefined && comparePriceRaw !== '' && !isNaN(Number(comparePriceRaw))
        ? parseFloat(String(comparePriceRaw))
        : null;

      const is_bestseller = String(row.is_bestseller).toLowerCase() === 'true';
      const is_published = String(row.is_published).toLowerCase() === 'true';

      const imageFilenamesRaw = String(row.image_filenames || '');
      const image_filenames = imageFilenamesRaw
        ? imageFilenamesRaw.split(/[;,|]/).map((s) => s.trim()).filter(Boolean)
        : [];

      product = {
        sku: rawSku,
        title,
        slug,
        description,
        category,
        occasion,
        fabric,
        colour,
        price,
        original_price,
        is_bestseller,
        is_published,
        image_filenames,
        variants: [],
      };

      productMap.set(rawSku, product);
    }

    // Add variant row if size is present
    const size = String(row.size || '').trim();
    if (size) {
      const variantSku = String(row.variant_sku || '').trim() || `${rawSku}-${size}`;
      const vPriceRaw = row.variant_price;
      const variantPrice = vPriceRaw !== undefined && vPriceRaw !== '' && !isNaN(Number(vPriceRaw))
        ? parseFloat(String(vPriceRaw))
        : product.price;
      const stock = parseInt(String(row.stock_quantity || '0'), 10) || 0;

      // Prevent duplicate size entry within the same product
      const exists = product.variants.some((v) => v.size.toLowerCase() === size.toLowerCase());
      if (!exists) {
        product.variants.push({
          sku: variantSku,
          size,
          price: variantPrice,
          stock_quantity: stock,
          title: `Size ${size}`,
        });
      }
    }
  }

  return Array.from(productMap.values());
}

// -----------------------------------------------------------------------------
// 3. ZIP Archive Image Extraction & Safety Guards
// -----------------------------------------------------------------------------

export async function extractAndUploadZipImages(zipBuffer: Buffer): Promise<UploadedImageRef[]> {
  // 1. Magic byte verification for ZIP format (PK\x03\x04 or PK\x05\x06)
  if (zipBuffer.length < 4 || zipBuffer[0] !== 0x50 || zipBuffer[1] !== 0x4b) {
    throw new Error('Invalid archive format. File must be a valid ZIP archive (magic bytes mismatch).');
  }

  const zip = new AdmZip(zipBuffer);
  const zipEntries = zip.getEntries();

  // Task 7 Security: Guard against decompression bombs & runaway extraction
  const MAX_ENTRIES = 200;
  const MAX_TOTAL_DECOMPRESSED_BYTES = 150 * 1024 * 1024; // 150 MB max
  const MAX_PER_FILE_BYTES = 10 * 1024 * 1024; // 10 MB per image

  if (zipEntries.length > MAX_ENTRIES) {
    throw new Error(`Archive exceeds maximum allowable file count of ${MAX_ENTRIES} entries.`);
  }

  let totalDecompressedBytes = 0;
  const validImages: Array<{ buffer: Buffer; filename: string }> = [];

  for (const entry of zipEntries) {
    if (entry.isDirectory) continue;

    const entryName = entry.entryName;

    // Task 7 Security: Path Traversal Protection
    if (entryName.includes('..') || path.isAbsolute(entryName)) {
      throw new Error(`Malicious path traversal detected in archive entry: "${entryName}".`);
    }

    // Ignore system metadata files
    const basename = path.basename(entryName);
    if (basename.startsWith('.') || entryName.includes('__MACOSX')) continue;

    const ext = path.extname(basename).toLowerCase();
    const validExts = ['.jpg', '.jpeg', '.png', '.webp'];
    if (!validExts.includes(ext)) continue;

    const uncompressedSize = entry.header.size;
    if (uncompressedSize > MAX_PER_FILE_BYTES) {
      throw new Error(`Archive entry "${basename}" exceeds individual image limit of 10 MB.`);
    }

    totalDecompressedBytes += uncompressedSize;
    if (totalDecompressedBytes > MAX_TOTAL_DECOMPRESSED_BYTES) {
      throw new Error('Archive exceeds maximum total decompression limit of 150 MB (decompression bomb protection).');
    }

    const fileData = entry.getData();

    // Magic bytes verification on extracted image
    if (!isValidImageBytes(fileData, ext)) {
      continue; // Skip malformed image
    }

    validImages.push({ buffer: fileData, filename: basename });
  }

  if (validImages.length === 0) {
    throw new Error('ZIP archive contains 0 valid image files (.jpg, .jpeg, .png, .webp).');
  }

  // Upload each image buffer using existing Cloudinary integration
  const results: UploadedImageRef[] = [];
  for (const img of validImages) {
    try {
      const uploaded = await uploadImageBuffer(img.buffer, img.filename);
      results.push({
        filename: img.filename,
        url: uploaded.secure_url,
        size: img.buffer.length,
      });
    } catch (err: any) {
      console.warn(`Failed to upload ${img.filename}:`, err.message);
    }
  }

  return results;
}

export function isValidImageBytes(buffer: Buffer, ext: string): boolean {
  if (!buffer || buffer.length < 4) return false;
  // JPEG: FF D8 FF
  if (ext === '.jpg' || ext === '.jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  // PNG: 89 50 4E 47
  if (ext === '.png') {
    return buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
  }
  // WebP: 52 49 46 46 (RIFF) ... 57 45 42 50 (WEBP)
  if (ext === '.webp') {
    if (buffer.length < 12) return false;
    const isRiff = buffer[0] === 0x52 && buffer[1] === 0x49 && buffer[2] === 0x46 && buffer[3] === 0x46;
    const isWebp = buffer[8] === 0x57 && buffer[9] === 0x45 && buffer[10] === 0x42 && buffer[11] === 0x50;
    return isRiff && isWebp;
  }
  return false;
}

// -----------------------------------------------------------------------------
// 4. Automatic SKU-Based Image Matching
// -----------------------------------------------------------------------------

export function matchImagesToProducts(
  products: ParsedProduct[],
  availableImages: UploadedImageRef[]
): {
  matchedProducts: ParsedProduct[];
  unmatchedImages: UploadedImageRef[];
} {
  const assignedImageUrls = new Set<string>();

  const matchedProducts = products.map((product) => {
    const cleanSku = product.sku.trim();
    const matchedImgs: UploadedImageRef[] = [];

    // 1. Direct filename match from sheet column
    if (product.image_filenames && product.image_filenames.length > 0) {
      for (const fn of product.image_filenames) {
        const found = availableImages.find((img) => img.filename.toLowerCase() === fn.toLowerCase());
        if (found && !matchedImgs.some((m) => m.url === found.url)) {
          matchedImgs.push(found);
          assignedImageUrls.add(found.url);
        }
      }
    }

    // 2. Automatic SKU-based matching (e.g. WAAK-001_01.jpg, WAAK-001_02.png -> WAAK-001)
    const skuEscaped = cleanSku.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const skuPrefixRegex = new RegExp(`^${skuEscaped}[_\\-\\.]`, 'i');
    const skuExactRegex = new RegExp(`^${skuEscaped}\\.[a-z0-9]+$`, 'i');

    for (const img of availableImages) {
      if (skuPrefixRegex.test(img.filename) || skuExactRegex.test(img.filename)) {
        if (!matchedImgs.some((m) => m.url === img.url)) {
          matchedImgs.push(img);
          assignedImageUrls.add(img.url);
        }
      }
    }

    // Sort matched images deterministically: _01 or _front first
    matchedImgs.sort((a, b) => {
      const aName = a.filename.toLowerCase();
      const bName = b.filename.toLowerCase();
      const aIsPrimary = aName.includes('_01') || aName.includes('-1.') || aName.includes('_front');
      const bIsPrimary = bName.includes('_01') || bName.includes('-1.') || bName.includes('_front');
      if (aIsPrimary && !bIsPrimary) return -1;
      if (!aIsPrimary && bIsPrimary) return 1;
      return aName.localeCompare(bName);
    });

    const galleryUrls = matchedImgs.map((m) => m.url);
    const thumbnail = galleryUrls[0] || product.thumbnail || '/assets/products/ivory-sherwani.jpg';

    return {
      ...product,
      thumbnail,
      images: galleryUrls.length > 0 ? galleryUrls : [thumbnail],
    };
  });

  const unmatchedImages = availableImages.filter((img) => !assignedImageUrls.has(img.url));

  return { matchedProducts, unmatchedImages };
}

// -----------------------------------------------------------------------------
// 5. Validation Engine
// -----------------------------------------------------------------------------

export function validateProducts(
  products: ParsedProduct[],
  dbCategories: string[],
  dbSizes: string[],
  existingProductMap: Map<string, any>,
  options: ImportCommitOptions = {}
): ImportPreviewResult {
  const validatedProducts: ValidatedProduct[] = [];
  const unknownCategoriesSet = new Set<string>();
  const unknownSizesSet = new Set<string>();

  const dbCatLower = dbCategories.map((c) => c.toLowerCase());
  const dbSizeLower = dbSizes.map((s) => s.toLowerCase());

  let totalVariants = 0;
  let newProductsCount = 0;
  let existingProductsCount = 0;
  let validRowsCount = 0;
  let invalidRowsCount = 0;
  let missingImagesCount = 0;

  const seenSkus = new Set<string>();

  for (const p of products) {
    const issues: ValidationIssue[] = [];
    const diff: { [key: string]: { old: any; new: any } } = {};

    // 1. Required field checks
    if (!p.sku) {
      issues.push({ type: 'error', field: 'sku', message: 'Product SKU is required', code: 'MISSING_SKU' });
    }
    if (!p.title) {
      issues.push({ type: 'error', field: 'title', message: 'Product Title is required', code: 'MISSING_TITLE' });
    }
    if (!p.category) {
      issues.push({ type: 'error', field: 'category', message: 'Category is required', code: 'MISSING_CATEGORY' });
    }
    if (!p.occasion) {
      issues.push({ type: 'error', field: 'occasion', message: 'Occasion is required', code: 'MISSING_OCCASION' });
    }

    // 2. Price validation
    if (isNaN(p.price) || p.price <= 0) {
      issues.push({ type: 'error', field: 'price', message: 'Selling price must be a positive integer', code: 'INVALID_PRICE' });
    }
    if (p.original_price !== null && (isNaN(p.original_price) || p.original_price < p.price)) {
      issues.push({
        type: 'warning',
        field: 'original_price',
        message: `Compare-at price (₹${p.original_price}) is lower than selling price (₹${p.price}). Invalid discount discarded.`,
        code: 'INVALID_COMPARE_AT',
      });
      p.original_price = null;
    }

    // 3. Category existence check
    if (p.category && !dbCatLower.includes(p.category.toLowerCase())) {
      unknownCategoriesSet.add(p.category);
      if (!options.auto_create_categories) {
        issues.push({
          type: 'warning',
          field: 'category',
          message: `Category "${p.category}" is not currently in master categories. (Will be flagged or auto-created upon import).`,
          code: 'UNKNOWN_CATEGORY',
        });
      }
    }

    // 4. Duplicate SKU check in batch
    if (p.sku) {
      if (seenSkus.has(p.sku.toLowerCase())) {
        issues.push({ type: 'error', field: 'sku', message: `Duplicate Product SKU "${p.sku}" in this import batch`, code: 'DUPLICATE_SKU_BATCH' });
      } else {
        seenSkus.add(p.sku.toLowerCase());
      }
    }

    // 5. Variants validation
    if (!p.variants || p.variants.length === 0) {
      issues.push({ type: 'warning', field: 'variants', message: 'No sizes or variants specified for this product', code: 'NO_VARIANTS' });
    } else {
      totalVariants += p.variants.length;
      for (const v of p.variants) {
        if (!v.size) {
          issues.push({ type: 'error', field: 'variant.size', message: 'Variant size label is required', code: 'MISSING_VARIANT_SIZE' });
        } else if (!dbSizeLower.includes(v.size.toLowerCase())) {
          unknownSizesSet.add(v.size);
          if (!options.auto_create_sizes) {
            issues.push({
              type: 'warning',
              field: 'variant.size',
              message: `Size "${v.size}" is not currently in master sizes.`,
              code: 'UNKNOWN_SIZE',
            });
          }
        }

        if (isNaN(v.stock_quantity) || v.stock_quantity < 0) {
          issues.push({ type: 'error', field: 'variant.stock', message: `Stock quantity for size ${v.size} cannot be negative`, code: 'INVALID_STOCK' });
        }
      }
    }

    // 6. Image status check
    const hasImage = Boolean(p.images && p.images.length > 0 && p.images[0] !== '/assets/products/ivory-sherwani.jpg');
    if (!hasImage) {
      missingImagesCount++;
      issues.push({
        type: 'warning',
        field: 'images',
        message: 'No matched image files found. Default luxury placeholder will be used.',
        code: 'MISSING_IMAGES',
      });
    }

    // 7. Existing Product check & diff calculation
    const existing = existingProductMap.get(p.sku.toLowerCase()) || existingProductMap.get(p.title.toLowerCase());
    const is_existing = Boolean(existing);

    if (is_existing) {
      existingProductsCount++;
      if (existing.price !== p.price) {
        diff.price = { old: existing.price, new: p.price };
      }
      if (existing.title !== p.title) {
        diff.title = { old: existing.title, new: p.title };
      }
      if (existing.category !== p.category) {
        diff.category = { old: existing.category, new: p.category };
      }
    } else {
      newProductsCount++;
    }

    const hasErrors = issues.some((i) => i.type === 'error');
    const hasWarnings = issues.some((i) => i.type === 'warning');
    const status: ValidatedProduct['status'] = hasErrors ? 'error' : hasWarnings ? 'warning' : 'valid';

    if (status === 'error') invalidRowsCount++;
    else validRowsCount++;

    validatedProducts.push({
      ...p,
      status,
      is_existing,
      existing_id: existing?.id,
      issues,
      diff,
    });
  }

  return {
    valid: invalidRowsCount === 0,
    summary: {
      total_products: products.length,
      total_variants: totalVariants,
      new_products_count: newProductsCount,
      existing_products_count: existingProductsCount,
      valid_rows_count: validRowsCount,
      invalid_rows_count: invalidRowsCount,
      missing_images_count: missingImagesCount,
      unknown_categories: Array.from(unknownCategoriesSet),
      unknown_sizes: Array.from(unknownSizesSet),
    },
    products: validatedProducts,
    unmatched_images: [],
  };
}

// -----------------------------------------------------------------------------
// 6. Transactional Batch Commit Execution
// -----------------------------------------------------------------------------

export async function commitBulkImport(
  client: PoolClient,
  products: ValidatedProduct[],
  options: ImportCommitOptions,
  fileName = 'bulk_import.xlsx',
  adminEmail = 'atelier@waak.in'
): Promise<ImportCommitResult> {
  const jobId = `job_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;

  await client.query('BEGIN');

  try {
    // 1. Initial Job record
    await client.query(
      `INSERT INTO import_jobs (id, file_name, file_type, total_rows, status, created_by, created_at)
       VALUES ($1, $2, $3, $4, 'processing', $5, NOW())`,
      [jobId, fileName, path.extname(fileName) || 'xlsx', products.length, adminEmail]
    );

    // 2. Auto-create missing categories if requested
    if (options.auto_create_categories) {
      const distinctCats = Array.from(new Set(products.map((p) => p.category).filter(Boolean)));
      for (const catName of distinctCats) {
        const catSlug = catName.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^\w\-]+/g, '');
        await client.query(
          `INSERT INTO categories (id, name, slug, display_order, is_active, created_at, updated_at)
           VALUES ($1, $2, $3, 99, TRUE, NOW(), NOW())
           ON CONFLICT (name) DO NOTHING`,
          [`cat_${catSlug}_${Date.now().toString().slice(-4)}`, catName, catSlug]
        );
      }
    }

    // 3. Auto-create missing master sizes if requested
    if (options.auto_create_sizes) {
      const distinctSizes = new Set<string>();
      for (const p of products) {
        for (const v of p.variants) {
          if (v.size) distinctSizes.add(v.size);
        }
      }
      for (const sizeLabel of Array.from(distinctSizes)) {
        const sizeId = `size_${sizeLabel.toLowerCase().replace(/[^a-z0-9]/g, '_')}_${Date.now().toString().slice(-4)}`;
        await client.query(
          `INSERT INTO sizes (id, label, size_type, display_order, is_active, created_at, updated_at)
           VALUES ($1, $2, 'custom', 99, TRUE, NOW(), NOW())
           ON CONFLICT (label) DO NOTHING`,
          [sizeId, sizeLabel]
        );
      }
    }

    let productsCreated = 0;
    let productsUpdated = 0;
    let variantsCreated = 0;
    let variantsUpdated = 0;
    const errors: Array<{ sku: string; error: string }> = [];

    // Pre-fetch existing products to accurately detect updates even without preview step
    const existingCheck = await client.query('SELECT id, LOWER(title) as l_title FROM products');
    const existingIdSet = new Set<string>(existingCheck.rows.map((r: any) => r.id.toLowerCase()));
    const existingTitleMap = new Map<string, string>(existingCheck.rows.map((r: any) => [r.l_title, r.id]));

    // 4. Process each product transactionally (with savepoints so clean records persist)
    for (const p of products) {
      if (p.status === 'error') {
        errors.push({ sku: p.sku, error: p.issues.map((i) => i.message).join('; ') });
        continue;
      }

      await client.query('SAVEPOINT sp_product');
      try {
        const candidateId = p.sku.toLowerCase().replace(/[^a-z0-9_-]/g, '-');
        const dbExistingId = p.existing_id || (existingIdSet.has(candidateId) ? candidateId : existingTitleMap.get((p.title || '').toLowerCase()));
        const isExisting = p.is_existing !== undefined ? p.is_existing : Boolean(dbExistingId);
        const productId = dbExistingId || candidateId;
        const isPublished = options.default_published !== undefined ? options.default_published : Boolean(p.is_published);
        const imagesArray = p.images && p.images.length > 0 ? p.images : [p.thumbnail || '/assets/products/ivory-sherwani.jpg'];
        const thumbnail = p.thumbnail || imagesArray[0];

        if (isExisting && options.update_existing !== false) {
          // Update existing product metadata
          await client.query(
            `UPDATE products
             SET title = $1,
                 slug = COALESCE($2, slug),
                 description = $3,
                 price = $4,
                 original_price = $5,
                 category = $6,
                 occasion = $7,
                 fabric = $8,
                 colour = $9,
                 thumbnail = COALESCE($10, thumbnail),
                 images = COALESCE($11, images),
                 is_bestseller = COALESCE($12, is_bestseller),
                 updated_at = NOW()
             WHERE id = $13`,
            [
              p.title,
              p.slug,
              p.description,
              p.price,
              p.original_price,
              p.category,
              p.occasion,
              p.fabric,
              p.colour,
              thumbnail,
              imagesArray,
              p.is_bestseller,
              productId,
            ]
          );
          productsUpdated++;
        } else {
          // Insert new product
          await client.query(
            `INSERT INTO products (
               id, title, slug, subtitle, description, price, original_price,
               category, occasion, collection, fabric, colour, is_new_arrival,
               is_bestseller, on_sale, is_published, thumbnail, images,
               created_at, updated_at
             ) VALUES (
               $1, $2, $3, '', $4, $5, $6,
               $7, $8, '', $9, $10, TRUE,
               $11, $12, $13, $14, $15,
               NOW(), NOW()
             )`,
            [
              productId,
              p.title,
              p.slug,
              p.description,
              p.price,
              p.original_price,
              p.category,
              p.occasion,
              p.fabric,
              p.colour,
              p.is_bestseller,
              Boolean(p.original_price && p.original_price > p.price),
              isPublished,
              thumbnail,
              imagesArray,
            ]
          );
          productsCreated++;
          existingIdSet.add(productId.toLowerCase());
          if (p.title) existingTitleMap.set(p.title.toLowerCase(), productId);
        }

        // Upsert variants
        for (const v of p.variants) {
          const variantSku = v.sku || `${productId}-${v.size}`;
          const variantId = `var_${productId}_${v.size.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;

          const existingVar = await client.query('SELECT id, stock_quantity FROM product_variants WHERE product_id = $1 AND size = $2', [
            productId,
            v.size,
          ]);

          if (existingVar.rows.length > 0) {
            // Update stock and price, preserving reserved quantity
            await client.query(
              `UPDATE product_variants
               SET price = $1,
                   stock_quantity = $2,
                   sku = COALESCE($3, sku)
               WHERE id = $4`,
              [v.price, v.stock_quantity, variantSku, existingVar.rows[0].id]
            );
            variantsUpdated++;
          } else {
            // Insert new variant
            await client.query(
              `INSERT INTO product_variants (id, product_id, title, sku, size, stock_quantity, reserved_quantity, price)
               VALUES ($1, $2, $3, $4, $5, $6, 0, $7)
               ON CONFLICT (sku) DO UPDATE
               SET price = EXCLUDED.price, stock_quantity = EXCLUDED.stock_quantity`,
              [variantId, productId, `Size ${v.size}`, variantSku, v.size, v.stock_quantity, v.price]
            );
            variantsCreated++;
          }
        }

        await client.query('RELEASE SAVEPOINT sp_product');
      } catch (prodErr: any) {
        await client.query('ROLLBACK TO SAVEPOINT sp_product');
        errors.push({ sku: p.sku, error: prodErr.message || 'Product commit error' });
      }
    }

    const status = errors.length === 0 ? 'completed' : productsCreated + productsUpdated > 0 ? 'partial' : 'failed';

    // 5. Update Job record
    await client.query(
      `UPDATE import_jobs
       SET status = $1,
           products_created = $2,
           products_updated = $3,
           variants_created = $4,
           errors_count = $5,
           summary = $6,
           error_log = $7,
           completed_at = NOW()
       WHERE id = $8`,
      [
        status,
        productsCreated,
        productsUpdated,
        variantsCreated,
        errors.length,
        JSON.stringify({ productsCreated, productsUpdated, variantsCreated, variantsUpdated }),
        JSON.stringify(errors),
        jobId,
      ]
    );

    await client.query('COMMIT');

    return {
      job_id: jobId,
      total_products: products.length,
      products_created: productsCreated,
      products_updated: productsUpdated,
      variants_created: variantsCreated,
      variants_updated: variantsUpdated,
      errors_count: errors.length,
      errors,
      status,
    };
  } catch (err: any) {
    await client.query('ROLLBACK');
    throw err;
  }
}

// -----------------------------------------------------------------------------
// 7. Export Catalogue Service
// -----------------------------------------------------------------------------

function sanitizeCsvFormula(val: any): any {
  if (typeof val === 'string' && val.length > 0) {
    const ch = val.charAt(0);
    if (ch === '=' || ch === '+' || ch === '-' || ch === '@' || ch === '\t' || ch === '\r') {
      return `'${val}`;
    }
  }
  return val;
}

export async function exportCatalogue(
  client: PoolClient,
  productIds?: string[],
  format: 'xlsx' | 'csv' = 'xlsx'
): Promise<Buffer | string> {
  let query = `
    SELECT p.*,
      COALESCE(
        json_agg(
          json_build_object(
            'size', v.size,
            'sku', v.sku,
            'price', COALESCE(v.price, p.price),
            'stock_quantity', v.stock_quantity
          ) ORDER BY v.size ASC
        ) FILTER (WHERE v.id IS NOT NULL), '[]'
      ) as variants
    FROM products p
    LEFT JOIN product_variants v ON v.product_id = p.id
  `;

  const values: any[] = [];
  if (productIds && productIds.length > 0) {
    query += ` WHERE p.id = ANY($1)`;
    values.push(productIds);
  }

  query += ` GROUP BY p.id ORDER BY p.id ASC`;

  const result = await client.query(query, values);
  const rows = result.rows;

  const exportRows: any[] = [];

  for (const p of rows) {
    const variants = p.variants || [];
    const imagesStr = Array.isArray(p.images) ? p.images.join('; ') : p.thumbnail || '';

    if (variants.length === 0) {
      exportRows.push({
        'Product SKU': sanitizeCsvFormula(p.id),
        'Product Title': sanitizeCsvFormula(p.title),
        'Product Slug': sanitizeCsvFormula(p.slug || p.id),
        'Description': sanitizeCsvFormula(p.description || ''),
        'Category': sanitizeCsvFormula(p.category),
        'Occasion': sanitizeCsvFormula(p.occasion),
        'Fabric': sanitizeCsvFormula(p.fabric || ''),
        'Colour': sanitizeCsvFormula(p.colour || ''),
        'Selling Price (INR)': p.price,
        'Compare-at Price (INR)': p.original_price || '',
        'Size': '',
        'Variant SKU': '',
        'Variant Price (INR)': '',
        'Stock Quantity': 0,
        'Image Filenames': sanitizeCsvFormula(imagesStr),
        'Is Bestseller': p.is_bestseller ? 'TRUE' : 'FALSE',
        'Is Published': p.is_published ? 'TRUE' : 'FALSE',
      });
    } else {
      for (const v of variants) {
        exportRows.push({
          'Product SKU': sanitizeCsvFormula(p.id),
          'Product Title': sanitizeCsvFormula(p.title),
          'Product Slug': sanitizeCsvFormula(p.slug || p.id),
          'Description': sanitizeCsvFormula(p.description || ''),
          'Category': sanitizeCsvFormula(p.category),
          'Occasion': sanitizeCsvFormula(p.occasion),
          'Fabric': sanitizeCsvFormula(p.fabric || ''),
          'Colour': sanitizeCsvFormula(p.colour || ''),
          'Selling Price (INR)': p.price,
          'Compare-at Price (INR)': p.original_price || '',
          'Size': sanitizeCsvFormula(v.size),
          'Variant SKU': sanitizeCsvFormula(v.sku),
          'Variant Price (INR)': v.price,
          'Stock Quantity': v.stock_quantity,
          'Image Filenames': sanitizeCsvFormula(imagesStr),
          'Is Bestseller': p.is_bestseller ? 'TRUE' : 'FALSE',
          'Is Published': p.is_published ? 'TRUE' : 'FALSE',
        });
      }
    }
  }

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(exportRows);
  XLSX.utils.book_append_sheet(wb, ws, 'Products_and_Variants');

  if (format === 'csv') {
    return XLSX.utils.sheet_to_csv(ws);
  }

  return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
}
