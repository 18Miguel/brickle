// PROTOTYPE for brickle#32. `node server.mjs --lan` also listens on the local network, for phones.
import { createServer } from 'node:http'
import { networkInterfaces } from 'node:os'
import { pathToFileURL, fileURLToPath } from 'node:url'
import { build } from 'esbuild'
const here = fileURLToPath(new URL('.', import.meta.url))
const shared = { absWorkingDir: here, bundle: true, jsx: 'automatic', define: { 'process.env.NODE_ENV': '"development"' } }
const client = (await build({ ...shared, entryPoints: ['client.jsx'], write: false, format: 'iife' })).outputFiles[0].text
await build({ ...shared, entryPoints: ['app.jsx'], outfile: 'out/app.mjs', format: 'esm', platform: 'node', packages: 'external' })
const { App } = await import(pathToFileURL(here + 'out/app.mjs'))
const { renderToString } = await import('react-dom/server')
const { createElement } = await import('react')
const css = 'body{font:16px system-ui;margin:16px}#field{border:2px dashed;padding:12px;margin-bottom:12px}button,input{min-height:44px;font:inherit}pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#eee;padding:8px}'
const port = Number(process.env.PORT ?? 4632)
const lan = process.argv.includes('--lan')
createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost')
  if (url.pathname === '/client.js') return res.setHeader('content-type', 'text/javascript').end(client)
  if (url.pathname === '/submit' && req.method === 'POST') {
    const chunks = []
    for await (const c of req) chunks.push(c)
    const raw = Buffer.concat(chunks)
    const files = [...raw.toString('latin1').matchAll(/filename="([^"]*)"/g)].map((m) => Buffer.from(m[1], 'latin1').toString())
    const data = await new Response(raw, { headers: { 'content-type': req.headers['content-type'] } }).formData()
    const sizes = data.getAll('files').map((f) => f.size)
    return res.setHeader('content-type', 'application/json').end(JSON.stringify({ filenames: files, sizes }))
  }
  if (url.pathname !== '/') return res.writeHead(404).end()
  const mode = ['action', 'transition'].find((m) => m === url.searchParams.get('mode')) ?? 'native'
  const html = renderToString(createElement(App, { mode }))
  res.setHeader('content-type', 'text/html; charset=utf-8').end(`<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>PROTOTYPE</title><style>${css}</style><div id="root">${html}</div><script src="/client.js"></script></html>`)
}).listen(port, lan ? '0.0.0.0' : '127.0.0.1', () => {
  console.log(`http://localhost:${port}`)
  if (lan) for (const a of Object.values(networkInterfaces()).flat()) if (a.family === 'IPv4' && !a.internal) console.log(`http://${a.address}:${port}`)
})
