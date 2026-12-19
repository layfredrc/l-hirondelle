// Illustrations sources (sources/img, du WebP malgré l'extension .jpeg)
// -> public/assets/<nom CLAUDE.md>.webp, rognées au contenu et redimensionnées.
// Usage : node scripts/prepare-assets.mjs
import sharp from 'sharp'

const SRC = 'sources/img'
const OUT = 'public/assets'

const assets = [
  { from: 'epice', to: 'piments-hunan', size: 1400 },
  { from: 'bol_porc', to: 'yi-wan-xiang', size: 1400 },
  { from: 'bol_poisson', to: 'shui-zhu-yu', size: 1200 },
  { from: 'bol_porc_croustillant', to: 'mei-cai-kou-rou', size: 1200 },
  { from: 'poulet_croustillant', to: 'poulet-croustillant', size: 1200 },
  { from: 'marmite', to: 'bar-marmite', size: 1200 },
  { from: 'the', to: 'theiere', size: 1000 },
  { from: 'map', to: 'plan-bordeaux', size: 1800 },
]

/**
 * Blanc -> transparent (« color to alpha ») : a = 255 - min(r,g,b), couleur dé-mélangée du blanc.
 * Sous multiply le rendu est identique à l'image opaque (bg·c) ; sans blend (iOS Safari : le papier fixe
 * est dans un autre calque, le multiply n'y voit que du vide) le blanc disparaît quand même.
 */
const whiteToAlpha = (data) => {
  for (let i = 0; i < data.length; i += 4) {
    // < 8 : grain du papier de l'aquarelle (invisible sur la glaçure, et le dé-mélanger en ferait du bruit coloré)
    const d = 255 - Math.min(data[i], data[i + 1], data[i + 2])
    const a = d < 8 ? 0 : d
    for (let c = 0; c < 3; c++) data[i + c] = a ? Math.round(255 - ((255 - data[i + c]) * 255) / a) : 0
    data[i + 3] = a
  }
  return data
}

for (const { from, to, size } of assets) {
  // trim : le blanc autour disparaît de toute façon, autant ne pas le servir
  const trimmed = await sharp(`${SRC}/${from}.jpeg`).trim({ background: '#ffffff', threshold: 12 }).toBuffer()
  const { data, info: raw } = await sharp(trimmed)
    .resize(size, size, { fit: 'inside', withoutEnlargement: true })
    .removeAlpha()
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  const info = await sharp(whiteToAlpha(data), { raw })
    .webp({ quality: 80, alphaQuality: 40 }) // alpha : le gros du poids (texture du lavis) ; 40 reste fidèle à l'œil
    .toFile(`${OUT}/${to}.webp`)
  console.log(`${to}.webp ${info.width}x${info.height} ${(info.size / 1024).toFixed(0)} Ko`)
}

// Acte 4 : sceau et piment sont déjà détourés dans la source (canal alpha) -> PNG transparent rogné.
const cutouts = [
  { from: 'sceau-secret', to: 'sceau-secret', size: 480 },
  { from: 'piment', to: 'piment-icone', size: 160 },
]

for (const { from, to, size } of cutouts) {
  const trimmed = await sharp(`${SRC}/${from}.jpeg`).trim({ threshold: 1 }).toBuffer()
  const info = await sharp(trimmed)
    .resize(size, size, { fit: 'inside', withoutEnlargement: true })
    .png({ compressionLevel: 9 })
    .toFile(`${OUT}/${to}.png`)
  console.log(`${to}.png ${info.width}x${info.height} ${(info.size / 1024).toFixed(0)} Ko`)
}

// Fond « lointain » (montagnes et nuages de la première image du vol) : sources déjà en alpha.
// On efface la poussière d'alpha faible (points épars dans le ciel) puis on rogne au contenu.
// duotone : les montagnes repeintes en bleu de la devanture (#2238A8) sur blanc, comme sur une porcelaine qinghua
const landscape = [
  { from: 'montagne', to: 'lointain-montagnes', size: 2200, duotone: [0x22, 0x38, 0xa8] },
  { from: 'nuages', to: 'lointain-nuages', size: 1600 },
]

for (const { from, to, size, duotone } of landscape) {
  const { data, info: raw } = await sharp(`${SRC}/${from}.jpeg`).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 40) data[i + 3] = 0
    if (!duotone) continue
    const lum = (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255
    for (let c = 0; c < 3; c++) data[i + c] = Math.round(duotone[c] + (255 - duotone[c]) * lum)
  }
  const cleaned = await sharp(data, { raw }).png().toBuffer()
  const trimmed = await sharp(cleaned).trim({ threshold: 1 }).toBuffer()
  const info = await sharp(trimmed)
    .resize(size, size, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 78, alphaQuality: 80 })
    .toFile(`${OUT}/${to}.webp`)
  console.log(`${to}.webp ${info.width}x${info.height} ${(info.size / 1024).toFixed(0)} Ko`)
}
