// A paced UI walkthrough. Only the visual tap indicator is added to the app.
// Run with the demo server started. Set FFMPEG to a local H.264 capable executable.
'use strict'
const {chromium}=require('playwright')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {execFileSync}=require('node:child_process')
const dir=path.resolve('.test-results/walkthrough')
const ffmpeg=process.env.FFMPEG || 'ffmpeg'
const destination=path.resolve('release/药安伴-断网演示.mp4')

async function main() {
  fs.mkdirSync(dir,{recursive:true})
  fs.mkdirSync('release',{recursive:true})
  const browser=await chromium.launch({channel:process.env.BROWSER||'chrome'})
  let frames='',id=0
  try {
    const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true})
    const page=await ctx.newPage()
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.goto(process.env.DEMO_URL||'http://127.0.0.1:8731/')
    await page.waitForFunction(()=>navigator.serviceWorker.controller!=null)
    await ctx.setOffline(true)
    await page.reload()
    await page.waitForFunction(()=>document.querySelector('#offline').textContent.includes('离线可用'))
    page.setDefaultTimeout(10000)
    const freeze=async(seconds=2)=>{
      const file=String(++id).padStart(4,'0')+'.png'
      await page.screenshot({path:path.join(dir,file),animations:'allow'})
      frames+='file '+file+'\nduration '+seconds+'\n'
    }
    const tap=async selector=>{
      const button=page.locator(selector).first()
      const {x,y,width,height}=await button.boundingBox()
      assert.ok(y>=0 && y+height/2<844,'tap out of frame '+selector)
      const cx=x+width*.53,cy=y+height*.53
      await page.evaluate(([x,y])=>{
        const d=document.createElement('span')
        d.id='tap'
        d.style.cssText='position:fixed;pointer-events:none;z-index:100;display:block;border:3px solid #027e69;border-radius:50%;background:#44dab966;box-shadow:0 0 0 4px #ffffffaa;left:'+ (x-21)+'px;top:'+(y-21)+'px;width:42px;height:42px'
        ;(document.querySelector('dialog[open]')||document.body).append(d)
      },[cx,cy])
      await freeze(.36)
      await page.evaluate(()=>document.querySelector('#tap').remove())
      await button.click()
    }
    const scroll=async (selector,y)=>{
      const base=page.locator(selector)
      const [from,max]=await base.evaluate(n=>[n.scrollTop,n.scrollHeight-n.clientHeight])
      const end=Math.min(y,max)
      if(Math.abs(from-end)<2)return
      for(let n=1;n<=10;n++){
        await base.evaluate((el,y)=>{el.scrollTop=y},Math.round(from+(end-from)*(.5-.5*Math.cos(n*Math.PI/10))))
        await freeze(.08)
      }
    }
    await freeze(3)
    await tap('.alert.high');await freeze(3.5)
    await tap('[data-act=close]');await freeze(1)
    await tap('[data-act=photo]');await freeze(2.3)
    await tap('[data-act=scan][data-key=prescription]')
    await page.waitForSelector('progress')
    await freeze(1)
    await page.waitForSelector('.candidate')
    assert.equal(await page.locator('.candidate').count(),2)
    await freeze(3)
    await scroll('dialog',9999);await freeze(1.8)
    await tap('[data-id=clarithromycin] input[type=checkbox]')
    await scroll('dialog',9999)
    assert.match(await page.innerText('#preview'),/肌肉/)
    await freeze(3.8)
    await tap('#commit')
    assert.equal(await page.locator('.alert.high').count(),2)
    await page.waitForTimeout(240);await freeze(1.6)
    await page.waitForSelector('#toast.show',{state:'detached'})
    await page.waitForTimeout(260);await freeze(3)
    await tap('[data-act=risk][data-key="1"]')
    assert.match(await page.innerText('dialog'),/克拉霉素/)
    await freeze(4.3)
    await tap('[data-act=close]');await freeze(1)
    await tap('nav [data-act=report]');await freeze(3.2)
    await scroll('html',9999);await freeze(4.8)
    assert.deepEqual(errors,[])
  } finally {await browser.close()}
  const last=String(id).padStart(4,'0')+'.png'
  fs.writeFileSync(path.join(dir,'timeline.txt'),frames+'file '+last+'\n')
  execFileSync(ffmpeg,['-y','-loglevel','error','-f','concat','-safe','0','-i','timeline.txt',
    '-vf','fps=20,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','17','-threads','4',
    '-movflags','+faststart',destination],{cwd:dir,stdio:'inherit'})
  execFileSync(ffmpeg,['-loglevel','error','-xerror','-i',destination,'-f','null','-'],{stdio:'inherit'})
  console.log(id,'screens',fs.statSync(destination).size,'bytes; video decoded successfully')
}
main().catch(e=>{console.error(e);process.exitCode=1})
