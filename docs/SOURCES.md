# 药安伴演示药库与证据

2026-12-20 查阅，数据版本 2026.12.20。仅用于黑客松演示，未经过临床验证和本地药师审校。地区说明书、处方目的、剂型和个人情况可能改变处理方式。遇到冲突应请医生或药师核对，不凭演示结果停药、换药或调量。

## 覆盖范围

- 本地收录 27 个制剂样例、30 种标准化成分、5 类饮食选项，以及 7 条药物配伍、19 条慢病用药和 14 条饮食规则。重复提示由两条在用记录的成分交集生成，另算一类。规则判断不需联网，文内链接用于联网复核。
- 例子中，泰诺林缓释片和 999 感冒灵颗粒两种包装有一个共同成分。感康和快克共有五种成分。展示时按一对药品合并重复提示。即使成分相同，也不能推断剂型、剂量和用法相同。
- “高危”指需要优先核对的组合，例如禁忌、明确应避免的组合、可能严重出血或成分叠加。“注意”涵盖间隔、剂量限制、监测和特定饮食习惯。分级由演示程序设定，来源提供具体药学事实，未对这些颜色分级背书。
- 规则检查已确认的药品和已选饮食，不测算实际摄入量、用药时间、过敏史、妊娠、肝肾功能、化验值等。慢病规则按药物成分触发，不推断用户患有哪些疾病。未命中也不能证明可以同服。
- 停用记录不参与筛查。程序不会在药物停用后继续倒计时。对甲硝唑、头孢替坦等存在末次用药后限制的药品，停用后仍需根据说明书和医生指示执行。切勿依赖停用后的空白结果。

## 药名和成分

商品名只用于提示候选。每次都要对照实物通用名、剂型与成分表，尤其注意同一品牌下的不同配方。未收录辅料。下列目录只用于核对名称，不作为当前上市状态、剂量或治疗依据。

