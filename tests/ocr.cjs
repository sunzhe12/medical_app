// Headless test. All browser requests are intercepted and fulfilled from the local web directory.
const {chromium} = require('playwright')
const assert = require('node:assert/strict')
const path = require('node:path')

async function main() {
  const browser = await chromium.launch({channel: process.env.BROWSER || 'chrome'})
  try {
    const context = await browser.newContext({viewport:{width:390,height:844}, serviceWorkers:'block'})
    const origin = 'https://appassets.androidplatform.net'
    const external = []
    await context.route('**/*', route => {
      const url = new URL(route.request().url())
      if (url.origin !== origin) {
        external.push(url.origin)
        return route.abort()
      }
      if (url.pathname === '/') return route.fulfill({contentType:'text/html', body:
        '<meta charset="utf-8"><script src="ocr.js"></script><script src="data.js"></script><script src="engine.js"></script>'})
      return route.fulfill({path:path.join(__dirname, '../web', url.pathname)})
    })
    const page = await context.newPage()
    page.on('pageerror', e => console.error(e.message))
    await page.goto(origin)
    const cases = {}
    for (const name of ['prescription', 'box']) {
      cases[name] = await page.evaluate(async name => {
        const file = await (await fetch('samples/' + name + '.png')).blob()
        const start = performance.now()
        const stages = new Set()
        const text = await readMedicinePhoto(file, (_, stage) => stages.add(stage))
        const ms = Math.round(performance.now() - start)
        const engine = createEngine(MED_DATA)
        const drugs = engine.parse(text)
        return {ms, text, drugs, stages:[...stages], high:engine.check(drugs).high}
      }, name)
      console.log(name, cases[name])
    }
    assert.equal(cases.prescription.high, 1)
    assert.deepEqual(cases.prescription.drugs, [
      {id:'simvastatin', dose:'1片', freq:'每晚1次'},
      {id:'clarithromycin', dose:'1片', freq:'每日2次'}
    ])
    assert.match(cases.box.text, /999/)
    assert.deepEqual(cases.box.drugs, [{id:'ganmaoling', dose:'', freq:''}])
    assert.equal(await page.evaluate(async () => {
      const blank = document.createElement('canvas')
      const png = await new Promise(resolve => blank.toBlob(resolve))
      return readMedicinePhoto(png)
    }), '')
    await assert.rejects(page.evaluate(() => readMedicinePhoto(new Blob(['broken']))), /图片无法打开/)
    assert.deepEqual(external, [])
    console.log('OCR checks passed. No external requests.')
  } finally {
    await browser.close()
  }
}

main().catch(error => { console.error(error); process.exitCode = 1 })
