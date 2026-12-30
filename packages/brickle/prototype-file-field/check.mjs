import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import * as pw from 'playwright'
const name = process.argv[2]
const root = import.meta.dirname
const fx = root + '/fixtures'
function writeFixtures() {
  mkdirSync(fx + '/folder/sub', { recursive: true })
  const put = (n, t) => existsSync(fx + '/' + n) || writeFileSync(fx + '/' + n, t)
  put('a.txt', 'a\n'); put('b.txt', 'bb\n'); put('folder/same.txt', '1\n'); put('folder/sub/same.txt', '22\n')
  for (let i = 1; i <= 148; i++) put(`folder/f${i}.txt`, i + '\n')
}
writeFixtures()
const base = 'http://localhost:4632'
const browser = await pw[name].launch()
const out = { browser: name + ' ' + browser.version() }
const errors = []
async function open(query, options) {
  const context = await browser.newContext(options)
  const page = await context.newPage()
  page.setDefaultTimeout(8000)
  page.on('pageerror', (e) => errors.push(String(e)))
  await page.goto(base + query)
  if (!query.includes('hold') && options?.javaScriptEnabled !== false) await page.waitForFunction(() => window.__p)
  return page
}
const held = (p) => p.evaluate(() => Array.from(document.getElementById('files').files, (f) => f.webkitRelativePath || f.name))
const logOf = (p) => p.evaluate(() => { const l = (window.__log ?? []).map((e) => `${e.what} ${JSON.stringify(e.files).slice(0, 160)}`); window.__log = []; return l })
const valid = (p) => p.evaluate(() => document.getElementById('files').checkValidity())
async function step(title, run) { try { out[title] = await run() } catch (e) { out[title] = 'FAILED ' + String(e).split('\n')[0] } }

