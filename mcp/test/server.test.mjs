import { strict as assert } from 'node:assert'
import { copyFile, link, mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, test } from 'node:test'
import { createSTDIOClient, disconnectSTDIOClient } from 'xmcp'

const ext = 'pptx'
const voorbeeld = `Voorbeeld.${ext}`
const lijst = 'aanvullen lezen lijst maken van_markdown vervangen'.split(' ')
const basis = await mkdtemp(join(tmpdir(), 'kantoor-test-'))
const root = join(basis, 'werkmap')
const buiten = join(basis, `buiten.${ext}`)
const start = async (env = {}) =>
  createSTDIOClient({
    command: process.execPath,
    args: [join(import.meta.dirname, '../start.mjs')],
    cwd: basis,
    env: { ...env },
    onStderrData: () => {},
  })
let server
before(async () => {
  await mkdir(root)
  await copyFile(
    new URL(`../../frontend/public/voorbeeld.${ext}`, import.meta.url),
    join(root, voorbeeld),
  )
  server = await start({ KANTOOR_MAP: root })
})
after(async () => {
  if (server) await disconnectSTDIOClient(server)
  await rm(basis, { recursive: true, force: true })
})
async function roep(naam, args = {}, client = server) {
  return client.client.callTool({ name: `${ext}_${naam}`, arguments: args }, { timeout: 90000 })
}
async function doe(naam, args = {}) {
  const antwoord = await roep(naam, args)
  assert.ok(!antwoord.isError, JSON.stringify(antwoord.content))
  assert.deepEqual(antwoord.structuredContent, JSON.parse(antwoord.content[0].text))
  return antwoord.structuredContent
}
async function weigert(naam, args, client = server) {
  const resultaat = await roep(naam, args, client)
  assert.equal(resultaat.isError, true, 'De server moet ongeldige invoer weigeren')
  assert.ok(!JSON.stringify(resultaat).includes(basis))
}

test('een echte stdio-client ontdekt de juiste gereedschappen en leesrechten', async () => {
  const { tools } = await server.client.listTools()
  assert.deepEqual(tools.map((t) => t.name).sort(), lijst.map((n) => `${ext}_${n}`).sort())
  for (const t of tools) {
    assert.equal(t.annotations.readOnlyHint, t.name.endsWith('_lijst') || t.name.endsWith('_lezen'))
    assert.equal(t.annotations.destructiveHint, false)
    assert.equal(t.annotations.openWorldHint, false)
  }
  const data = await doe('lijst')
  assert.deepEqual(
    data.bestanden.map((b) => b.naam),
    [voorbeeld],
  )
  assert.ok(await doe('lezen', { bestand: voorbeeld }))
})

test('zonder gekozen map en in alleen-lezenmodus worden schrijfacties geweigerd', async () => {
  const geen = await start({ KANTOOR_MAP: '' })
  try {
    await weigert('lijst', {}, geen)
  } finally {
    await disconnectSTDIOClient(geen)
  }
  const lezen = await start({ KANTOOR_MAP: root, KANTOOR_ALLEEN_LEZEN: '1' })
  try {
    assert.equal((await roep('lijst', {}, lezen)).structuredContent.bestanden.length, 1)
    await weigert('maken', maak, lezen)
    await assert.rejects(readFile(join(root, maak.bestand)), { code: 'ENOENT' })
  } finally {
    await disconnectSTDIOClient(lezen)
  }
})

test('beperkt de toegang tot zichtbare losse bestanden in de werkmap', async () => {
  await writeFile(buiten, 'Geen toegang')
  await writeFile(join(root, `stuk.${ext}`), 'geen geldig bestand')
  await writeFile(join(root, 'ander.txt'), 'geen kantoorbestand')
  await mkdir(join(root, `map.${ext}`))
  await symlink(buiten, join(root, `link.${ext}`))
  await link(buiten, join(root, `hard.${ext}`))
  for (const naam of [
    '../buiten.',
    '/tmp/buiten.',
    '..\\buiten.',
    'map/iets.',
    '.geheim.',
    'map.',
    'link.',
    'hard.',
    'stuk.',
  ]) {
    await weigert('lezen', { bestand: naam + ext })
  }
  await weigert('lezen', { bestand: 'ander.txt' })
  await weigert('maken', { ...maak, bestand: `../buiten.${ext}` })
  await weigert('maken', { ...maak, bestand: `link.${ext}` })
  assert.equal(await readFile(buiten, 'utf8'), 'Geen toegang')
  assert.deepEqual(
    (await doe('lijst')).bestanden.map((b) => b.naam).sort(),
    [voorbeeld, `stuk.${ext}`].sort(),
  )
})

