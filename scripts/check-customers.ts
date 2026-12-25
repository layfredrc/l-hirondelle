// node --experimental-strip-types scripts/check-customers.ts
import assert from 'node:assert/strict'
import { decode, FileError, openFile, parseCsv, readPhone, readSheet, toContacts, toCsv, toExcel } from '../src/lib/customerFile.ts'
import { customerKey } from '../src/lib/customers.ts'

const people = (rows: Parameters<typeof readSheet>[0]) => {
  const sheet = readSheet(rows)
  const { contacts, skipped } = toContacts(sheet, sheet.columns)
  return { list: [...contacts.values()], skipped }
}

// CSV : séparateurs, guillemets, retours à la ligne, encodage d'Excel
assert.deepEqual(parseCsv('\ufeffNom;Note\r\n"Petit; Jean";"dit ""Jeannot""\nà vie"\r\n'), [['Nom', 'Note'], ['Petit; Jean', 'dit "Jeannot"\nà vie']])
assert.deepEqual(parseCsv('a,b\n1,\n'), [['a', 'b'], ['1', '']])
assert.deepEqual(parseCsv('sep=;\r\na;b,c'), [['a', 'b,c']])
assert.equal(decode(new Uint8Array([0x5a, 0x6f, 0xe9])), 'Zoé')
assert.equal(decode(new TextEncoder().encode('Zoé')), 'Zoé')

// téléphones abîmés par un tableur
assert.deepEqual(['06 39 98 00 01', 639980001, 33639980001, "'+33 6 39 98 00 01", 'Tél. 06.39.98.00.01', '06 39 98 00 01 / 05 00', '12', null, '(+33) 6 39 98 00 01'].map(readPhone),
  ['06 39 98 00 01', '0639980001', '+33639980001', '+33639980001', '06.39.98.00.01', '06 39 98 00 01', '', '', '+33639980001'])
assert.equal(new Set(['06 39 98 00 01', 639980001, 33639980001, '(+33) 6 39 98 00 01'].map((p) => customerKey(readPhone(p), ''))).size, 1)

// titre au-dessus du tableau, colonnes reconnues, doublon fusionné, ligne sans coordonnées signalée
assert.deepEqual(people([['Fichier clients'], ['NOM', 'Prénom', 'Ville', 'Tél. portable', 'Adresse e-mail', 'Commentaires'], ['Essai', 'Zoé', 'Bordeaux', 639980001, '', 'Habituée'], ['Sans', 'Contact', '', '', 'pas une adresse', ''], [], ['Essai', '', '', '+33 6 39 98 00 01', 'zoe@exemple.fr', '']]), {
  list: [{ name: 'Essai', phone: '+33639980001', email: 'zoe@exemple.fr', note: 'Habituée' }], skipped: [4] })
// sans titres : reconnu au contenu
assert.deepEqual(people([['Jean Essai', 'jean@exemple.fr', '0639980002'], ['Ana Essai', '', '0639980003']]).list.map((c) => [c.name, c.phone, c.email]), [['Jean Essai', '0639980002', 'jean@exemple.fr'], ['Ana Essai', '0639980003', '']])
assert.throws(() => readSheet([['Nom', 'Téléphone']]), FileError)
assert.throws(() => readSheet([]), FileError)

// export puis import : rien ne se perd, et une formule tapée par un visiteur reste du texte
const table = [['Nom', 'Téléphone', 'E-mail', 'Note', 'Commandes'], ['=HYPERLINK("x")', '+33 6 39 98 00 04', 'a@exemple.fr', 'Près; de la "vitre"', 3], ['Zoé 王', '06 39 98 00 05', '', '', 12.5]]
const csv = toCsv(table)
assert.ok(csv.includes(`"'=HYPERLINK(""x"")"`) && csv.includes(`;'+33 6`) && csv.includes('12,5'))
const expected = [{ name: '=HYPERLINK("x")', phone: '+33639980004', email: 'a@exemple.fr', note: 'Près; de la "vitre"' }, { name: 'Zoé 王', phone: '06 39 98 00 05', email: '', note: '' }]
for (const file of [new File([csv], 'clients.csv'), new File([await toExcel(table)], 'clients.xlsx')]) {
  const sheet = await openFile(file)
  assert.deepEqual([...toContacts(sheet, sheet.columns).contacts.values()], expected, file.name)
}
const refused = async (file: File) => openFile(file).then(() => '', (e: unknown) => (e instanceof FileError ? e.problem : 'autre'))
assert.deepEqual([await refused(new File(['x'], 'a.xls')), await refused(new File(['x'], 'a.xlsx')), await refused(new File([''], 'a.csv'))], ['type', 'unreadable', 'empty'])
console.log('clients OK')
