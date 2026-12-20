// 离线运行：node tests/engine.cjs。输入均为虚构测试字符串，不能作为处方使用。
const {test} = require('node:test')
const assert = require('node:assert/strict')
globalThis.window = globalThis
require('../web/data.js')
require('../web/engine.js')

const data = globalThis.MED_DATA
const {drugs, foods, rules, sources} = data
const {check, parse, search, ingredientTable} = createEngine(data)
const records = (...ids) => ids.map((id, index) => ({id, key:String(index)}))
const alertIds = result => result.alerts.map(x => x.id).sort()
const ids = list => list.map(x => x.id)
const hit = (id, dose = '', freq = '') => ({id, dose, freq})

test('药库 ID 唯一，规则两端、来源、分级及文案齐全', () => {
  // 保证初版的覆盖量不会因误删数据而悄悄下降。
  assert.ok(drugs.length >= 27 && ingredientTable.size >= 30 && foods.length >= 5)
  for (const [type, count] of Object.entries({pair:7,chronic:19,food:14})) {
    assert.ok(rules.filter(r => r.type === type).length >= count, type)
  }
  for (const list of [drugs, foods, rules]) {
    assert.ok(list.length > 0)
    assert.equal(new Set(ids(list)).size, list.length)
  }
  for (const source of Object.values(sources)) {
    assert.ok(source.title.trim())
    assert.equal(new URL(source.url).protocol, 'https:')
  }
  assert.ok(sources[data.duplicateSource])
  const seen = new Set()
  for (const r of rules) {
    assert.ok(['pair','chronic','food'].includes(r.type), r.id)
    assert.ok(['high','caution'].includes(r.level), r.id)
    assert.ok(r.title.trim() && r.why.trim() && r.advice.trim(), r.id)
    assert.ok(sources[r.source], r.id)
    assert.ok(ingredientTable.has(r.a), r.id)
    assert.ok(r.type === 'food' ? ids(foods).includes(r.b) : ingredientTable.has(r.b), r.id)
    const pair = [r.a, r.b].sort().join('/')
    assert.ok(!seen.has(pair), '重复规则 ' + pair)
    seen.add(pair)
  }
})

test('所有制剂的通用名、品牌和别名均能精确检索并解析为一个候选', () => {
  for (const drug of drugs) {
    assert.ok(drug.ingredients.length)
    assert.equal(new Set(drug.ingredients).size, drug.ingredients.length)
    for (const label of [drug.name, drug.brand, ...drug.aliases].filter(Boolean)) {
      assert.equal(search(label)[0]?.id, drug.id, label)
      assert.deepEqual(parse(label), [hit(drug.id)], label)
    }
  }
  assert.deepEqual(ids(search('对乙酰氨基酚')).sort(),
    ['apap', 'gankang', 'ganmaoling', 'kuaike', 'tylenol'])
  assert.deepEqual(ids(parse('【９９９】感 冒 灵 颗 粒；ＳＩＭＶＡＳＴＡＴＩＮ')), ['ganmaoling','simvastatin'])
  assert.deepEqual(parse('999、头孢、xAPAPy、未收录的胶囊'), [])
  assert.deepEqual(search('暂未命名的药片'), [])
})

test('品牌和通用名同现只返回一项，长药名不会额外命中短药名', () => {
  assert.deepEqual(parse('复方感冒灵颗粒\n左旋氨氯地平片\n布洛芬混悬液'), [])
  assert.deepEqual(parse('泰诺林 对乙酰氨基酚缓释片'), [hit('tylenol')])
  assert.deepEqual(parse('芬必得® 布洛芬缓释胶囊'), [hit('ibuprofen')])
  assert.deepEqual(parse('艾司奥美拉唑镁肠溶片'), [hit('esomeprazole')])
  assert.deepEqual(parse('盐酸二甲双胍缓释片'), [hit('metforminXR')])
})

test('规格、包装数量和单片含量不当作每次剂量', () => {
  assert.deepEqual(parse('999\n感冒灵颗粒\n10克/袋 × 9袋'), [hit('ganmaoling')])
  assert.deepEqual(parse('辛伐他汀片 20mg×14片；克拉霉素片 0.25g×10片'),
    [hit('simvastatin'), hit('clarithromycin')])
  assert.deepEqual(parse('华法林钠片 每片含2.5mg 每日一次'), [hit('warfarin', '', '每日一次')])
  assert.deepEqual(parse('格华止 规格 500mg 每次半片 早晚各1次'), [hit('metformin', '半片', '早晚各1次')])
})

