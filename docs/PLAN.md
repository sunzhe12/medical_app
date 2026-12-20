# 药安伴 · 黑客松开发计划

## 先调研，再实现

2026-12-20 04:34（北京时间）开始。工作区为空。本机有 Python、Node、Chrome、Playwright 和 Tesseract.js，未发现 PATH 内的 Android SDK / JDK。优先做可离线安装的手机 Web 应用，并尝试本地构建 Android 安装包。仅使用公开资料和合成样例，无需训练或上传处方。

- [FDA 对乙酰氨基酚用药提示](https://www.fda.gov/drugs/safe-use-over-counter-pain-relievers-and-fever-reducers/acetaminophen)与[张掖市政府用药提醒](https://www.zhangye.gov.cn/zjj/dzdt/tzgg/202212/t20221213_955187.html)支持从不同包装追溯到共同成分。品牌对应具体制剂，同品牌系列不能直接等同。
- [辛伐他汀说明书](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=8f55d5de-5a4f-4a39-8c84-c53976dd6af9)和 [NHS](https://www.nhs.uk/medicines/simvastatin/)提示需具体区分抗生素及西柚汁。[头孢替坦说明书](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=bd22c66b-8a1c-44c8-b5b6-3ab0ce5c800e)给出特定药品饮酒时间窗。仅在来源明确时写时间。
- [MDN 离线缓存](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Offline_and_background_operation)、[拍照输入](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/capture)、[本地语音包](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition/install_static)和 [Tesseract.js 本地部署](https://github.com/naptha/tesseract.js/blob/master/docs/local-installation.md)支持纯端侧方案。网页需在 HTTPS 或 localhost 完成资源缓存后再断网。语音仅在确认设备自带离线中文能力时开放。

## 交付顺序与验收

1. **规则库**。维护药品、成分、别名、来源和药物配伍、慢病用药、食物三组规则，重复表从成分反向生成。覆盖抗凝、糖尿病、高血压、感冒药和至少一例有证据的间隔建议。每条结果保留证据和适用范围，不提供剂量决策。
2. **识别与复核**。拍药盒 / 处方或选择相册，缩放后由本地中文 OCR 转文字。拆分通用名、商品名、剂量和频次候选，逐项核实后才能入档。未知药只能标记未覆盖。允许手动检索、修改和删除。禁止把识别的包装规格自动当作每次剂量。
3. **交互与引擎**。以大字、图标、文字分级呈现首页、风险详情、清单和就诊视图。新增或编辑时与当前在用药做两两检查，饮食单独切换。高危明确避免自行合用，注意给出行动，绿色仅指已收录规则未命中。未覆盖、少于两种药、无药三种状态单独处理。停用记录留档且不参与检查。
4. **本机数据**。单设备本地持久化清单，支持演示数据、清空、停用和恢复，医生页展示当前用药及风险，支持打印。图片和识别原文不持久化，无账号、统计脚本或远程推理。演示数据独立标识，禁止覆盖个人档案。
5. **离线交付**。提供一键本地启动、PWA Manifest、版本化预缓存和自制示例图。并行验证无网络权限 Android WebView 打包路径。构建工具下载受限时保留可复现工程。项目提供运行说明、数据证据、路演脚本与限制。
6. **验证**。Node 测试别名、复方、多药、停用、未知、饮食、剂量和频次。Chrome 手机视口实测输入→风险→档案→重载，断网重载后识别样例，查外部请求与横向溢出。核查 APK 的签名及权限（若生成），记录未做的真机实测。

## 现场演示目标

在 90 秒内从样例清单添加另一盒药，指出共同成分与药师复核动作，再展示饮食提醒及医生摘要。实测结果与待验证事项持续写入 PROGRESS.md。只用于原型展示，正式使用前需要本地药师审校、规则更新机制、隐私安全评估与真实设备测试。
