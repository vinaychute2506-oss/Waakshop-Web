const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`  ✓ ${name}`);
    passed++;
  } catch (err) {
    console.error(`  ✗ ${name}: ${err.message}`);
    failed++;
  }
}

console.log('=== WAAK Admin Portal JavaScript Syntax & Security Regression Tests ===\n');

const cmsAssetSrc = path.resolve(__dirname, 'src/admin/assets/admin-cms.js');
const cmsAssetDist = path.resolve(__dirname, 'dist/admin/assets/admin-cms.js');
const adminHtmlDist = path.resolve(__dirname, 'dist/admin/adminHtml.js');

test('1. External CMS asset exists in src/admin/assets/admin-cms.js', () => {
  assert.ok(fs.existsSync(cmsAssetSrc), 'Missing src/admin/assets/admin-cms.js');
});

test('2. External CMS asset parses cleanly as valid JS (src)', () => {
  const code = fs.readFileSync(cmsAssetSrc, 'utf8');
  vm.compileFunction(code, [], { parsingContext: vm.createContext({}) });
});

test('3. External CMS asset is copied to dist/admin/assets/admin-cms.js on build', () => {
  assert.ok(fs.existsSync(cmsAssetDist), 'Missing dist/admin/assets/admin-cms.js — run npm run build');
  const code = fs.readFileSync(cmsAssetDist, 'utf8');
  vm.compileFunction(code, [], { parsingContext: vm.createContext({}) });
});

test('4. External CMS asset does not construct interpolated inline onclick/onchange handlers', () => {
  const code = fs.readFileSync(cmsAssetSrc, 'utf8');
  assert.ok(!/onclick\s*=/.test(code), 'Found inline onclick= in admin-cms.js');
  assert.ok(!/onchange\s*=/.test(code), 'Found inline onchange= in admin-cms.js');
  assert.ok(!/innerHTML\s*=/.test(code), 'Found innerHTML= in admin-cms.js (use textContent/DOM nodes)');
});

test('5. Compiled adminDashboardHtml exists and references /admin/assets/admin-cms.js', () => {
  assert.ok(fs.existsSync(adminHtmlDist), 'Missing dist/admin/adminHtml.js — run npm run build');
  const { adminDashboardHtml } = require(adminHtmlDist);
  assert.ok(typeof adminDashboardHtml === 'string' && adminDashboardHtml.length > 1000, 'adminDashboardHtml is empty');
  assert.ok(
    adminDashboardHtml.includes('<script src="/admin/assets/admin-cms.js"></script>'),
    'adminDashboardHtml does not reference /admin/assets/admin-cms.js'
  );
});

test('6. Every inline <script> block in generated adminDashboardHtml compiles with zero syntax errors', () => {
  const { adminDashboardHtml } = require(adminHtmlDist);
  const scriptRegex = /<script(?:\s+([^>]*))?>([\s\S]*?)<\/script>/gi;
  let match;
  let inlineCount = 0;
  while ((match = scriptRegex.exec(adminDashboardHtml)) !== null) {
    const attrs = match[1] || '';
    const body = match[2] || '';
    if (/\bsrc\s*=/.test(attrs)) {
      continue; // external script
    }
    inlineCount++;
    try {
      vm.compileFunction(body, [], { parsingContext: vm.createContext({}) });
    } catch (e) {
      const lines = body.split('\n');
      const lineMatch = e.stack && e.stack.match(/:(\d+)/);
      const lineNum = lineMatch ? parseInt(lineMatch[1], 10) : 0;
      const snippet = lineNum > 0 ? lines.slice(Math.max(0, lineNum - 3), lineNum + 2).join('\n') : '';
      throw new Error(`Inline script #${inlineCount} syntax error (${e.message}) near line ${lineNum}:\n${snippet}`);
    }
  }
  assert.ok(inlineCount >= 1, 'Expected at least 1 inline <script> block');
});

console.log(`\nResults: ${passed}/${passed + failed} passed`);
if (failed > 0) {
  process.exit(1);
}