test('多药剂量与频次按药名分段，不向前后串行', () => {
  assert.deepEqual(parse('辛伐他汀片 每次 1 片 每晚 1 次\n克拉霉素片 每次 1 片 每日 2 次'),
    [hit('simvastatin','1片','每晚1次'), hit('clarithromycin','1片','每日2次')])
  assert.deepEqual(parse('泰诺林 格华止 每次：０．５ｇ 每隔８小时１次；舒降之 睡前'),
    [hit('tylenol'), hit('metformin','0.5g','每隔8小时1次'), hit('simvastatin','','睡前')])
  assert.deepEqual(parse('优甲乐 每次１片 QD；克拉仙 每次一片 BID'),
    [hit('levothyroxine','1片','qd'), hit('clarithromycin','一片','bid')])
})

test('剂量单位后的频次缩写与中文“两次”', () => {
  assert.deepEqual(parse('格华止 每次500mg BID；优甲乐 每次50μg qd；克拉霉素片 0.25g×10片 每日两次'),
    [hit('metformin','500mg','bid'), hit('levothyroxine','50μg','qd'), hit('clarithromycin','','每日两次')])
})

test('同一处方重复出现且用法不一致时不替用户决定用量', () => {
  assert.deepEqual(parse('舒降之 每次1片 每日1次\n辛伐他汀片 每次2片 每日1次'),
    [{...hit('simvastatin'), repeated:true}])
  assert.deepEqual(parse('格华止 每次1片 每日1次\n格华止 每次1片 每日1次'),
    [hit('metformin','1片','每日1次')])
})

// 从规则两端各自展开制剂，再用所有有序组合反查。未出现在期望表中的组合必须没有该类提示。
const products = ing => ids(drugs.filter(d => d.ingredients.includes(ing)))
test('全部药物规则的正反方向和负例，含同一制剂录入两次', () => {
  const expected = new Map()
  for (const rule of rules.filter(r => r.type !== 'food')) {
    for (const a of products(rule.a)) for (const b of products(rule.b)) {
      for (const key of [a + '/' + b, b + '/' + a]) {
        expected.set(key, [...(expected.get(key) || []), rule.id])
      }
    }
  }
  for (const a of drugs) for (const b of drugs) {
    const key = a.id + '/' + b.id
    const shared = a.ingredients.filter(x => b.ingredients.includes(x))
    const result = check(records(a.id,b.id))
    const wanted = [...(expected.get(key) || [])]
    if (shared.length) wanted.push('duplicate')
    assert.deepEqual(alertIds(result), wanted.sort(), key)
    assert.equal(result.pairs, 1, key)
    const dup = result.alerts.find(x => x.type === 'duplicate')
    if (dup) assert.deepEqual([...dup.shared].sort(), shared.sort(), key)
  }
})

test('每种制剂分别开关全部饮食，选项去重，未收录选项不参与', () => {
  for (const drug of drugs) {
    const active = records(drug.id)
    assert.deepEqual(check(active).alerts, [], drug.id)
    for (const food of foods) {
      const wanted = rules.filter(r => r.type === 'food' && r.b === food.id && drug.ingredients.includes(r.a))
      const result = check(active, [food.id, 'unknown', food.id])
      assert.deepEqual(result.foods, [food.id])
      assert.deepEqual(alertIds(result), ids(wanted).sort(), drug.id + '/' + food.id)
      assert.ok(result.alerts.every(x => x.food.id === food.id && x.left.id === drug.id))
    }
    assert.deepEqual(check(active, []).alerts, [])
  }
})

test('每条规则可触发，任一相关药停用后提示消失，恢复后重新出现', () => {
  for (const r of rules) {
    const food = r.type === 'food'
    const selected = food ? [r.b] : []
    const rows = records(products(r.a)[0], ...(food ? [] : [products(r.b)[0]]))
    const result = () => check(rows, selected).alerts.find(x => x.id === r.id)
    const alert = result()
    assert.equal(alert?.level, r.level, r.id)
    assert.equal(alert.source, r.source)
    for (const row of rows) {
      row.paused = true
      assert.equal(result(), undefined, r.id)
      row.paused = false
      assert.ok(result(), r.id)
    }
  }
})

