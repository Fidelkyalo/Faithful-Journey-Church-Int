const fs = require('fs');
const path = require('path');
const glob = require('fs');

const root = path.join(__dirname, '..');

// Regex to match the brand-mark SVG regardless of indentation/whitespace
const OLD_SVG_REGEX = /<svg class="brand-mark"[^>]*>[\s\S]*?<\/svg>/;

// Get all HTML files
function getHtmlFiles(dir) {
  const results = [];
  const items = fs.readdirSync(dir);
  for (const item of items) {
    const full = path.join(dir, item);
    const stat = fs.statSync(full);
    if (stat.isDirectory() && !item.startsWith('.') && item !== 'node_modules') {
      results.push(...getHtmlFiles(full));
    } else if (item.endsWith('.html')) {
      results.push(full);
    }
  }
  return results;
}

const files = getHtmlFiles(root);
let updated = 0;

for (const file of files) {
  let content = fs.readFileSync(file, 'utf8');
  if (!content.includes('brand-mark')) continue;

  // Determine relative path from this file to images/logo.png
  const fileDir = path.dirname(file);
  const logoPath = path.relative(fileDir, path.join(root, 'images', 'logo.png')).replace(/\\/g, '/');

  const NEW_IMG = `<img src="${logoPath}" alt="Faithful Journey Church International Logo" class="brand-mark" style="width:40px;height:40px;object-fit:contain;">`;

  const newContent = content.replace(OLD_SVG_REGEX, NEW_IMG);
  if (newContent !== content) {
    fs.writeFileSync(file, newContent, 'utf8');
    console.log(`Updated: ${path.relative(root, file)} → logo path: ${logoPath}`);
    updated++;
  } else {
    console.log(`SKIP (no exact match): ${path.relative(root, file)}`);
  }
}

console.log(`\nDone. Updated ${updated} / ${files.length} files.`);
