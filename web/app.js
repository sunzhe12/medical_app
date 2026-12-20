(() => {
'use strict'
const $ = (s,base=document) => base.querySelector(s)
const $$ = (s,base=document) => [...base.querySelectorAll(s)]
const esc = v => String(v??'').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const icon = (name,size=20) => `<svg aria-hidden="true" class="i" width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" fill="none">${ICONS[name]||''}</svg>`
const db = MED_DATA
const {byId,foodById,search,parse,check} = createEngine(db)
const native = location.hostname==='appassets.androidplatform.net'
const newKey = () => crypto.getRandomValues(new Uint32Array(2)).join('-')
const blank = () => ({records:[],foods:[]})
const sample = () => ({records:['ganmaoling','tylenol','simvastatin','metformin'].map(id=>({id,key:newKey(),dose:'',freq:''})),foods:['grapefruit']})
const storageKey = 'yaoanban-v1'
let state = {mode:'demo',demo:sample(),own:blank(),large:false}
let page='home', tab='active', modal='', readiness='本机检查', timer, scanId=0, listening
let blocked=false
const profile = () => state[state.mode]
const demo = () => state.mode==='demo'
const results = () => check(profile().records,profile().foods)
const dialog = $('#panel')
const pageMap = {home:['ShieldCheck','用药检查'],list:['Pill','用药档案'],report:['ClipboardList','就诊清单']}
const kind = {duplicate:'成分重复',pair:'药物相互作用',food:'饮食冲突',chronic:'慢病用药'}
const foodIcons = {alcohol:'Wine',grapefruit:'Citrus',greens:'Leaf',cranberry:'Cherry',potassium:'CookingPot'}
function loadState() {
  try {
    const raw = localStorage.getItem(storageKey)
    if (raw) {
      const saved = JSON.parse(raw)
      if (!['own','demo'].includes(saved.mode) || ![saved.own,saved.demo].every(p => Array.isArray(p.records) && Array.isArray(p.foods))) throw Error()
      state = saved
    }
  } catch {
    blocked=true
    $('#warning').textContent='无法读取档案。当前仅临时使用，原档案不会被覆盖。'
  }
}
function save() {
  if (blocked) return
  try {localStorage.setItem(storageKey, JSON.stringify(state))}
  catch {$('#warning').textContent='本机存储不可用，关闭页面后本次改动可能丢失。'}
}
function toast(text) {
  const t=$('#toast')
  t.textContent=text
  t.classList.add('show')
  clearTimeout(timer)
  timer=setTimeout(()=>t.classList.remove('show'),3200)
}
function display(x) {return (!x.generic && byId[x.id]?.brand) || byId[x.id]?.name || x.name || '未收录药品'}
function pairTitle(a) {
  return `${esc(display(a.left))} <span class="plus">＋</span> ${esc(a.food?.name || display(a.right))}`
}
function badge(alert) {
  const high=alert.level==='high'
  return `<span class="badge ${alert.level}">${icon(high?'CircleAlert':'TriangleAlert',16)}${high?'高危':'注意'}</span>`
}
function pack(id) {
  const k = db.drugs.findIndex(d=>d.id===id)
  const shape = id==='ganmaoling'?'box':id==='tylenol'?'bottle':id==='simvastatin'?'blister':id==='metformin'?'box':['box','blister','bottle'][k%3]
  const color = id==='ganmaoling'?'jade':id==='tylenol'?'coral':id==='simvastatin'?'blue':id==='metformin'?'violet':['blue','jade','violet','coral'][k%4]
  return `<span class="pack ${color||''}" aria-hidden="true">${shape?`<i class="${shape}"><b></b></i>`:icon('Pill',26)}</span>`
}
function nameBlock(x,full=false) {
  const d=byId[x.id], dose=[x.dose,x.freq].filter(Boolean).join(' · ')
  return `<span class="grow"><strong>${esc(display(x))}</strong><small>${d?esc(d.brand&&!x.generic?d.name:d.category):'未收录 · 无法核对'}</small>${full&&dose?`<small class="usage">${esc(dose)}</small>`:''}</span>`
}
function row(x,full=false) {
  return `<button class="medrow" data-act="edit" data-key="${esc(x.key)}">${pack(x.id)}${nameBlock(x,full)}${icon('ChevronRight',18)}</button>`
}
function diet() {
  return `<section class="card diet"><div class="heading"><h2>饮食检查</h2><small>可多选</small></div>
    <div class="choices">${db.foods.map(f=>`<button data-act="food" data-key="${f.id}" aria-pressed="${profile().foods.includes(f.id)}">${icon(foodIcons[f.id],18)}${f.name}</button>`).join('')}</div></section>`
}
function heading(name,count,btn='') {
  return `<div class="heading"><h2>${name} <span class="count">${count}</span></h2>${btn}</div>`
}
function current(r) {
  return `<section class="card current">${heading('在用药品',r.active.length,`<button data-act="list" class="link">管理 ${icon('ChevronRight',16)}</button>`)}
    ${r.active.length?r.active.slice(0,5).map(x=>row(x)).join(''):emptyList()}
    ${r.active.length>5?`<button data-act="list" class="more">查看全部 ${r.active.length} 种药品 ${icon('ChevronRight',16)}</button>`:''}</section>`
}
function emptyList() {
  return `<div class="empty">${icon('Pill',32)}<p>还没有在用药品</p><button class="link" data-act="add">${icon('Plus',18)}添加第一种药</button></div>`
}
function unknownNotice(r) {
  return r.unknown.length?`<div class="notice warn">${icon('CircleAlert')}<div><b>${r.unknown.length} 项无法完整检查</b><p>${r.unknown.map(x=>esc(display(x))).join('、')} 未完整收录，请带药盒让药师核对。</p></div></div>`:''
}
function alertCard(a,i) {
  return `<button class="card alert ${a.level}" data-act="risk" data-key="${i}">
    <span class="alerthead">${badge(a)}<span>${kind[a.type]}</span><span class="detail">查看详情 ${icon('ChevronRight',16)}</span></span>
    <strong class="pair">${pairTitle(a)}</strong>
    <span class="why">${esc(a.why)}</span>
    <span class="action">${icon(a.type==='food'?'Utensils':'ShieldCheck',17)}${a.level==='high'&&a.type!=='food'?'请勿自行合用，请尽快咨询医生或药师。':esc(a.advice)}</span>
  </button>`
}
function noAlerts(r) {
  const partial = r.unknown.length>0
  const enough = r.known.length>1 || (r.known.length&&r.foods.length)
  const title = !r.active.length?'先添加您的药品':partial?'部分药物无法核对':!enough?'还需添加另一种药或饮食':'已收录规则未发现冲突'
  const info = !r.active.length?'拍下药盒、处方，或直接输入药名。':partial?'未收录的药不参与判断。':!enough?'补充完整后，系统将自动比对。':'无法排除其他风险，请按医嘱用药。'
  return `<section class="card empty ${enough&&!partial?'ok':''}">${icon(enough&&!partial?'CircleCheck':'ClipboardPlus',38)}<h3>${title}</h3><p>${info}</p>${!r.active.length&&!demo()?'<button class="link" data-act="demo">体验示例档案</button>':''}</section>`
}
const caution = '仅供演示，未提示不代表安全。请勿自行停药或改量。'
function actions() {
  return `<div class="actions"><button class="primary" data-act="photo">${icon('Camera',22)}拍照识药</button><button class="secondary" data-act="add">${icon('Plus',22)}手动添加</button></div>`
}
function home(r) {
  return `<section class="hero">
    <img class="illustration" src="icons/medicine.svg" alt="">
    <div class="welcome"><h1>用药前，先查一查</h1><p>拍下药盒或处方<i>，</i><span>自动核对用药冲突</span></p>${actions()}</div>
  </section>
  <div class="columns">
    <section class="results">
      <div class="heading"><h2>检查结果</h2><span class="sum">${r.alerts.length?`<span class="red">${r.high} 项高危</span><i></i><span class="amber">${r.alerts.length-r.high} 项注意</span>`:`已录入 ${r.active.length} 种药品`}</span></div>
      ${unknownNotice(r)}
      ${r.alerts.length?r.alerts.map(alertCard).join(''):noAlerts(r)}
      <button data-act="about" class="disclaimer">${icon('Info',17)}<span>${caution}</span></button>
    </section>
    <aside>${current(r)}${diet()}</aside>
  </div>`
}
function list(r) {
  const paused = profile().records.filter(x=>x.paused), active=tab==='active'
  const items = active?r.active:paused
  return `<div class="titlebar"><div><h1>用药档案</h1><p>${demo()?'当前为演示档案，修改不会影响个人记录。':'清单只保存在这台设备的当前应用中。'}</p></div>${actions()}</div>
    <div class="columns"><section class="card records"><div class="tabs">
    <button data-act="active" aria-pressed="${active}">正在使用 ${r.active.length}</button>
    <button data-act="paused" aria-pressed="${!active}">已停用 ${paused.length}</button></div>
    ${items.map(x=>row(x,true)).join('')||(active?emptyList():'<div class="empty">暂无停用记录</div>')}
    </section><aside>${diet()}<section class="card summary"><h2>检查结果</h2>
    <p>${r.known.length} 种已收录药品，共 ${r.pairs} 组药物搭配，另选 ${r.foods.length} 种饮食。</p>
    <button class="soft wide" data-act="home">查看 ${r.alerts.length} 条提醒 ${icon('ArrowRight')}</button>
    <p>停用记录不参与比对，药物的影响可能持续。近期停药也请告诉医生。</p></section></aside></div>`
}
function report(r) {
  return `<div class="titlebar"><div><h1>就诊清单</h1><p>${demo()?'演示样例 · 非真实处方':'本人记录 · 供医生核对'}　${new Date().toLocaleDateString('zh-CN')}</p></div>
    <button class="primary" data-act="print">${icon('Printer')}打印 / 保存 PDF</button></div>
    <section class="card report">${heading('在用药品',r.active.length)}
      ${r.active.map(x=>`<div class="line">${nameBlock(x)}<span>${x.dose?'每次 '+esc(x.dose):'剂量未填'}　${esc(x.freq||'频次未填')}</span></div>`).join('')||'<p>暂无在用药品</p>'}
      <p>已选饮食　${r.foods.map(id=>foodById[id].name).join('、')||'未选择'}</p>
      ${unknownNotice(r)}
      ${heading('请医生核对',r.alerts.length)}
      ${r.alerts.map(a=>`<article>${badge(a)} <b>${pairTitle(a)}</b><p>${a.why}${a.advice}</p></article>`).join('')||'<p>当前暂无已匹配提醒。</p>'}
      <p>暂不检查剂量、过敏史、疾病或肝肾功能。已停用记录不参与检查，请补充近期停用药物。</p>
      <p>${caution}　药安伴 · 规则库 ${db.version}</p>
    </section>`
}
function render() {
  document.documentElement.classList.toggle('large',!!state.large)
  $('#size').setAttribute('aria-pressed',!!state.large)
  $('nav').innerHTML=Object.entries(pageMap).map(([id,[ic,label]])=>`<button data-act="${id}" ${page===id?'aria-current="page"':''}>${icon(ic)}${label}</button>`).join('')
  $('#profile').innerHTML=icon('CircleUserRound',20)+(demo()?'演示档案':'个人档案')+icon('ChevronDown',14)
  $('#offline').innerHTML=icon('CloudOff',17)+readiness
  $('#main').innerHTML=({home,list,report})[page](results())
  $('footer').innerHTML=`<button data-act="about">${icon('LockKeyhole',15)}本机存储 · 规则与隐私</button><button data-act="profile">${demo()?'切换到个人档案':'档案设置'} ${icon('ChevronRight',15)}</button>`
}
function go(dest='home') {
  close()
  page=dest
  tab='active'
  render()
  window.scrollTo(0,0)
}

function close() {
  if (modal==='scanning') window.MedNative?.clearPhoto?.()
  scanId++
  modal=''
  listening?.abort()
  listening=null
  dialog.close()
  dialog.innerHTML=''
}
function openPanel(title,content,mode='info',focus='') {
  if (listening) {listening.abort(); listening=null}
  modal=mode
  dialog.innerHTML=`<div class="panelhead"><h2 id="panelTitle">${title}</h2><button data-act="close" aria-label="关闭">${icon('X',22)}</button></div><div class="sheet">${content}</div>`
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop=0
  if (focus) $(focus)?.focus()
}
function about() {
  openPanel('离线与使用范围',`<div class="notice">${icon('LockKeyhole')}<div><b>${readiness}</b>
    <p>${native?'药库、规则和中文识别引擎已打包在手机内。':'首次加载请等待“离线可用”，之后可断网使用。清除浏览器数据也会移除缓存与清单。'}</p></div></div>
    <h3>本地规则库 · ${db.version}</h3>
    <p>收录 ${db.drugs.length} 项制剂和 ${db.foods.length} 种饮食。除成分重复外，含 ${db.rules.length} 条示例规则，参考 FDA、DailyMed 和 NHS。不同国家、厂家和剂型可能有差异，以手中药品说明书和医嘱为准。</p>
    <h3>请先核对，再决定</h3>
    <p>不能排除其他相互作用，不核算剂量，不评估疾病、过敏、妊娠或肝肾功能。停用的药仍可能有影响。疑似过量或出现严重不适请立即就医。</p>
    <h3>数据只在本机处理</h3>
    <p>清单保存在本应用的本地存储中，未单独加密。药安伴不保存处方原图和识别原文。请留意相机、相册与打印服务可能另存副本。共用设备请及时清空个人档案。</p>
    <details><summary>查看已收录制剂</summary>${db.drugs.map(d=>`<p>${d.name} ${d.brand?`（${d.brand}）`:''}</p>`).join('')}</details>`)
}
function profiles() {
  openPanel('切换用药档案',`<p>两份清单分开保存。请在个人档案中记录自己的用药。</p>
    ${[['own','UserRound','个人档案'],['demo','FlaskConical','演示档案']].map(([id,ic,label])=>`<button data-act="${id}" class="option">${icon(ic,24)}<span class="grow"><strong>${label}</strong><small>正在使用 ${state[id].records.filter(x=>!x.paused).length} 种药品</small></span>${id===state.mode?icon('Check'):icon('ChevronRight')}</button>`).join('')}
    <button class="soft wide" data-act="reset">${icon('RotateCcw',18)}恢复默认演示样例</button>
    <button class="danger wide" data-act="clear">${icon('Trash2',18)}清空个人档案</button>`)
}
function risk(i) {
  const a=results().alerts[i]
  const source=db.sources[a.source]
  openPanel('提醒详情',`<div class="riskhead ${a.level}">${badge(a)} ${kind[a.type]}<h3>${a.title}</h3>
    <b>${pairTitle(a)}</b></div>
    <h3>为什么需要注意？</h3><p>${a.why}</p>
    <div class="notice">${icon('ShieldCheck',22)}<div><b>现在怎么做</b><p>${a.advice} 已在用的处方药请勿自行停用或改量。</p></div></div>
    <h3>核对药品</h3>${[a.left,a.right].filter(Boolean).map(x=>`<p><b>${byId[x.id].name}</b> ${x.generic?'':byId[x.id].brand}<br>成分：${byId[x.id].ingredients.join('、')}</p>`).join('')}
    <details><summary>依据 · ${source.title}</summary><p class="source">${source.url}</p></details>
    <button data-act="report" class="soft wide">${icon('ClipboardList')}查看就诊清单</button>`)
}
function searchResults() {
  const q=$('#query').value.trim()
  const matching=search(q)
  $('#matches').innerHTML=`<div class="caption">${q?`匹配到 ${matching.length} 种制剂，请核对剂型与成分`:'常用药品 · 点击选择'}</div>
    ${matching.map(d=>`<button data-act="choose" data-key="${d.id}" class="medrow">${pack(d.id)}${nameBlock(d)}${icon('Plus',19)}</button>`).join('')}
    ${q?`<button data-act="unknown" class="option">${icon('FileText')}<span class="grow"><strong>仅记录“${esc(q)}”</strong><small>未匹配制剂，无法判断冲突</small></span>${icon('ChevronRight')}</button>`:''}`
}
function add(query='') {
  openPanel('手动添加',`<div class="find">${icon('Search',21)}<input id="query" type="search" placeholder="搜索商品名、通用名或成分" maxlength="60" aria-label="搜索药品" value="${esc(query)}" autocomplete="off"><button data-act="voice" aria-label="离线语音输入">${icon('Mic',21)}</button></div>
    <small id="voiceStatus" role="status">请核对完整药名。同品牌可能有多种配方。</small><div id="matches"></div>`,'search','#query')
  $('#query').oninput=searchResults
  searchResults()
}
async function voice() {
  const sr=window.SpeechRecognition||window.webkitSpeechRecognition
  const status=$('#voiceStatus')
  const missing='设备缺少离线中文语音支持，请用键盘搜索。'
  if (listening) {listening.stop();return}
  if (native && window.MedNative?.voice) {
    window.onNativeVoiceReady=()=>{if (status.isConnected) status.textContent='正在本机聆听，请说出药名…'}
    window.onNativeVoice=(text,error)=>{
      if (!status.isConnected) return
      listening=null
      if (text) {
        $('#query').value=text.slice(0,60).replace(/[。，]/g,'')
        searchResults()
      }
      status.textContent=error||'语音输入完成，请核对。'
    }
    const stop=()=>window.MedNative.stopVoice()
    listening={stop,abort:stop}
    status.textContent='正在准备本机语音输入…'
    window.MedNative.voice()
    return
  }
  if (!sr || !('processLocally' in sr.prototype) || !sr.available || native) {status.textContent=missing;return}
  try {
    const ready=await sr.available({langs:['zh-CN'],processLocally:true})
    if (ready!=='available'||!status.isConnected) {status.textContent=missing;return}
    const rec=new sr()
    rec.lang='zh-CN'
    rec.processLocally=true
    if (!rec.processLocally) throw Error()
    rec.onresult=e=>{
      if (!status.isConnected) return
      $('#query').value=e.results[0][0].transcript.slice(0,60).replace(/[。，]/g,'')
      searchResults()
      status.textContent='语音输入完成，请核对。'
    }
    rec.onerror=()=>{status.textContent='未能识别，请允许麦克风访问或使用键盘。'}
    rec.onend=()=>{if(listening===rec) listening=null}
    rec.start()
    listening=rec
    status.textContent='正在本机聆听，请说出药名…'
  } catch {status.textContent=missing}
}
function photo() {
  openPanel('拍照识药',`<div class="notice">${icon('ScanText',25)}<div><b>对准药盒正面或印刷处方</b><p>平放拍摄，避开反光并遮挡个人信息。暂不支持手写处方。</p></div></div>
    <div class="actions"><button class="primary" data-act="camera">${icon('Camera')}拍照</button><button class="soft" data-act="gallery">${icon('ImageUp')}从相册选</button></div>
    <div class="caption">${demo()?'也可用内置样例体验离线识别':'内置样例仅在演示档案中使用'}</div>
    <div class="samples">${[['box','药盒样例'],['prescription','处方样例']].map(([id,label])=>`<button data-act="scan" data-key="${id}"><img src="samples/${id}.png" alt="">${label}</button>`).join('')}</div>
    <button class="link wide" data-act="paste">${icon('Pencil',17)}粘贴或录入处方文字</button>`)
}
async function scan(file,sampleName) {
  const run=++scanId
  openPanel('本机识别',`<div class="empty">${icon('ScanLine',40)}<p id="stage">准备识别</p><progress value="0" max="1"></progress></div>`,'scanning')
  try {
    if (sampleName) file=await (await fetch('samples/'+sampleName+'.png')).blob()
    const text=await readMedicinePhoto(file,(progress,status)=>{
      if (run!==scanId) return
      $('#stage').textContent=status
      $('progress').value=progress
    })
    if (run===scanId) review(text,!!sampleName)
  } catch (e) {
    if (run===scanId) openPanel('暂时无法识别',`<p>${esc(e.message)}</p><div class="actions"><button class="soft" data-act="photo">重新拍照</button><button class="primary" data-act="add">手动添加</button></div>`)
  } finally {if (run===scanId) window.MedNative?.clearPhoto?.()}
}
function fields(x) {
  return `<div class="fields"><label>每次剂量<input name="dose" autocomplete="off" maxlength="36" placeholder="选填，按医嘱" value="${esc(x.dose)}"></label><label>使用频次<input name="freq" autocomplete="off" maxlength="36" placeholder="选填，按医嘱" value="${esc(x.freq)}"></label></div>`
}
function preview(rows) {
  if (!rows.length) return ''
  const rest=profile().records.filter(x=>!rows.some(y=>y.key===x.key))
  const r=check([...rest,...rows],profile().foods)
  const hits=r.alerts.filter(a=>rows.includes(a.left)||rows.includes(a.right))
  return hits.length?`<div class="prior"><b>与当前清单核对 · ${hits.length} 项提醒</b>${hits.map(a=>`<p>${badge(a)} ${pairTitle(a)}<br>${a.why}${a.advice}</p>`).join('')}</div>`:''
}
function inUse(id) {
  return id && profile().records.some(x=>x.id===id&&!x.paused)
}
function sameProduct() {
  return '<p class="red">清单中已有该制剂。若是同一条记录，请勿重复添加。</p>'
}
function review(raw='',isSample=false) {
  openPanel('核对识别结果',`<div class="notice warn">${icon('TriangleAlert')}<div>${isSample?'虚构演示，不可照方服用。':''}可能漏识、误识或只匹配到部分药名。请按原件核对完整名称、剂型、剂量与频次，逐项勾选。未列出的药品请另行补录。</div></div>
    <label>原始文字 · 可直接修正<textarea id="raw" rows="4" maxlength="5000" placeholder="每行一种药品，包含完整药名">${esc(raw.slice(0,5000))}</textarea></label>
    <div id="reviewList"></div><div id="preview"></div>
    <button class="primary wide" id="commit" data-act="commit" disabled>勾选已核对的药品</button>
    <button class="link wide" data-act="add">转到手动添加</button>`,'review')
  function refresh() {
    const text=$('#raw').value
    const flat=text.normalize('NFKC').replace(/\s/g,'')
    const hits=parse(text).map(x=>({...x,generic:!flat.includes(byId[x.id].brand)}))
    $('#reviewList').innerHTML=hits.length?hits.map(x=>`<div class="candidate" data-id="${x.id}" data-generic="${x.generic}">
      <label class="checkline"><input type="checkbox">${nameBlock(x)}</label>
      <small>成分 · ${byId[x.id].ingredients.join('、')}</small>
      ${inUse(x.id)?sameProduct():''}
      ${x.repeated?'<p>多处剂量或频次不同，请核对后填写。</p>':''}${fields(x)}</div>`).join(''):'<p>尚未匹配药品，请修正文字或手动搜索。</p>'
    $('#commit').hidden=!hits.length
    refreshChecked()
  }
  $('#raw').oninput=refresh
  $('#reviewList').onchange=refreshChecked
  refresh()
}
function checkedRows() {
  return $$('.candidate').filter(c=>$('input[type=checkbox]',c).checked).map(c=>readFields(c,{id:c.dataset.id,key:newKey(),generic:c.dataset.generic==='true'}))
}
function refreshChecked() {
  const rows=checkedRows()
  $('#commit').disabled=!rows.length
  $('#commit').textContent=rows.length?`确认添加 ${rows.length} 种到${demo()?'演示':'个人'}档案`:'勾选已核对的药品'
  $('#preview').innerHTML=preview(rows)
}
function readFields(el,row) {
  return {...row,dose:$('[name=dose]',el).value.trim(),freq:$('[name=freq]',el).value.trim()}
}

function editRecord(x,existing=false) {
  const d=byId[x.id]
  openPanel(existing?'药品记录':'核对药品',`<div class="itemintro">${pack(x.id)}${nameBlock(x)}</div>
    ${d?`<p><b>成分</b>　${d.ingredients.join('、')}</p>`:'<p class="red">该药未收录，仅保存原名，不参与冲突判断。</p>'}
    ${fields(x)}<small>仅用于记录，不计算用量。请核对药盒上的通用名和剂型。</small>
    ${!existing&&inUse(x.id)?sameProduct():''}
    ${existing?'':preview([x])}
    <button class="primary wide" id="save">${existing?'保存修改':`确认添加到${demo()?'演示':'个人'}档案`}</button>
    ${existing?`<div class="actions"><button class="soft" data-act="toggle" data-key="${x.key}">${icon(x.paused?'RotateCcw':'Pause',17)}${x.paused?'恢复在用':'标记已停用'}</button>
    <button class="danger" data-act="remove" data-key="${x.key}">${icon('Trash2',17)}删除记录</button></div>`:'<button class="link wide" data-act="add">返回搜索</button>'}`,'edit')
  $('#save').onclick=()=> {
    const row=readFields(dialog,x)
    if (existing) {
      Object.assign(x,row)
      save();close();render();toast('修改已保存')
    } else insert([row])
  }
}
function insert(rows) {
  if (!rows.length) return
  profile().records.push(...rows)
  changed(`已添加 ${rows.length} 项`)
}
function changed(message) {
  save()
  go()
  const r=results()
  toast(`${message}，共 ${r.alerts.length} 项提醒${r.unknown.length?'，含未收录药品':''}`)
  if (window.innerWidth<760) $('.results').scrollIntoView({block:'start'})
}
function ask(title,message,ok,callback) {
  openPanel(title,`<p>${message}</p><div class="actions"><button class="soft" data-act="close">取消</button><button class="primary" id="yes">${ok}</button></div>`)
  $('#yes').onclick=callback
}
function execute(act,key) {
  const x=profile().records.find(x=>x.key===key)
  switch(act) {
    case 'home': case 'list': case 'report': go(act);break
    case 'active': case 'paused': tab=act;render();break
    case 'close': close();break
    case 'profile': profiles();break
    case 'demo': case 'own': state.mode=act;save();go();break
    case 'reset':
      ask('恢复演示样例？','当前演示档案会被替换，个人档案会保留。','恢复样例',()=>{
        state.demo=sample(); state.mode='demo'; save();go()
      });break
    case 'clear':
      ask('清空个人档案？','个人档案中的在用、已停用记录和饮食选择将全部删除，此操作无法撤销。','确认清空',()=>{
        state.own=blank();save();go();toast('个人档案已清空')
      });break
    case 'about': about();break
    case 'font': state.large=!state.large;save();render();toast(state.large?'已开启大字模式':'已恢复标准字号');break
    case 'risk': risk(Number(key));break
    case 'food': {
      const p=profile()
      p.foods=p.foods.includes(key)?p.foods.filter(id=>id!==key):[...p.foods,key]
      save();render()
      const r=results()
      const n=r.alerts.filter(a=>a.food?.id===key).length
      toast(`${foodById[key].name}${p.foods.includes(key)?'已选，匹配 '+n+' 项提醒':'已取消'}`)
      break
    }
    case 'add': add();break
    case 'voice': voice();break
    case 'choose': editRecord({id:key,key:newKey()});break
    case 'unknown': editRecord({id:'',name:$('#query').value.trim(),key:newKey()});break
    case 'photo': photo();break
    case 'paste': review();break
    case 'camera': case 'gallery': $('#'+act).click();break
    case 'scan':
      if (demo()) scan(null,key)
      else ask('切换到演示档案？','内置样例使用虚构药品清单。您的个人档案会保留，样例只加入演示档案。','切换并识别',()=>{
        state.mode='demo';save();render();scan(null,key)
      })
      break
    case 'commit': insert(checkedRows());break
    case 'edit': if(x) editRecord(x,true);break
    case 'toggle':
      if (x.paused) {x.paused=false;changed('已恢复在用');break}
      ask('标记为已停用？',`仅用于记录实际情况，请勿自行停药。停用后本药不再参与比对，部分限制仍会持续。${x.id==='cefotetan'?'末次给药后 72 小时内仍需避免饮酒。':x.id==='metronidazole'?'末次服药后至少 3 天内仍需避免饮酒。':''}`,'确认记录',()=>{
        x.paused=true;save();close();render();toast('已移入停用记录')
      });break
    case 'remove':
      ask('删除这条记录？',`将从清单移除“${esc(display(x))}”，无法撤销。`,'确认删除',()=>{
        profile().records=profile().records.filter(y=>y.key!==key);save();close();render();toast('已删除')
      });break
    case 'print': if (window.MedNative?.print) window.MedNative.print();else window.print();break
  }
}
document.addEventListener('click',e=>{
  const button=e.target.closest('[data-act]')
  if (button && !button.disabled) execute(button.dataset.act,button.dataset.key)
})
for (const el of [$('#camera'),$('#gallery')]) el.onchange=()=>{
  const file=el.files[0]
  el.value=''
  if (file) scan(file)
}
dialog.addEventListener('cancel',e=>{e.preventDefault();close()})
dialog.addEventListener('click',e=>{
  if (e.target!==dialog) return
  const r=dialog.getBoundingClientRect()
  if (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) close()
})
window.handleNativeBack=()=>{
  if (dialog.open) {close();return true}
  if (page!=='home') {go();return true}
  return false
}
async function prepare() {
  if (native) readiness='离线可用'
  else if ('serviceWorker' in navigator && window.isSecureContext) {
    try {
      const reg=await navigator.serviceWorker.register('./sw.js')
      await Promise.race([navigator.serviceWorker.ready, new Promise((_,reject)=>setTimeout(reject,30000))])
      readiness=reg.active?'离线可用':'缓存中'
    } catch {readiness='未缓存'}
  } else readiness='未缓存'
  $('#offline').innerHTML=icon('CloudOff',17)+readiness
}
loadState()
render()
prepare()
})()