test('未知、部分收录、空档案及停用与在用记录分开统计', () => {
  const custom = {id:'',name:'自填药名'}
  const paused = {id:'clarithromycin',paused:true}
  const unknown = {id:'retiredDrug'}
  const result = check([custom, paused, unknown, ...records('simvastatin','metformin')])
  assert.deepEqual(result.unknown, [custom,unknown])
  assert.equal(result.active.length, 4)
  assert.equal(result.pairs, 1)
  assert.deepEqual(result.alerts, [])
  assert.equal(check([]).pairs, 0)
  assert.equal(check([{...custom,paused:true}]).unknown.length, 0)
  const partial = createEngine({...data,drugs:drugs.map(d => d.id==='simvastatin'?{...d,partial:true}:d)})
  const mixed = partial.check(records('simvastatin','clarithromycin'))
  assert.deepEqual(ids(mixed.unknown), ['simvastatin'])
  assert.deepEqual(alertIds(mixed), ['sim-clar'])
})

test('未知 ID 不会被字典的内置属性误认成有效记录', () => {
  const invalid = records('constructor','toString','__proto__')
  const result = check(invalid, ids(invalid))
  assert.deepEqual(result.unknown, invalid)
  assert.deepEqual(result.foods, [])
  assert.equal(result.pairs, 0)
})

test('复方共五种成分只发一条提示，普通片和缓释片重复也要提示', () => {
  const combo = check(parse('感康、快克'))
  assert.equal(combo.high, 1)
  assert.deepEqual(alertIds(combo), ['duplicate'])
  assert.equal(combo.alerts[0].source, 'apap')
  assert.deepEqual(new Set(combo.alerts[0].shared), new Set(['对乙酰氨基酚','马来酸氯苯那敏','盐酸金刚烷胺','人工牛黄','咖啡因']))
  const same = check(parse('格华止、盐酸二甲双胍缓释片'))
  assert.deepEqual(alertIds(same), ['duplicate'])
  assert.deepEqual(same.alerts[0].shared, ['二甲双胍'])
  assert.equal(same.alerts[0].source, data.duplicateSource)
})

test('演示档案新增抗生素后重算全部配对，高危在前，停用后恢复原结果', () => {
  const list = records('ganmaoling','tylenol','simvastatin','metformin')
  const before = check(list, ['grapefruit'])
  assert.equal(before.pairs, 6)
  assert.equal(before.high, 1)
  assert.deepEqual(ids(before.alerts), ['duplicate','sim-grape'])
  assert.deepEqual(before.alerts[0].shared, ['对乙酰氨基酚'])
  list.push({id:'clarithromycin'})
  const after = check(list, ['grapefruit'])
  assert.equal(after.pairs, 10)
  assert.equal(after.high, 2)
  assert.deepEqual(alertIds(after), ['duplicate','sim-clar','sim-grape'])
  assert.deepEqual(after.alerts.map(x=>x.level), ['high','high','caution'])
  list.at(-1).paused = true
  assert.deepEqual(check(list,['grapefruit']), before)
})

test('八种在用药共 28 对，跨类别提醒和同一饮食的多个命中都保留', () => {
  const list = records('warfarin','simvastatin','amlodipine','lisinopril',
    'spironolactone','metformin','levothyroxine','calciumD')
  const result = check(list,['greens','potassium'])
  assert.equal(result.pairs, 28)
  assert.deepEqual(alertIds(result), [
    'aml-sim','levo-ca','levo-met','lis-salt','lis-spiro','spiro-salt','war-greens','war-levo','war-sim'
  ])
  assert.deepEqual(result.alerts.filter(a => a.food?.id === 'potassium').map(a => a.left.id).sort(),
    ['lisinopril','spironolactone'])
})

test('不同药品的风险级别、饮食与时间窗保留具体条件', () => {
  const one = (text, food) => {
    const result = check(parse(text), food ? [food] : [])
    assert.equal(result.alerts.length, 1, text)
    return result.alerts[0]
  }
  assert.equal(one('舒降之、克拉仙').level, 'high')
  assert.equal(one('立普妥、克拉仙').level, 'caution')
  assert.equal(one('华法林、芬必得').id, 'war-ibu')
  assert.equal(one('波立维、诺和龙').id, 'clop-repa')
  assert.equal(one('赖诺普利、螺内酯').id, 'lis-spiro')
  assert.match(one('华法林', 'greens').advice, /保持/)
  assert.match(one('优甲乐、钙尔奇D').advice, /至少间隔\s*4\s*小时/)
  assert.match(one('头孢替坦', 'alcohol').advice, /72\s*小时/)
  assert.match(one('甲硝唑片', 'alcohol').advice, /至少\s*3\s*天/)
  assert.match(one('格华止', 'alcohol').advice, /过量/)
})
