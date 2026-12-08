const Jimp = require('jimp');
const path = require('path');

const inputPath = path.join(__dirname, '..', 'images', 'logo.png');
const out32  = path.join(__dirname, '..', 'images', 'favicon-32.png');
const out192 = path.join(__dirname, '..', 'images', 'favicon-192.png');
const outFav = path.join(__dirname, '..', 'favicon.png');   // root-level, picked up automatically

async function run() {
  const img = await Jimp.read(inputPath);

  // 32×32 for <link rel="icon">
  const f32 = img.clone().resize(32, 32, Jimp.RESIZE_LANCZOS3);
  await f32.writeAsync(out32);
  console.log('Wrote', out32);

  // 192×192 for apple-touch / android
  const f192 = img.clone().resize(192, 192, Jimp.RESIZE_LANCZOS3);
  await f192.writeAsync(out192);
  console.log('Wrote', out192);

  // Root-level favicon.png (most browsers accept PNG)
  const fav = img.clone().resize(64, 64, Jimp.RESIZE_LANCZOS3);
  await fav.writeAsync(outFav);
  console.log('Wrote', outFav);
}

run().catch(console.error);
