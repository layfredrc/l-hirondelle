// Encode l'intro de l'Acte 1 depuis sources/video/video.mp4 (requiert ffmpeg : brew install ffmpeg).
// Usage : node scripts/prepare-intro.mjs
// - public/intro/vol.mp4 : accélérée ×2 (10 s → 5 s, 48 i/s, toutes les images gardées), sans son, lecture progressive
// - public/intro/hero.webp : dernière image, visuel fixe du hero (atterrissage, mouvement réduit)
// colorlevels remonte le papier de la vidéo (~rgb 252) au blanc pur, pour que mix-blend-multiply le fasse disparaître.
import { execFileSync } from 'node:child_process'
import { mkdir } from 'node:fs/promises'
import sharp from 'sharp'

const SRC = 'sources/video/video.mp4'
const LEVELS = 'colorlevels=rimax=0.988:gimax=0.988:bimax=0.988'
const ffmpeg = (...args) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args])

await mkdir('public/intro', { recursive: true })
ffmpeg(
  '-i', SRC, '-an',
  '-vf', `setpts=PTS/2,${LEVELS},format=yuv420p`, '-r', '48',
  '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-crf', '25', '-movflags', '+faststart',
  'public/intro/vol.mp4',
)
const last = ffmpeg('-sseof', '-0.1', '-i', SRC, '-vf', LEVELS, '-update', '1', '-frames:v', '1', '-f', 'image2pipe', '-c:v', 'png', '-')
await sharp(last).webp({ quality: 85 }).toFile('public/intro/hero.webp')
console.log('public/intro/vol.mp4 + public/intro/hero.webp')
