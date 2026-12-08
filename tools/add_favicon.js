const fs   = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');

function getHtmlFiles(dir) {
  const results = [];
  for (const item of fs.readdirSync(dir)) {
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
  if (content.includes('rel="icon"')) { console.log('SKIP (already has icon):', path.relative(root, file)); continue; }

  // Relative path from this file back to root images/
  const fileDir  = path.dirname(file);
  const rel32    = path.relative(fileDir, path.join(root, 'images', 'favicon-32.png')).replace(/\\/g,'/');
  const rel192   = path.relative(fileDir, path.join(root, 'images', 'favicon-192.png')).replace(/\\/g,'/');
  const relFav   = path.relative(fileDir, path.join(root, 'favicon.png')).replace(/\\/g,'/');

  const tags = `<link rel="icon" type="image/png" sizes="32x32" href="${rel32}">
<link rel="icon" type="image/png" sizes="64x64" href="${relFav}">
<link rel="apple-touch-icon" sizes="192x192" href="${rel192}">`;

  // Insert just before </head>
  const newContent = content.replace('</head>', `${tags}\n</head>`);
  if (newContent !== content) {
    fs.writeFileSync(file, newContent, 'utf8');
    console.log('Updated:', path.relative(root, file));
    updated++;
  }
}

console.log(`\nDone. Updated ${updated} files.`);
