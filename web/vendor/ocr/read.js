/* Classic worker. Every dependency is served alongside this file, including the language model. */
'use strict'
importScripts('./tesseract-core-lstm.js')

async function resource(name) {
  const response = await fetch(name, { mode: 'same-origin' })
  if (!response.ok) throw new Error('Missing OCR resources')
  return new Uint8Array(await response.arrayBuffer())
}

async function start() {
  const [wasmBinary, chinese] = await Promise.all([
    resource('./tesseract-core-lstm.wasm'), resource('./chi_sim.traineddata')
  ])
  const core = await TesseractCore({
    wasmBinary,
    TesseractProgress: n => postMessage({progress: Math.min(1, Math.max(0, (n - 30) / 70))})
  })
  core.FS.writeFile('/chi_sim.traineddata', chinese)
  const api = new core.TessBaseAPI()
  if (api.Init(null, 'chi_sim', 1) !== 0) throw new Error('Cannot initialize language')
  // Single-block mode keeps drug names and printed instructions on the same line.
  api.SetVariable('tessedit_pageseg_mode', '6')
  return { core, api }
}

let reader, first
self.onmessage = async ({data}) => {
  try {
    if (!reader) reader = await start()
    const { core, api } = reader
    core.FS.writeFile('/input', new Uint8Array(data))
    if (api.SetImageFile(1, 0) !== 0 || api.Recognize(null) !== 0) throw new Error('Cannot read image')
    core.FS.unlink('/input')
    const text = api.GetUTF8Text()
    const confidence = api.MeanTextConf()
    const han = (text.match(/[\u3400-\u9fff]/g) || []).length
    // Choose a complete pass. Never combine lines from competing scans or rewrite drug names.
    const score = confidence + Math.min(han, 16) * 2
    if (!first && (confidence < 68 || han < 3)) {
      first = {text, score}
      postMessage({retry: true})
    } else {
      postMessage({text: first && first.score >= score ? first.text : text})
    }
  } catch {
    postMessage({error: true})
  }
}
