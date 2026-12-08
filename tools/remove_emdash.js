const fs   = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');

function getFiles(dir, exts) {
  const results = [];
  for (const item of fs.readdirSync(dir)) {
    const full = path.join(dir, item);
    const stat = fs.statSync(full);
    if (stat.isDirectory() && !item.startsWith('.') && item !== 'node_modules') {
      results.push(...getFiles(full, exts));
    } else if (exts.some(e => item.endsWith(e))) {
      results.push(full);
    }
  }
  return results;
}

const files = getFiles(root, ['.html', '.css']);
let updated = 0;

for (const file of files) {
  let content = fs.readFileSync(file, 'utf8');
  // Replace — (U+2014), &mdash;, &#8212;, —— (double) with a simple space
  // Keep context: " — " → " " (single space), "——" → ""
  let next = content
    .replace(/——/g, '')           // double em dash → nothing
    .replace(/\s*—\s*/g, ' ')    // em dash with surrounding spaces → single space
    .replace(/&mdash;/g, ' ')
    .replace(/&#8212;/g, ' ');

  if (next !== content) {
    fs.writeFileSync(file, next, 'utf8');
    console.log('Updated:', path.relative(root, file));
    updated++;
  }
}

console.log(`\nDone. Updated ${updated} files.`);
