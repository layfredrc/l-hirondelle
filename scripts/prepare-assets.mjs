// Illustrations sources (public/assets/img, du WebP malgré l'extension .jpeg)
// -> public/assets/<nom CLAUDE.md>.webp, rognées au contenu et redimensionnées.
// Usage : node scripts/prepare-assets.mjs
// Les PNG détourés de l'Acte 4 (sceau-secret, piment-icone) ne sont pas encore générés ici.
import sharp from 'sharp'

const SRC = 'public/assets/img'
const OUT = 'public/assets'

const assets = [
  { from: 'epice', to: 'piments-hunan', size: 1400 },
  { from: 'bol_porc_croustillant', to: 'yi-wan-xiang', size: 1400 },
  { from: 'bol_poisson', to: 'shui-zhu-yu', size: 1200 },
  { from: 'bol_porc', to: 'mei-cai-kou-rou', size: 1200 },
  { from: 'poulet_croustillant', to: 'poulet-croustillant', size: 1200 },
  { from: 'marmite', to: 'bar-marmite', size: 1200 },
  { from: 'the', to: 'theiere', size: 1000 },
  { from: 'map', to: 'plan-bordeaux', size: 1800 },
]

for (const { from, to, size } of assets) {
  // trim : le blanc autour disparaît de toute façon en multiply, autant ne pas le servir
  const trimmed = await sharp(`${SRC}/${from}.jpeg`).trim({ background: '#ffffff', threshold: 12 }).toBuffer()
  const info = await sharp(trimmed)
    .resize(size, size, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 82 })
    .toFile(`${OUT}/${to}.webp`)
  console.log(`${to}.webp ${info.width}x${info.height} ${(info.size / 1024).toFixed(0)} Ko`)
}
