/* Pure functions for matching, prescription extraction and ingredient-level checks. */
(function (root) {
  'use strict'
  function createEngine(data) {
    const index = rows => Object.assign(Object.create(null),Object.fromEntries(rows.map(x=>[x.id,x])))
    const byId = index(data.drugs)
    const foodById = index(data.foods)
    const clean = s => String(s || '').normalize('NFKC').toLowerCase()
      .replace(/[\s·•【】()（）【】\[\]®™]/g, '')
    const patterns = data.drugs.flatMap(d => [...new Set([d.name, d.brand, ...d.aliases].map(clean))]
      .filter(text => text.length >= 2 && !/^\d+$/.test(text))
      .map(text => ({text, id:d.id}))).sort((a,b) => b.text.length-a.text.length)
    function search(q) {
      q = clean(q)
      if (!q) return data.drugs
      return data.drugs.map(d => {
        const terms = [d.name, d.brand, ...d.aliases].map(clean)
        const score = terms.includes(q) ? 3 : terms.some(t => t.includes(q)) ? 2
          : [d.category,...d.ingredients].some(t => clean(t).includes(q)) ? 1 : 0
        return {d,score}
      }).filter(x => x.score).sort((a,b) => b.score-a.score).map(x => x.d)
    }
    function matches(line) {
      const s = clean(line), spans = []
      for (const p of patterns) {
        let pos = s.indexOf(p.text)
        while (pos !== -1) {
          const end = pos+p.text.length
          // Some unlisted combinations and isomers contain a shorter product name.
          const prefix = s.slice(Math.max(pos-6,0),pos)
          const mismatch = /(?:复方|左旋|左旋盐酸|左旋苯磺酸|苯磺酸左旋)$/.test(prefix) ||
            /^(?:口服液|混悬液|滴剂|软膏|凝胶|乳膏|栓剂|分散片|泡腾片|注射液)/.test(s.slice(end))
          if (!mismatch && !spans.some(x => x.pos < end && x.end > pos) &&
              !(/^[a-z]+$/.test(p.text) && /[a-z]/.test((s[pos-1]||'')+(s[end]||'')))) {
            spans.push({...p,pos,end})
          }
          pos = s.indexOf(p.text,end)
        }
      }
      return spans.sort((a,b) => a.pos-b.pos)
    }
    // Always suggestions, never a prescription. Keep the original text visible for review.
    function parse(raw) {
      const found = []
      for (const line of raw.normalize('NFKC').split(/[\n;；]+/)) {
        const s = clean(line)
        const spans = matches(s)
        const ids = [...new Set(spans.map(x=>x.id))]
        for (const id of ids) {
          const start = spans.find(x=>x.id===id).pos
          const next = spans.find(x => x.pos>start && x.id!==id)
          const section = s.slice(start,next?.pos)
          const number = '(?:\\d+(?:\\.\\d+)?|[一二两三四五六七八九十半])'
          const amount = section.match(new RegExp('(?:每次|一次|单次|每服|每晚服|每次服用|每次服)[:：]?('+number+'(?:mg|μg|g|ml|毫克|克|微克|毫升|片|颗|袋|粒|丸|支|包))','i'))
          const freq = section.replace(/(\d(?:mg|μg|g|ml))(?=qd|bid|tid|qid|qn|qhs)/g,'$1 ').match(new RegExp('(?:每[日天晚晨夜]|一[日天]|每天早晚|每隔?'+number+'小时)[:：]?'+number+'次|早晚各'+number+'次|睡前|[早午晚]餐后|(?:^|[^a-z])(?:qd|bid|tid|qid|qn|qhs)(?![a-z])','i'))
          const freqText = (freq?.[0] || '').replace(/^[^a-z](?=(?:qd|bid|tid|qid|qn|qhs)$)/,'')
          const hit = {id,dose:amount?.[1] || '',freq:freqText}
          const previous = found.find(x=>x.id===id)
          if (!previous) found.push(hit)
          else if (previous.dose!==hit.dose || previous.freq!==hit.freq) {
            previous.dose = previous.freq = ''
            previous.repeated = true
          }
        }
      }
      return found
    }
    // Double-dose detection uses a reverse index, including across distinct brands.
    const ingredientTable = new Map()
    data.drugs.forEach(d => d.ingredients.forEach(ingredient => {
      if (!ingredientTable.has(ingredient)) ingredientTable.set(ingredient,new Set())
      ingredientTable.get(ingredient).add(d.id)
    }))
    function check(records,foodIds=[]) {
      const active = records.filter(x=>!x.paused)
      const known = active.filter(x=>byId[x.id])
      const unknown = active.filter(x=>!byId[x.id] || byId[x.id].partial)
      const alerts = []
      const foods = [...new Set(foodIds)].filter(id=>foodById[id])
      const has = (x,ing) => ingredientTable.get(ing)?.has(x.id)
      for (let i=0;i<known.length;i++) {
        const left = known[i]
        for (const right of known.slice(i+1)) {
          const shared = byId[left.id].ingredients.filter(ing=>has(right,ing))
          if (shared.length) {
            const apap = shared.includes('对乙酰氨基酚')
            alerts.push({id:'duplicate',type:'duplicate',level:'high',left,right,shared,
              title:'重复用药',source:apap ? 'apap' : data.duplicateSource,
              why:'两种药都含有'+shared.join('、')+'，'+(apap?'叠加服用可能过量，损伤肝脏。':'叠加服用可能导致剂量过大或副作用增加。'),
              advice:'请勿自行叠加服用。请医生或药师核实成分和实际剂量，再决定如何用药。'})
          }
          for (const rule of data.rules) {
            if (rule.type==='food') continue
            if ((has(left,rule.a) && has(right,rule.b)) || (has(right,rule.a) && has(left,rule.b)))
              alerts.push({...rule,left,right})
          }
        }
        for (const rule of data.rules) {
          if (rule.type==='food' && has(left,rule.a) && foods.includes(rule.b))
            alerts.push({...rule,left,food:foodById[rule.b]})
        }
      }
      alerts.sort((a,b)=>Number(b.level==='high')-Number(a.level==='high'))
      return {active,known,unknown,foods,alerts,pairs:known.length<2?0:known.length*(known.length-1)/2,
        high:alerts.filter(x=>x.level==='high').length}
    }
    return {search,parse,check,byId,foodById,ingredientTable}
  }
  root.createEngine = createEngine
})(globalThis)
