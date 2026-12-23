// Écrit docs/traduction-zh.md : chaque texte français en face de sa traduction, à faire relire par Jing & Chen.
// node --experimental-strip-types scripts/export-traduction.ts
import { writeFileSync } from 'node:fs'
import * as fr from '../src/data/content.fr.ts'
import * as zh from '../src/data/content.zh.ts'

const rows: string[] = []
const missing: string[] = []
const seen = new Set<string>()
const cell = (text: string) => text.replaceAll('\u2060', '').replaceAll('|', '\\|')

function walk(a: unknown, b: unknown, path: string) {
  if (typeof a === 'string') {
    // identique (adresse, liens, nom français des plats) : rien à relire
    if (a === b) return
    if (!b) return void missing.push(`${path} : ${a}`)
    const row = `| ${cell(a)} | ${cell(String(b))} |`
    if (/^(\/|#|https?:)/.test(a) || seen.has(row)) return
    seen.add(row)
    rows.push(row)
  } else if (a && typeof a === 'object') {
    for (const key of Object.keys(a)) walk((a as Record<string, unknown>)[key], (b as Record<string, unknown> | undefined)?.[key], `${path}.${key}`)
  }
}

for (const key of Object.keys(fr)) {
  if (key === 'DIRECTIONS_HREF') continue
  const before = rows.length
  walk(fr[key as keyof typeof fr], zh[key as keyof typeof zh], key)
  if (rows.length > before) rows.splice(before, 0, `\n## ${key}\n`, '| Français | 中文 |', '|---|---|')
}

const head = `# Traduction chinoise, à relire par Jing & Chen

Généré par \`scripts/export-traduction.ts\` : corriger \`src/data/content.zh.ts\`, pas ce fichier.
`
const todo = missing.length ? `\n## Sans traduction\n\n${missing.map((m) => `- ${m}`).join('\n')}\n` : ''
writeFileSync('docs/traduction-zh.md', `${head}${todo}${rows.join('\n')}\n`)
console.log(`${seen.size} textes, ${missing.length} sans traduction`)
missing.forEach((m) => console.log('  ', m))
