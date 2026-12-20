// APK asset smoke test on Chromium. Native callbacks are simulated, not an Android device test.
'use strict'
const {chromium} = require('playwright')
const JSZip = require('jszip')
const assert = require('node:assert/strict')
const path = require('node:path')
const fs = require('node:fs')

async function main() {
  const apk = await JSZip.loadAsync(fs.readFileSync(path.resolve(__dirname, '../release/药安伴.apk')))
  const origin = 'https://appassets.androidplatform.net'
  const mime = {html:'text/html', css:'text/css', js:'text/javascript', wasm:'application/wasm',
    svg:'image/svg+xml', png:'image/png', webmanifest:'application/manifest+json'}
  const browser = await chromium.launch({channel:process.env.BROWSER || 'chrome'})
  try {
    const context = await browser.newContext({viewport:{width:390, height:844}, isMobile:true,
      hasTouch:true, offline:true, serviceWorkers:'block'})
    const issues = []
    await context.route('**/*', async route => {
      const url = new URL(route.request().url())
      const file = url.origin === origin && apk.file('assets' + url.pathname)
      if (!file) {
        issues.push(url.href)
        return route.abort()
      }
      await route.fulfill({status:200, body:await file.async('nodebuffer'),
        headers:{'Cache-Control':'no-store'}, contentType:mime[path.extname(url.pathname).slice(1)] || 'application/octet-stream'})
    })
    await context.addInitScript(() => {
      window.MedNative = {
        voice(){window.onNativeVoiceReady?.(); window.onNativeVoice('布洛芬。','')},
        stopVoice(){window.onNativeVoice('','语音已停止。')},
        clearPhoto(){window.photoReleased = true},
        print(){window.didPrint = true}
      }
    })
    const page = await context.newPage()
    page.on('pageerror', err => issues.push(err.message))
    await page.goto(origin+'/index.html')
    const click = (action) => page.locator('[data-act="'+action+'"]:visible').first().click({timeout:5000})
    const back = () => page.evaluate(() => window.handleNativeBack())
    assert.match(await page.locator('#offline').textContent(), /离线可用/)
    await click('add')
    await click('voice')
    assert.equal(await page.locator('#query').inputValue(), '布洛芬')
    assert.equal(await back(), true)
    for (const [id, name] of [['camera','box'],['gallery','prescription']]) {
      await click('photo')
      await page.locator('#'+id).setInputFiles({name:name+'.png', mimeType:'image/png',
        buffer: await apk.file('assets/samples/'+name+'.png').async('nodebuffer')})
      await page.locator('#reviewList .candidate').first().waitFor({timeout:30000})
      const actual = await page.locator('#reviewList .candidate').evaluateAll(rows => rows.map(r=>r.dataset.id))
      assert.deepEqual(actual, name==='box' ? ['ganmaoling'] : ['simvastatin','clarithromycin'])
      assert.equal(await page.evaluate(() => window.photoReleased), true)
      assert.equal(await page.locator('#commit').isDisabled(), true)
      assert.equal(await back(), true)
    }
    await click('report')
    await click('print')
    assert.equal(await page.evaluate(() => window.didPrint), true)
    assert.equal(await back(), true)
    assert.equal(await back(), false)
    assert.deepEqual(issues, [])
    console.log('Packaged web assets passed in offline Chromium. Simulated Android callbacks only.')
  } finally {
    await browser.close()
  }
}

main().catch(e => {console.error(e); process.exitCode=1})
