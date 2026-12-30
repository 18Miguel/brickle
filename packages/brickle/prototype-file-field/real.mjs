import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { writeFileSync } from 'node:fs'
import * as pw from 'playwright'
const [name, what] = process.argv.slice(2)
const fx = import.meta.dirname + '/fixtures', run = promisify(execFile), out = {}
const browser = await pw[name].launch({ headless: what !== 'cancel' })
const context = await browser.newContext(); const p = await context.newPage(); p.setDefaultTimeout(15000)
if (name === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write'])
await p.goto('http://localhost:4632/?mode=native'); await p.waitForFunction(() => window.__p)
const held = () => p.evaluate(() => Array.from(document.getElementById('files').files, (f) => `${f.name} ${f.type} ${f.size}`))
const log = () => p.evaluate(() => { const l = window.__log.map((e) => e.what + ' ' + JSON.stringify(e.files)); window.__log = []; return l })
await p.setInputFiles('#files', fx + '/a.txt'); await p.setInputFiles('#files', fx + '/b.txt'); await log()
try {
  if (what === 'cancel') for (const id of ['#files', '#folder-button']) {
    const watcher = run('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', 'cancel.ps1', name])
    await p.click(id, { noWaitAfter: true, position: { x: 20, y: 15 } }); const { stdout } = await watcher
    await p.waitForTimeout(800); out[id] = { dialog: stdout.trim(), log: await log(), input: await held() }
  }
  if (what === 'paste') {
    await p.evaluate(() => { const b = document.createElement('button'); b.id = 'copy'; b.textContent = 'copy'; document.body.prepend(b)
      b.onclick = () => { const c = document.createElement('canvas'); c.width = c.height = 20; c.getContext('2d').fillRect(0, 0, 9, 9)
        const blob = new Promise((ok) => c.toBlob(ok)); navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]).then(() => (window.copied = 'ok'), (e) => (window.copied = String(e))) } })
    await p.click('#copy'); await p.waitForFunction(() => window.copied); out.copied = await p.evaluate(() => window.copied)
    await p.focus('#folder-button'); await p.keyboard.press('Control+V'); await p.waitForTimeout(500)
    out.paste = { log: await log(), input: await held() }
    await p.focus('#send'); await p.keyboard.press('Control+V'); await p.waitForTimeout(300); out.focusOutside = { log: await log() }
  }
} catch (e) { out.failed = String(e).split('\n')[0] }
await browser.close(); console.log(name, what, JSON.stringify(out, null, 1)); writeFileSync(`out/${name}-${what}.json`, JSON.stringify(out, null, 1))
