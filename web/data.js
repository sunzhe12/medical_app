// 药安伴演示数据。每项只代表列出的剂型。别名供候选检索，不推断同品牌的其他产品。
// 规则只匹配明确成分。详见 docs/SOURCES.md 中的证据、分级和适用范围。
(() => {
  'use strict';
  const drug = (id, name, brand, aliases, ingredients, category) =>
    ({ id, name, brand, aliases, ingredients, category });
  const cold = ['对乙酰氨基酚', '马来酸氯苯那敏', '咖啡因'];
  const compound = [...cold, '盐酸金刚烷胺', '人工牛黄'];
  const drugs = [
    drug('apap', '对乙酰氨基酚片', '', ['对乙酰氨基酚', '扑热息痛', 'acetaminophen', 'paracetamol', 'APAP'], ['对乙酰氨基酚'], '解热镇痛'),
    drug('tylenol', '对乙酰氨基酚缓释片', '泰诺林', ['泰诺林缓释片'], ['对乙酰氨基酚'], '解热镇痛'),
    drug('ganmaoling', '感冒灵颗粒', '999感冒灵', ['999感冒灵颗粒', '三九感冒灵', '三九感冒灵颗粒', '感冒灵'], [...cold, '三叉苦', '金盏银盘', '野菊花', '岗梅', '薄荷油'], '感冒用药'),
    drug('gankang', '复方氨酚烷胺片', '感康', ['感康片'], [...compound], '感冒用药'),
    drug('kuaike', '复方氨酚烷胺胶囊', '快克', ['快克胶囊'], [...compound], '感冒用药'),
    drug('ibuprofen', '布洛芬缓释胶囊', '芬必得', ['芬必得缓释胶囊'], ['布洛芬'], '解热镇痛'),
    drug('ibuprofenTab', '布洛芬片', '', ['布洛芬', 'ibuprofen'], ['布洛芬'], '解热镇痛'),
    drug('warfarin', '华法林钠片', '', ['华法林', '华法林钠', 'warfarin'], ['华法林'], '抗凝'),
    drug('aspirin', '阿司匹林肠溶片', '拜阿司匹灵', ['阿司匹林', 'aspirin'], ['阿司匹林'], '抗血小板'),
    drug('clopidogrel', '硫酸氢氯吡格雷片', '波立维', ['氯吡格雷', '氯吡格雷片', 'clopidogrel'], ['氯吡格雷'], '抗血小板'),
    drug('simvastatin', '辛伐他汀片', '舒降之', ['辛伐他汀', 'simvastatin', 'Zocor'], ['辛伐他汀'], '降血脂'),
    drug('atorvastatin', '阿托伐他汀钙片', '立普妥', ['阿托伐他汀', '阿托伐他汀钙', 'atorvastatin'], ['阿托伐他汀'], '降血脂'),
    drug('clarithromycin', '克拉霉素片', '克拉仙', ['克拉霉素', 'clarithromycin'], ['克拉霉素'], '抗感染'),
    drug('cefotetan', '注射用头孢替坦', '', ['头孢替坦', '头孢替坦二钠', '注射用头孢替坦二钠', 'cefotetan'], ['头孢替坦'], '抗感染'),
    drug('metronidazole', '甲硝唑片', '', ['甲硝唑', 'metronidazole'], ['甲硝唑'], '抗感染'),
    drug('metformin', '盐酸二甲双胍片', '格华止', ['二甲双胍', '二甲双胍片', '盐酸二甲双胍', 'metformin'], ['二甲双胍'], '降血糖'),
    drug('metforminXR', '盐酸二甲双胍缓释片', '', ['二甲双胍缓释片'], ['二甲双胍'], '降血糖'),
    drug('repaglinide', '瑞格列奈片', '诺和龙', ['瑞格列奈', 'repaglinide'], ['瑞格列奈'], '降血糖'),
    drug('amlodipine', '苯磺酸氨氯地平片', '络活喜', ['氨氯地平', '氨氯地平片', '苯磺酸氨氯地平', 'amlodipine'], ['氨氯地平'], '降血压'),
    drug('lisinopril', '赖诺普利片', '', ['赖诺普利', 'lisinopril'], ['赖诺普利'], '降血压'),
    drug('spironolactone', '螺内酯片', '', ['螺内酯', 'spironolactone'], ['螺内酯'], '利尿'),
    drug('levothyroxine', '左甲状腺素钠片', '优甲乐', ['左甲状腺素钠', '左甲状腺素', 'levothyroxine', 'Euthyrox'], ['左甲状腺素钠'], '甲状腺'),
    drug('calcium', '碳酸钙片', '', ['碳酸钙', 'calcium carbonate'], ['碳酸钙'], '补钙'),
    drug('calciumD', '碳酸钙D3片', '钙尔奇D', ['碳酸钙维D3片', '钙尔奇D片'], ['碳酸钙', '维生素D3'], '补钙'),
    drug('iron', '硫酸亚铁片', '', ['硫酸亚铁', 'ferrous sulfate'], ['硫酸亚铁'], '补铁'),
    drug('omeprazole', '奥美拉唑肠溶胶囊', '', ['奥美拉唑', 'omeprazole'], ['奥美拉唑'], '抑酸'),
    drug('esomeprazole', '艾司奥美拉唑镁肠溶片', '', ['艾司奥美拉唑', '艾司奥美拉唑镁', 'esomeprazole'], ['艾司奥美拉唑'], '抑酸')
  ];
  const foods = [
    { id: 'alcohol', name: '酒精' }, { id: 'grapefruit', name: '西柚汁' },
    { id: 'greens', name: '绿叶菜' }, { id: 'cranberry', name: '蔓越莓汁' },
    { id: 'potassium', name: '含钾代盐' }
  ];

  const label = (title, setid) => ({
    title: 'DailyMed · ' + title,
    url: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=' + setid
  });
  const sources = {
    duplicate: { title: 'FDA · 核对重复成分', url: 'https://www.fda.gov/drugs/resources-drugs/drug-interactions-what-you-should-know' },
    apap: { title: 'FDA · 对乙酰氨基酚', url: 'https://www.fda.gov/drugs/safe-use-over-counter-pain-relievers-and-fever-reducers/acetaminophen' },
    aspirin: { title: 'FDA · 阿司匹林与布洛芬', url: 'https://www.fda.gov/drugs/safe-use-aspirin/information-about-taking-ibuprofen-and-aspirin-together' },
    sim: label('辛伐他汀 §4、7', '8f55d5de-5a4f-4a39-8c84-c53976dd6af9'),
    ator: label('阿托伐他汀 §7', '604a011e-6c64-4895-8f6e-d28f119c4c22'),
    clar: label('克拉霉素 §5.4、7', '88c7ded8-333c-408d-b693-a72881710f59'),
    cefo: label('头孢替坦 · 注意事项', 'bd22c66b-8a1c-44c8-b5b6-3ab0ce5c800e'),
    metro: label('甲硝唑 · 警告及相互作用', '49bed450-7fa8-401c-8c8c-afc1c61d473a'),
    warf: label('华法林 §7.3', '545ec40d-2db1-4581-b3ec-ce195e5f5400'),
    clop: label('氯吡格雷 §7', '602d4863-a62e-24d8-e063-6394a90a359e'),
    met: label('二甲双胍 §5.1', 'fb832474-88d9-4e29-95cd-fbc446944cc4'),
    lis: label('赖诺普利 §5、7、17', '838c2d78-d2d8-4981-9ec9-e50ef9e1a5d8'),
    spiro: { title: 'DailyMed · 螺内酯 §5.1、7', url: 'https://www.dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=f32e8109-73e1-a249-e053-2995a90a3fae' },
    levo: label('左甲状腺素钠 §7', 'bc3c6830-ba68-4ba3-9896-a12d0ad0b275'),
    warfFood: { title: 'NHS · 华法林与饮食', url: 'https://www.nhs.uk/medicines/warfarin/' },
    greens: { title: 'NHS · 抗凝治疗饮食注意事项', url: 'https://www.nhs.uk/medicines/anticoagulants/considerations/' },
    chlor: { title: 'NHS · 氯苯那敏', url: 'https://www.nhs.uk/medicines/chlorphenamine-including-piriton/about-chlorphenamine/' },
    ibup: { title: 'NHS · 成人布洛芬', url: 'https://www.nhs.uk/medicines/ibuprofen-for-adults/' },
    anticoag: { title: 'NHS Sheffield · 抗凝监测指南 p.32', url: 'https://mot.southyorkshire.icb.nhs.uk/sheffield/files/Sheffield%20Guideline%20ANTICOAGULATION%20MONITORING%20SERVICE%20SOP.pdf#page=32' }
  };

  const rule = (id, type, a, b, level, title, why, advice, source) =>
    ({ id, type, a, b, level, title, why, advice, source });
  const rules = [
    rule('sim-clar', 'pair', '辛伐他汀', '克拉霉素', 'high', '禁止同时使用',
      '克拉霉素会让辛伐他汀在体内积聚，可能造成严重肌肉损伤。', '请勿同服，立即联系开药医生安排处理。', 'sim'),
    rule('ator-clar', 'pair', '阿托伐他汀', '克拉霉素', 'caution', '需要核对降脂药剂量',
      '合用可能增加肌肉损伤风险，医生需要考虑剂量限制。', '用药前请医生核对剂量，不要自行减量。', 'clar'),
    rule('asp-ibu', 'pair', '阿司匹林', '布洛芬', 'caution', '可能影响心脏保护作用',
      '如果阿司匹林用于预防心梗，同时服布洛芬可能减弱它的保护作用。', '加用止痛药前，请医生或药师核对品种和时间。', 'aspirin'),
    ...[['ca', '碳酸钙'], ['fe', '硫酸亚铁']].map(([key, ingredient]) =>
      rule('levo-' + key, 'pair', '左甲状腺素钠', ingredient, 'caution', '至少间隔 4 小时',
        ingredient + '会影响身体吸收左甲状腺素钠。', '据优甲乐美国说明书，两药至少间隔 4 小时。请药师核对本品用法。', 'levo')),
    ...[['ome', '奥美拉唑'], ['eso', '艾司奥美拉唑']].map(([key, ingredient]) =>
      rule('clop-' + key, 'pair', '氯吡格雷', ingredient, 'high', '应避免合用',
        '这种胃药可能减弱氯吡格雷预防血栓的作用。', '不要自行搭配或错开服用，请尽快联系医生核对方案。', 'clop')),

    rule('war-ibu', 'chronic', '华法林', '布洛芬', 'high', '出血风险升高',
      '布洛芬和抗凝药合用更容易出血。', '不要自行加用布洛芬，请尽快让医生核对。', 'warf'),
    ...[['asp', '阿司匹林'], ['clop', '氯吡格雷']].map(([key, ingredient]) =>
      rule('war-' + key, 'chronic', '华法林', ingredient, 'caution', '需要留意出血',
        '两药都会影响止血，有时医生会安排联合治疗。', '确认医生知道两种用药，按医嘱监测，不自行停药。', 'warf')),
    rule('war-clar', 'chronic', '华法林', '克拉霉素', 'high', '可能发生严重出血',
      '这种抗生素可能增强华法林的抗凝作用。', '请立即联系医生核对，安排凝血检查（INR）。', 'clar'),
    rule('war-metro', 'chronic', '华法林', '甲硝唑', 'caution', '抗凝作用可能增强',
      '甲硝唑可能让血液凝固变慢，增加出血风险。', '合用前请医生安排凝血检查（INR）。', 'metro'),
    rule('war-sim', 'chronic', '华法林', '辛伐他汀', 'caution', '需留意凝血指标',
      '开始使用辛伐他汀或调整剂量时，华法林的作用可能增强。', '请医生确认凝血检查（INR）的时间。', 'sim'),
    rule('war-apap', 'chronic', '华法林', '对乙酰氨基酚', 'caution', '连续用药需核对',
      '持续较大剂量服用对乙酰氨基酚可能增强抗凝作用。', '如果需要连续用药，请医生核对总量和凝血检查安排。', 'anticoag'),
    rule('war-levo', 'chronic', '华法林', '左甲状腺素钠', 'caution', '需复查凝血指标',
      '甲状腺功能恢复或增加甲状腺药剂量后，抗凝作用可能增强。', '请医生安排凝血检查（INR）。', 'levo'),
    rule('clop-ibu', 'chronic', '氯吡格雷', '布洛芬', 'caution', '胃肠道出血风险升高',
      '两药合用会增加消化道出血风险。', '加用止痛药前，请医生或药师确认。', 'clop'),
    rule('clop-asp', 'chronic', '氯吡格雷', '阿司匹林', 'caution', '双药需遵医嘱',
      '两种抗血小板药一起用更容易出血。医生有时会安排这种组合。', '核对联合治疗的疗程，切勿自行停药。', 'clop'),
    rule('clop-repa', 'chronic', '瑞格列奈', '氯吡格雷', 'high', '应避免自行合用',
      '氯吡格雷会提高体内瑞格列奈的量，血糖可能降得过低。', '请尽快联系医生核对降糖方案和血糖监测安排。', 'clop'),
    rule('clar-repa', 'chronic', '瑞格列奈', '克拉霉素', 'caution', '当心低血糖',
      '这种抗生素可能使瑞格列奈的降糖作用过强。', '请医生确认能否合用，按医嘱监测血糖。', 'clar'),
    ...[['met', '二甲双胍'], ['repa', '瑞格列奈']].map(([key, ingredient]) =>
      rule('levo-' + key, 'chronic', '左甲状腺素钠', ingredient, 'caution', '需留意血糖变化',
        '开始或调整甲状腺治疗时，血糖可能更难控制。', '请医生核对监测安排，不要自行调整降糖药。', 'levo')),
    rule('aml-clar', 'chronic', '氨氯地平', '克拉霉素', 'caution', '血压可能过低',
      '合用可能使血压过低，甚至损伤肾脏，老人尤其要注意。', '合用前请医生评估，确认血压及肾功能监测安排。', 'clar'),
    rule('aml-sim', 'chronic', '氨氯地平', '辛伐他汀', 'caution', '需核对辛伐他汀剂量',
      '合用时辛伐他汀有剂量限制，过高会增加肌肉损伤风险。', '请医生核对实际剂量，不自行改药。', 'sim'),
    rule('lis-spiro', 'chronic', '赖诺普利', '螺内酯', 'caution', '血钾可能过高',
      '两药都可能使血钾升高，肾功能不好时风险更大。', '由医生评估组合，按医嘱复查血钾和肾功能。', 'spiro'),
    rule('lis-ibu', 'chronic', '赖诺普利', '布洛芬', 'caution', '可能影响降压和肾功能',
      '布洛芬可能减弱降压效果，也可能影响肾功能。老人或脱水时更需注意。', '加用前请医生核对血压及肾功能。', 'lis'),
    rule('spiro-ibu', 'chronic', '螺内酯', '布洛芬', 'caution', '可能影响利尿和血钾',
      '布洛芬可能减弱螺内酯的利尿效果，还可能使血钾升高。', '加用前请医生核对血钾和肾功能。', 'spiro'),

    rule('sim-grape', 'food', '辛伐他汀', 'grapefruit', 'caution', '避免喝西柚汁',
      '西柚汁也叫葡萄柚汁，会让体内辛伐他汀增多，可能损伤肌肉。', '服用辛伐他汀期间避免喝西柚汁。', 'sim'),
    rule('ator-grape', 'food', '阿托伐他汀', 'grapefruit', 'caution', '避免大量喝西柚汁',
      '大量西柚汁会让体内阿托伐他汀增多，增加肌肉损伤风险。', '避免大量饮用，经常喝请先问药师。', 'ator'),
    rule('cefo-alc', 'food', '头孢替坦', 'alcohol', 'high', '用药后 72 小时内勿饮酒',
      '注射头孢替坦后饮酒可能出现脸红、出汗、头痛或心跳加快。', '用药期间和末次给药后 72 小时内避免饮酒。出现反应请立即就医。', 'cefo'),
    rule('metro-alc', 'food', '甲硝唑', 'alcohol', 'high', '用药期间及结束后避免饮酒',
      '服甲硝唑片时饮酒可能引起恶心、呕吐和脸红。', '用药期间和末次服药后至少 3 天内避免酒精。', 'metro'),
    rule('met-alc', 'food', '二甲双胍', 'alcohol', 'caution', '避免过量饮酒',
      '短时大量或长期过量饮酒可能增加乳酸酸中毒的风险，这种情况少见但严重。', '避免过量饮酒，饮酒习惯请告诉开药医生。', 'met'),
    rule('apap-alc', 'food', '对乙酰氨基酚', 'alcohol', 'caution', '饮酒可能增加肝损伤风险',
      '服用含对乙酰氨基酚的药物时，经常大量饮酒尤其危险。', '用药期间避免饮酒，经常饮酒请先问医生。', 'apap'),
    rule('chlor-alc', 'food', '马来酸氯苯那敏', 'alcohol', 'caution', '酒精可能加重困倦',
      '这种感冒药含氯苯那敏，会使人犯困，酒精可能让困意更强。', '用药期间不要喝酒。', 'chlor'),
    rule('ibu-alc', 'food', '布洛芬', 'alcohol', 'caution', '避免大量饮酒',
      '服布洛芬时大量饮酒会增加副作用的风险。', '避免大量饮酒，向药师核对风险。', 'ibup'),
    rule('war-alc', 'food', '华法林', 'alcohol', 'caution', '避免大量饮酒',
      '大量饮酒可能影响华法林的抗凝效果。', '避免大量饮酒，饮酒习惯有变化请告诉医生。', 'warfFood'),
    rule('war-greens', 'food', '华法林', 'greens', 'caution', '绿叶菜的量要稳定',
      '绿叶菜中的维生素 K 会影响华法林的作用，忽多忽少容易影响抗凝效果。', '可以吃，尽量保持日常用量。大幅调整饮食前先问医生。', 'greens'),
    ...[['grapefruit', '西柚汁'], ['cranberry', '蔓越莓汁']].map(([key, juice]) =>
      rule('war-' + key, 'food', '华法林', key, 'caution', '避免喝' + juice,
        '这种果汁可能影响华法林的作用。', '英国 NHS 建议避免饮用，平时常喝请告诉医生。', 'warfFood')),
    rule('lis-salt', 'food', '赖诺普利', 'potassium', 'caution', '使用含钾代盐前先问医生',
      '赖诺普利和含钾代盐一起用，血钾可能过高。', '查看盐包装有无氯化钾，未经医生同意不要自行换用。', 'lis'),
    rule('spiro-salt', 'food', '螺内酯', 'potassium', 'caution', '留意含钾低钠盐',
      '螺内酯让身体留住更多钾，再用含钾代盐可能使血钾过高。', '查看盐包装有无氯化钾，使用前先问医生。', 'spiro')
  ];
  window.MED_DATA = { version: '2026.12.20', drugs, foods, rules, sources, duplicateSource: 'duplicate' };
})();
