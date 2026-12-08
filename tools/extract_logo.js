const fs = require('fs');
const path = require('path');

const filePath = "C:\\Users\\user\\AppData\\Roaming\\Kiro\\User\\globalStorage\\kiro.kiroagent\\640a5d9a408c0345b65d3739dedda5b8\\414d1636299d2b9e4ce7e17fb11f63e9\\836453464e333eb678aa20cfc0120879";

const content = fs.readFileSync(filePath, 'utf8');
const data = JSON.parse(content);

// Find image data recursively
function findImages(obj, depth = 0) {
  if (depth > 10) return;
  if (typeof obj === 'string') {
    if (obj.startsWith('data:image')) {
      const match = obj.match(/^data:(image\/\w+);base64,(.+)$/);
      if (match) {
        const ext = match[1].split('/')[1];
        const b64 = match[2];
        const buf = Buffer.from(b64, 'base64');
        const outPath = path.join('C:\\Users\\user\\OneDrive\\Desktop\\Faithful-Journey-Church-Int\\images', `logo_original.${ext}`);
        fs.writeFileSync(outPath, buf);
        console.log(`Saved: ${outPath} (${buf.length} bytes)`);
      }
    }
    return;
  }
  if (Array.isArray(obj)) {
    obj.forEach(item => findImages(item, depth + 1));
  } else if (obj && typeof obj === 'object') {
    Object.values(obj).forEach(val => findImages(val, depth + 1));
  }
}

findImages(data);
console.log('Done');
