const {chromium} = require('playwright')
const fs=require('node:fs')
;(async()=>{
  const browser=await chromium.launch({channel:process.env.BROWSER || 'chrome'})
  try{
    const page=await browser.newPage({viewport:{width:1366,height:900}})
    page.on('pageerror',e=>console.log('pageerror',e.message))
    page.on('console',m=>console.log(m.type(),m.text().slice(0,170)))
    await page.goto(process.env.DEMO_URL||'http://127.0.0.1:8731/')
    await page.waitForFunction(()=>document.querySelector('#offline')?.textContent.includes('可用'),null,{timeout:5000}).catch(()=>console.log('offline missing'))
    fs.mkdirSync('.test-results',{recursive:true})
    for (const width of [1366,390,320,768,1024,430]) {
      await page.setViewportSize({width,height:width>750?950:844})
      await page.screenshot({path:'.test-results/'+width+'.png',fullPage:width>750})
    }
    await page.click('#size')
    for (const width of [390,320,768,930]) {
      await page.setViewportSize({width,height:844})
      await page.screenshot({path:'.test-results/large'+width+'.png'})
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
