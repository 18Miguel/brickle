// PROTOTYPE for brickle#32. Throwaway: do not merge.
import { startTransition, useActionState, useEffect, useRef, useState } from 'react'

const names = (list) => Array.from(list ?? [], (f) => f.webkitRelativePath || f.name)
const key = (f) => [f.webkitRelativePath || f.path || '', f.name, f.size, f.lastModified].join('|')
const isSame = (a, b) => a.length === b.length && a.every((f, i) => f === b[i])

async function readEntry(entry) {
  if (entry.isFile) return [await new Promise((ok, no) => entry.file(ok, no))]
  const reader = entry.createReader()
  const out = []
  for (;;) {
    const batch = await new Promise((ok, no) => reader.readEntries(ok, no))
    if (batch.length === 0) return out
    for (const child of batch) out.push(...(await readEntry(child)))
  }
}

export function App({ mode }) {
  const input = useRef(null)
  const folder = useRef(null)
  const held = useRef([])
  const [log, setLog] = useState([])
  const [shown, setShown] = useState([])
  const [echo, setEcho] = useState('')
  const [agent, setAgent] = useState('')
  const [support, setSupport] = useState('?')
  const [result, action] = useActionState(async (_previous, data) => {
    await new Promise((r) => setTimeout(r, 200))
    return 'validation error; action received ' + JSON.stringify(names(data.getAll('files')))
  }, '')

  const say = (what, list) => {
    const entry = { what, files: names(list) }
    ;(window.__log ??= []).push(entry)
    setLog((l) => [...l, entry])
  }
  const sync = () => {
    held.current = [...input.current.files]
    setShown(names(held.current))
  }
  const write = (files) => {
    const transfer = new DataTransfer()
    for (const f of files) transfer.items.add(f)
    input.current.files = transfer.files
    held.current = [...input.current.files]
    setShown(names(held.current))
  }
  const merge = (added) => {
    const seen = new Set(held.current.map(key))
    return [...held.current, ...[...added].filter((f) => !seen.has(key(f)) && seen.add(key(f)))]
  }
  const commit = (files) => {
    write(files)
    input.current.dispatchEvent(new Event('input', { bubbles: true }))
    input.current.dispatchEvent(new Event('change', { bubbles: true }))
  }
  const adopt = (event) => {
    if (event.target !== input.current) return
    const picked = [...input.current.files]
    if (!isSame(picked, held.current)) write(merge(picked))
  }

  useEffect(() => {
    sync()
    say('hydrated', input.current.files)
    setAgent(navigator.userAgent + '\n')
    setSupport(String('webkitdirectory' in input.current))
    const form = input.current.form
    const onReset = () => setTimeout(() => { sync(); say('after reset', input.current.files) })
    form.addEventListener('reset', onReset)
    const field = document.getElementById('field')
    const onDocumentPaste = (e) => { if (field.contains(document.activeElement) || field.contains(e.target)) onPaste(e) }
    document.addEventListener('paste', onDocumentPaste)
    window.__p = { commit, merge, input: input.current, held: () => held.current }
    return () => { form.removeEventListener('reset', onReset); document.removeEventListener('paste', onDocumentPaste) }
  }, [])

  const onDrop = async (event) => {
    event.preventDefault()
    const entries = [...event.dataTransfer.items].map((i) => i.webkitGetAsEntry?.()).filter(Boolean)
    const plain = [...event.dataTransfer.files]
    const files = entries.length === 0 ? plain : await Promise.all(entries.map(readEntry)).then((l) => l.flat()).catch((e) => { say('entry failed: ' + e.name, plain); return plain })
    commit(merge(files))
    say('dropped', files)
  }
  const onPaste = (event) => {
    const files = [...event.clipboardData.files]
    if (!files.length) return
    event.preventDefault()
    commit(merge(files))
    say('pasted', files)
  }
  const send = async () => {
    const response = await fetch('/submit', { method: 'POST', body: new FormData(input.current.form) })
    setEcho(await response.text())
  }
  const form = mode === 'action' ? { action } : mode === 'transition' ? { onSubmit: (e) => { e.preventDefault(); const data = new FormData(e.currentTarget); startTransition(() => action(data)) } } : { action: '/submit', method: 'post', encType: 'multipart/form-data' }

  return (
    <main>
      <h1>PROTOTYPE file field ({mode})</h1>
      <p><a href="/?mode=native">native form</a> · <a href="/?mode=action">React action form</a> · <a href="/?mode=transition">action without reset</a></p>
      <form {...form}>
        <div id="field" tabIndex={-1} onInputCapture={adopt} onChangeCapture={adopt} onDragOver={(e) => e.preventDefault()} onDrop={onDrop} >
          <p><label htmlFor="files">Files</label></p>
          <input id="files" name="files" type="file" multiple required ref={input}
            onInput={() => say('consumer onInput', input.current.files)}
            onChange={() => say('consumer onChange', input.current.files)}
            onCancel={() => say('picker cancelled', input.current.files)} />
          <p><button type="button" id="folder-button" onClick={() => folder.current.click()}>Add a folder</button></p>
          <input id="folder" type="file" hidden webkitdirectory="" ref={folder}
            onChange={(e) => { let picked = [...e.target.files]; e.target.value = ''; if (location.search.includes('flat')) picked = picked.map((f) => new File([f], f.name, { type: f.type, lastModified: f.lastModified })); commit(merge(picked)); say('folder picked', picked) }} />
          <p>Drop or paste inside this box.</p>
        </div>
        <button id="do-submit">Submit</button>{' '}
        <button type="button" id="send" onClick={send}>Send in the background</button>{' '}
        <button type="button" id="remove" onClick={() => commit(held.current.slice(0, -1))}>Remove last</button>{' '}
        <button type="reset" id="do-reset">Reset</button>
      </form>
      <h2>Input holds {shown.length}</h2>
      <pre id="state">{JSON.stringify(shown)}</pre>
      <p>required satisfied: <b>{String(shown.length > 0)}</b>; folder picker supported: <b id="support">{support}</b></p>
      <pre id="echo">{echo}{result}</pre>
      <h2>Log (copy this)</h2>
      <pre id="log">{agent}{log.map((l, i) => `${i + 1}. ${l.what}: ${JSON.stringify(l.files)}`).join('\n')}</pre>
    </main>
  )
}
