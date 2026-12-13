// Tache d'encre (alpha) servant de mask-image aux révélations de l'Acte 3.
// Générée une fois : agrandir un PNG coûte bien moins qu'un feTurbulence recalculé à chaque frame.
// Usage : node scripts/make-ink-blot.mjs
import sharp from 'sharp'

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512">
  <defs>
    <filter id="bleed" x="-30%" y="-30%" width="160%" height="160%">
      <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="4" seed="11"/>
      <feDisplacementMap in="SourceGraphic" scale="110" xChannelSelector="R" yChannelSelector="G"/>
      <feGaussianBlur stdDeviation="1.5"/>
    </filter>
    <radialGradient id="soft">
      <stop offset="0.6" stop-color="#fff"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <circle cx="256" cy="256" r="160" fill="url(#soft)" filter="url(#bleed)"/>
</svg>`

const info = await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile('public/assets/ink-blot.png')
console.log(`ink-blot.png ${info.width}x${info.height} ${(info.size / 1024).toFixed(0)} Ko`)