test('tegelijk aanmaken overschrijft het bestaande bestand niet', async () => {
  const antwoorden = await Promise.all([roep('maken', maak), roep('maken', maak)])
  assert.equal(antwoorden.filter((r) => !r.isError).length, 1)
  const inhoud = await readFile(join(root, maak.bestand))
  assert.ok(inhoud.length > 500)
  await weigert('maken', maak)
  assert.deepEqual(await readFile(join(root, maak.bestand)), inhoud)
})

const maak = {
  bestand: 'Plan.pptx',
  dias: [
    { titel: 'Start', tekst: 'Fase 1', notities: 'Noem fase 1.' },
    { titel: 'Einde', tekst: 'Fase 1' },
  ],
}

test('voegt dia’s toe en vervangt tekst alleen op de gekozen dia', async () => {
  const bron = maak.bestand
  const bytes = await readFile(join(root, bron))
  const deel = await doe('lezen', { bestand: bron, aantal: 1 })
  assert.equal(deel.volgende, 2)
  const uitvoer = 'Nieuw.pptx'
  await doe('vervangen', { bron, uitvoer, dia: 1, zoek: 'Fase 1', vervang: 'Fase 2' })
  await doe('aanvullen', {
    bron: uitvoer,
    uitvoer: 'Eind.pptx',
    dias: [{ titel: 'Vragen', tekst: 'Laat het ons weten.' }],
  })
  const kopie = await doe('lezen', { bestand: 'Eind.pptx' })
  assert.equal(kopie.totaal, 3)
  assert.match(kopie.dias[0].tekst, /Fase 2/)
  assert.equal(kopie.dias[0].notities, 'Noem fase 1.')
  assert.match(kopie.dias[1].tekst, /Fase 1/)
  assert.match(kopie.dias[2].tekst, /Vragen/)
  await weigert('vervangen', { bron, uitvoer: 'Niets.pptx', dia: 7, zoek: 'Fase', vervang: 'Stap' })
  assert.deepEqual(await readFile(join(root, bron)), bytes)
})

test('tekst omzetten met het native programma of dezelfde TypeScript-bron', async () => {
  const bron =
    '# Buurtmarkt\n- Welkom in het café\n- Prijs € 12,50\n## Programma\nIedereen is welkom.\n'
  const bestand = `Buurtmarkt.${ext}`
  const info = await doe('van_markdown', { bron, bestand })
  const bin = new URL(
    `../scriptc/dist/kantoor-${ext}${process.platform === 'win32' ? '.exe' : ''}`,
    import.meta.url,
  )
  const { existsSync } = await import('node:fs')
  assert.equal(info.omzetter, existsSync(bin) ? 'scriptc' : 'TypeScript')
  const { omzetten } = await import('../scriptc/omzetten.ts')
  assert.deepEqual(await readFile(join(root, bestand)), Buffer.from(omzetten(bron)))
  const tekst = JSON.stringify(await doe('lezen', { bestand }))
  assert.match(tekst, /Buurtmarkt/)
  assert.match(tekst, /12,50/)
  await weigert('van_markdown', { bron, bestand })
  await weigert('van_markdown', { bron: 'Geen kop', bestand: 'Fout.pptx' })
  await assert.rejects(readFile(join(root, 'Fout.pptx')), { code: 'ENOENT' })
  const alleen = await start({ KANTOOR_MAP: root, KANTOOR_ALLEEN_LEZEN: '1' })
  try {
    await weigert('van_markdown', { bron, bestand: 'Geen.pptx' }, alleen)
  } finally {
    await disconnectSTDIOClient(alleen)
  }
})
