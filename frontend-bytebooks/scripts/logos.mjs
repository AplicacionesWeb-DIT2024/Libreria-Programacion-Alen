import sharp from 'sharp';

const original = 'public/logo.png';

await sharp(original).resize(48, 48).webp({ quality: 85 }).toFile('public/logo-48.webp');

await sharp(original).resize(96, 96).webp({ quality: 85 }).toFile('public/logo-96.webp');
await sharp(original).resize(144, 144).webp({ quality: 85 }).toFile('public/logo-144.webp');

await sharp(original).resize(128, 128).png({ compressionLevel: 9 }).toFile('public/logo-128.png');

await sharp(original).resize(192, 192).png({ compressionLevel: 9 }).toFile('public/logo-192.png');
await sharp(original).resize(512, 512).png({ compressionLevel: 9 }).toFile('public/logo-512.png');

console.log('Logos generados en public/');