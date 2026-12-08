const Jimp = require('jimp');
const path = require('path');

const inputPath = path.join(__dirname, '..', 'images', 'logo_original.jpeg');
const outputPath = path.join(__dirname, '..', 'images', 'logo.png');

async function removeBg() {
  const image = await Jimp.read(inputPath);
  
  const width = image.getWidth();
  const height = image.getHeight();
  
  // Sample background color from top-left corner
  const bgColor = Jimp.intToRGBA(image.getPixelColor(2, 2));
  console.log(`Image: ${width}x${height}`);
  console.log(`Background color (top-left): R=${bgColor.r} G=${bgColor.g} B=${bgColor.b}`);
  
  // Also sample a few corners to get a better picture
  const corners = [
    Jimp.intToRGBA(image.getPixelColor(2, 2)),
    Jimp.intToRGBA(image.getPixelColor(width - 3, 2)),
    Jimp.intToRGBA(image.getPixelColor(2, height - 3)),
    Jimp.intToRGBA(image.getPixelColor(width - 3, height - 3)),
  ];
  console.log('Corner colors:', corners.map(c => `(${c.r},${c.g},${c.b})`).join(', '));

  // Use the most common corner color as background
  // The logo has a dark navy blue background
  const threshold = 55; // color similarity threshold
  
  image.scan(0, 0, width, height, function(x, y, idx) {
    const r = this.bitmap.data[idx + 0];
    const g = this.bitmap.data[idx + 1];
    const b = this.bitmap.data[idx + 2];
    
    // Check similarity to each corner color
    let isBg = false;
    for (const corner of corners) {
      const dist = Math.sqrt(
        Math.pow(r - corner.r, 2) +
        Math.pow(g - corner.g, 2) +
        Math.pow(b - corner.b, 2)
      );
      if (dist < threshold) {
        isBg = true;
        break;
      }
    }
    
    if (isBg) {
      this.bitmap.data[idx + 3] = 0; // transparent
    }
  });

  await image.writeAsync(outputPath);
  console.log(`Saved transparent PNG: ${outputPath}`);
}

removeBg().catch(console.error);