const p = await open('/?mode=native')
await logOf(p)
await step('pick a, then b', async () => {
  await p.setInputFiles('#files', fx + '/a.txt'); const first = await logOf(p)
  await p.setInputFiles('#files', fx + '/b.txt'); return { first, second: await logOf(p), input: await held(p), valid: await valid(p) }
})
await step('pick duplicate a', async () => { await p.setInputFiles('#files', fx + '/a.txt'); return { log: await logOf(p), input: await held(p) } })
await step('empty pick (old-style cancel)', async () => { await p.setInputFiles('#files', []); return { log: await logOf(p), input: await held(p) } })
await step('input text', async () => { await p.locator('#files').screenshot({ path: `${root}/out/${name}-text.png` }); return 'screenshot' })
await step('FormData via fetch', async () => { await p.click('#send'); await p.waitForFunction(() => document.getElementById('echo').textContent); return p.textContent('#echo') })
await step('remove one', async () => { await p.click('#remove'); return { log: await logOf(p), input: await held(p) } })
await step('remove all', async () => { await p.click('#remove'); return { log: await logOf(p), input: await held(p), valid: await valid(p) } })
await step('synthetic drop + paste', async () => {
  await p.evaluate(() => {
    const field = document.getElementById('field')
    const make = (n) => { const d = new DataTransfer(); d.items.add(new File(['x'], n)); return d }
    field.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: make('dropped.txt') }))
  })
  await p.waitForTimeout(100)
  await p.evaluate(() => {
    const d = new DataTransfer(); d.items.add(new File(['x'], 'pasted.png', { type: 'image/png' }))
    const e = new ClipboardEvent('paste', { bubbles: true, cancelable: true }); Object.defineProperty(e, 'clipboardData', { value: d }); document.getElementById('field').dispatchEvent(e)
  })
  await p.waitForTimeout(100)
  return { log: await logOf(p), input: await held(p) }
})
await step('reset', async () => { await p.click('#do-reset'); await p.waitForTimeout(50); return { log: await logOf(p), input: await held(p), shown: await p.textContent('#state') } })
await step('folder picker', async () => {
  await p.setInputFiles('#folder', fx + '/folder'); await p.waitForTimeout(200)
  const input = await held(p); await p.click('#send'); await p.waitForFunction(() => document.getElementById('echo').textContent.includes('sub'))
  .catch(() => {})
  return { count: input.length, sample: input.filter((n) => /same/.test(n)), sent: (await p.textContent('#echo')).match(/[^"]*same[^"]*/g) }
})
await step('native submit (navigates)', async () => {
  const q = await open('/?mode=native')
  await q.setInputFiles('#files', fx + '/a.txt'); await q.setInputFiles('#files', fx + '/b.txt')
  await Promise.all([q.waitForURL('**/submit'), q.click('#do-submit')]); const text = await q.textContent('body')
  await q.goBack(); await q.waitForFunction(() => window.__p); await q.waitForTimeout(200); return { text, afterBack: await held(q), shown: await q.textContent('#state') }
})
await step('React action', async () => {
  const q = await open('/?mode=action'); await q.setInputFiles('#files', fx + '/a.txt'); await q.setInputFiles('#files', fx + '/b.txt'); await logOf(q)
  await q.click('#do-submit'); await q.waitForFunction(() => document.getElementById('echo').textContent); await q.waitForTimeout(100)
  return { result: await q.textContent('#echo'), log: await logOf(q), input: await held(q) }
})
await step('React action without reset', async () => {
  const q = await open('/?mode=transition'); await q.setInputFiles('#files', fx + '/a.txt')
  await q.click('#do-submit'); await q.waitForFunction(() => document.getElementById('echo').textContent); await q.waitForTimeout(100)
  return { result: await q.textContent('#echo'), input: await held(q) }
})
await step('folder with copied files', async () => {
  const q = await open('/?mode=native&flat'); await q.setInputFiles('#folder', fx + '/folder'); await q.waitForTimeout(300)
  await q.click('#send'); await q.waitForFunction(() => document.getElementById('echo').textContent)
  const { filenames, sizes } = JSON.parse(await q.textContent('#echo')); return { count: filenames.length, same: filenames.map((n, i) => n + ':' + sizes[i]).filter((n) => /same/.test(n)), anyPath: filenames.some((n) => n.includes('/')) }
})
await step('reload', async () => {
  const q = await open('/?mode=native'); await q.setInputFiles('#files', fx + '/a.txt'); await q.reload(); await q.waitForFunction(() => window.__p); await q.waitForTimeout(200)
  return { input: await held(q), shown: await q.textContent('#state') }
})
await step('file identity after writing', async () => {
  const q = await open('/?mode=native')
  return q.evaluate(() => { const f = new File(['x'], 'x'); window.__p.commit([f]); return { sameObject: window.__p.input.files[0] === f } })
})
await step('chosen before hydration', async () => {
  const q = await open('/?mode=native&hold=1'); await q.setInputFiles('#files', fx + '/a.txt')
  await q.evaluate(() => window.hydrate()); await q.waitForFunction(() => window.__p); await q.waitForTimeout(100)
  const log = await logOf(q); await q.setInputFiles('#files', fx + '/b.txt')
  return { log, afterAdding: await held(q), recoverable: await q.evaluate(() => window.__errors ?? []) }
})
await step('no JavaScript', async () => {
  const q = await open('/?mode=native', { javaScriptEnabled: false }); await q.setInputFiles('#files', [fx + '/a.txt', fx + '/b.txt'])
  await Promise.all([q.waitForURL('**/submit'), q.click('#do-submit')]); return q.textContent('body')
})
if (name === 'chromium') {
  const drop = async (q, selector, files) => {
    const cdp = await q.context().newCDPSession(q); const b = await q.locator(selector).boundingBox()
    const at = { x: b.x + 20, y: b.y + b.height / 2, data: { items: [], files, dragOperationsMask: 1 } }
    for (const type of ['dragEnter', 'dragOver', 'drop']) await cdp.send('Input.dispatchDragEvent', { type, ...at })
    await q.waitForTimeout(500)
  }
  await step('real drop: file + folder of 150', async () => {
    const q = await open('/?mode=native'); await logOf(q); await drop(q, '#field', [fx + '/a.txt', fx + '/folder'].map((f) => f.replaceAll('/', '\\')))
    const input = await held(q); const log = await logOf(q)
    return { count: input.length, same: input.filter((n) => /same/.test(n)), events: log.map((l) => l.split(' [')[0]) }
  })
  await step('real drop on the input itself', async () => {
    const q = await open('/?mode=native'); await logOf(q); await drop(q, '#files', [(fx + '/a.txt').replaceAll('/', '\\')]); return { input: await held(q), log: await logOf(q) }
  })
}
out.pageErrors = errors
mkdirSync(root + '/out', { recursive: true })
writeFileSync(`${root}/out/${name}.json`, JSON.stringify(out, null, 1))
await browser.close()
