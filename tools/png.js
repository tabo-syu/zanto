// write a Pix (ABGR uint32) to png via sharp. alpha codes (245/250) are made opaque for viewing
const sharp = require('sharp');
module.exports = async (p, file, scale = 1, bg = [24, 18, 38]) => {
  const b = Buffer.alloc(p.w * p.h * 3);
  for (let i = 0; i < p.w * p.h; i++) {
    const c = p.d[i],
      a = c >>> 24;
    if (a > 100) {
      b[i * 3] = c & 255;
      b[i * 3 + 1] = (c >> 8) & 255;
      b[i * 3 + 2] = (c >> 16) & 255;
    } else {
      b[i * 3] = bg[0];
      b[i * 3 + 1] = bg[1];
      b[i * 3 + 2] = bg[2];
    }
  }
  await sharp(b, { raw: { width: p.w, height: p.h, channels: 3 } })
    .resize(p.w * scale, p.h * scale, { kernel: 'nearest' })
    .png()
    .toFile(file);
};
