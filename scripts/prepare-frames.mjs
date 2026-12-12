// Convertit les JPEG extraits (scripts/extract-frames.swift) en séquences WebP pour le Hero.
// Usage : node scripts/prepare-frames.mjs <rawDir>
// Étalonne le papier crème de la vidéo (~rgb 244,242,229) vers le blanc pur,
// pour que mix-blend-multiply le fasse disparaître sur #F4EFE6.
import { mkdir, readdir, rm } from 'node:fs/promises'
import { join } from 'node:path'
import sharp from 'sharp'

const rawDir = process.argv[2]
if (!rawDir) throw new Error('usage: node scripts/prepare-frames.mjs <rawDir>')

const PAPER = [244, 242, 229]
const gain = PAPER.map((c) => 255 / c)
const targets = [
  { dir: 'public/frames/desktop', width: 1280, quality: 80, step: 1 },
  { dir: 'public/frames/mobile', width: 1024, quality: 72, step: 2 },
]

const files = (await readdir(rawDir)).filter((f) => f.endsWith('.jpg')).sort()
for (const t of targets) {
  await rm(t.dir, { recursive: true, force: true })
  await mkdir(t.dir, { recursive: true })
  const picked = files.filter((_, i) => i % t.step === 0)
  await Promise.all(
    picked.map((f, i) =>
      sharp(join(rawDir, f))
        .resize(t.width)
        .linear(gain, [0, 0, 0])
        .webp({ quality: t.quality })
        .toFile(join(t.dir, `frame_${String(i + 1).padStart(3, '0')}.webp`)),
    ),
  )
  console.log(`${picked.length} frames → ${t.dir}`)
}