| 覆盖样例 | 资料与取舍 |
| --- | --- |
| 999 感冒灵颗粒 | [新疆药监局列出的感冒灵颗粒配方](https://mpa.xinjiang.gov.cn/xjyjj/yyaq/202410/71dbedc7ae4e4121a56ced5146128508.shtml)与[云安区公开检验信息第 77 页](https://www.yunan.gov.cn/yfyascjg/attachment/0/124/124216/1985253.pdf#page=77)。使用八种配方成分，不把“复方感冒灵颗粒”视为同一制剂。 |
| 感康、快克、泰诺林 | [张掖市市场监管局成分清单](https://www.zhangye.gov.cn/zjj/dzdt/tzgg/202212/t20221213_955187.html)、[西城区泰诺林与泰诺辨析](https://www.bjxch.gov.cn/zt/kpzc/xxxq/pnidpv925039.html)。本库的泰诺林限于对乙酰氨基酚缓释片，不包含“泰诺”复方制剂和其他剂型。 |
| 舒降之、克拉仙、芬必得 | [天津市医保药品目录第 320 页](https://hrss.tj.gov.cn/zhengwugongkai/zhengcezhinan/zxwjnew/202012/W020201206005868511362.pdf#page=320)、[第 54 页](https://hrss.tj.gov.cn/zhengwugongkai/zhengcezhinan/zxwjnew/202012/W020201206005868511362.pdf#page=54)及[第 97 页](https://hrss.tj.gov.cn/zhengwugongkai/zhengcezhinan/zxwjnew/202012/W020201206005868511362.pdf#page=97)。芬必得示例仅限布洛芬缓释胶囊。 |
| 格华止、波立维、诺和龙、立普妥、络活喜 | [朝阳市高值和常用药品参考清单第 8 页](https://chaoyang.gov.cn/files/ueditor/KZXZF/jsp/upload/file/20240531/1717121745902059156.pdf#page=8)。按活性成分统一盐型，例如“盐酸二甲双胍”索引为“二甲双胍”。普通片、缓释片分别保留。 |
| 拜阿司匹灵、优甲乐、钙尔奇 D | [北京市出院用药指导示例](https://wjw.beijing.gov.cn/zwgk_20040/zcwj2022/dfbz/202304/P020230408518710516728.pdf#page=10)、[浙江公开品种目录第 90 页](https://zjjcmspublic.oss-cn-hangzhou-zwynet-d01-a.internet.cloud.zj.gov.cn/jcms_files/jcms1/web3396/site/attach/0/d40c152c266d472b80548cc720a98c3b.pdf#page=90)及[烟台芝罘医院药品公示](https://www.yantai.gov.cn/col/col90041/art/2026/art_25a7bfc78fec442b82d8fb580220404c.html)。 |
| 注射用头孢替坦 | 英文 Cefotetan 见[卫生行业标准 WS 670—2021 第 23 页](https://wjw.xinjiang.gov.cn/hfpc/ylzl/202105/0e9fc04b92d4407a9fe3980d5dc20bdb/files/WS670%E2%80%942021%E2%80%82%E5%8C%BB%E7%96%97%E6%9C%BA%E6%9E%84%E6%84%9F%E6%9F%93%E7%9B%91%E6%B5%8B%E5%9F%BA%E6%9C%AC%E6%95%B0%E6%8D%AE%E9%9B%86.pdf#page=23)。以美国注射剂说明书为例，不能仅凭“头孢”二字确定药品。 |

## 规则对应的证据

每条规则保存其来源编号。部分说明书按药物类别描述，演示库只把规则展开到列明的具体成分。以下为中文概括，数字间隔只适用于对应制剂和来源。

| 原资料 | 规则 ID | 复核要点 |
| --- | --- | --- |
| [FDA · 核对重复成分](https://www.fda.gov/drugs/resources-drugs/drug-interactions-what-you-should-know) | `duplicate` | 不同产品可含相同成分，须核对标签以防重复。 |
| [FDA · 对乙酰氨基酚](https://www.fda.gov/drugs/safe-use-over-counter-pain-relievers-and-fever-reducers/acetaminophen) | `duplicate`、`apap-alc` | 避免同时使用多种含该成分的药品。过量可损伤肝脏，经常大量饮酒者尤其应咨询医生。 |
| [FDA · 阿司匹林与布洛芬](https://www.fda.gov/drugs/safe-use-aspirin/information-about-taking-ibuprofen-and-aspirin-together) | `asp-ibu` | 限定于阿司匹林用于心血管保护的情境。未对肠溶片推断错开时间。 |
| [DailyMed · 辛伐他汀 §4、7](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=8f55d5de-5a4f-4a39-8c84-c53976dd6af9) | `sim-clar`、`war-sim`、`aml-sim`、`sim-grape` | 克拉霉素为禁忌组合。西柚汁应避免。与氨氯地平合用有剂量限制，与华法林合用需留意凝血指标。 |
| [DailyMed · 阿托伐他汀 §7](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=604a011e-6c64-4895-8f6e-d28f119c4c22) | `ator-grape` | 避免大量西柚汁，不能照搬辛伐他汀的限制。 |
| [DailyMed · 克拉霉素 §5.4、7](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=88c7ded8-333c-408d-b693-a72881710f59) | `ator-clar`、`war-clar`、`clar-repa`、`aml-clar` | 其他他汀、降糖药、降压药或抗凝药分别涉及肌肉损伤、低血糖、低血压和出血，逐成分提示。 |
| [DailyMed · 头孢替坦 · 注意事项](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=bd22c66b-8a1c-44c8-b5b6-3ab0ce5c800e) | `cefo-alc` | 特指注射用头孢替坦给药后 72 小时内饮酒的反应。不能扩展到所有头孢类。 |
| [DailyMed · 甲硝唑 · 警告及相互作用](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=49bed450-7fa8-401c-8c8c-afc1c61d473a) | `war-metro`、`metro-alc` | 美国甲硝唑片说明书要求治疗期间及结束后至少 3 天避免酒精。合用华法林要监测凝血。 |
| [DailyMed · 华法林 §7.3](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=545ec40d-2db1-4581-b3ec-ce195e5f5400) | `war-ibu`、`war-asp`、`war-clop` | 布洛芬、阿司匹林和氯吡格雷可增加出血风险。部分抗血小板药有医生安排的联合治疗情境。 |
| [DailyMed · 氯吡格雷 §7](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=602d4863-a62e-24d8-e063-6394a90a359e) | `clop-ome`、`clop-eso`、`clop-ibu`、`clop-asp`、`clop-repa` | 应避免与奥美拉唑、艾司奥美拉唑或瑞格列奈一起使用。与其他抗血小板药、布洛芬同用留意出血。 |
| [DailyMed · 二甲双胍 §5.1](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=fb832474-88d9-4e29-95cd-fbc446944cc4) | `met-alc` | 过量饮酒增加乳酸酸中毒风险。另以 [美国 MedlinePlus](https://medlineplus.gov/druginfo/meds/a696005.html) 交叉核对普通片和缓释片。 |
| [DailyMed · 赖诺普利 §5、7、17](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=838c2d78-d2d8-4981-9ec9-e50ef9e1a5d8) | `lis-ibu`、`lis-salt` | 布洛芬等非甾体抗炎药可能影响降压效果和肾功能。使用含钾代盐前须征询医生。 |
| [DailyMed · 螺内酯 §5.1、7](https://www.dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=f32e8109-73e1-a249-e053-2995a90a3fae) | `lis-spiro`、`spiro-ibu`、`spiro-salt` | 与含钾代盐、赖诺普利等一起使用留意血钾。布洛芬可能影响利尿与血钾。 |
| [DailyMed · 左甲状腺素钠 §7](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=bc3c6830-ba68-4ba3-9896-a12d0ad0b275) | `levo-ca`、`levo-fe`、`war-levo`、`levo-met`、`levo-repa` | EUTHYROX 美国说明书要求与碳酸钙、硫酸亚铁至少间隔 4 小时。调整甲状腺治疗时还要留意血糖与凝血。 |
| [NHS · 华法林与饮食](https://www.nhs.uk/medicines/warfarin/) | `war-alc`、`war-grapefruit`、`war-cranberry` | 英国 NHS 建议使用华法林时避免蔓越莓汁、西柚汁，以及大量饮酒。 |
| [NHS · 抗凝治疗饮食注意事项](https://www.nhs.uk/medicines/anticoagulants/considerations/) | `war-greens` | 华法林用药期间绿叶菜摄入量宜稳定，避免突然增减。 |
| [NHS · 氯苯那敏](https://www.nhs.uk/medicines/chlorphenamine-including-piriton/about-chlorphenamine/) | `chlor-alc` | 氯苯那敏与酒精可能加重困倦，服药期间不饮酒。 |
| [NHS · 成人布洛芬](https://www.nhs.uk/medicines/ibuprofen-for-adults/) | `ibu-alc` | 大量饮酒会增加布洛芬副作用风险。 |
| [NHS Sheffield · 抗凝监测指南 p.32](https://mot.southyorkshire.icb.nhs.uk/sheffield/files/Sheffield%20Guideline%20ANTICOAGULATION%20MONITORING%20SERVICE%20SOP.pdf#page=32) | `war-apap` | 华法林使用者连续较大剂量服用对乙酰氨基酚可能增强抗凝作用。 |

## 维护与复核

增补药品时先核对本地最新说明书、批准文号、盐型、剂型、有效成分和别名。对规则分别审查“禁忌”“应避免”“需监测”“仅特定剂量适用”的原文，保留出处与核验日期，再由药师确认分级和文案。发布前回归测试两药输入顺序、复方重复、未知药、停用和饮食条件，更新数据及离线缓存版本。
