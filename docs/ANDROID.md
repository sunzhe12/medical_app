# 药安伴 Android 演示包

## 安装与使用

将 `release/药安伴.apk` 传到 Android 测试手机，使用系统文件管理器打开，核对来源后按系统提示安装。只对可信文件和本次安装授予必要许可。包名为 `cn.yaoanban.offline`，版本为 `1.0-demo`。最低系统 Android 8，建议使用 Android 12 及以上和近期更新的系统 WebView。演示包使用本机临时测试签名，仅供黑客松验证。

打开飞行模式后首次启动即可使用内置规则和 OCR。无需运行电脑端服务器。首次显示演示档案，真实用药不可按演示结果自行决定。建议用合成样例和虚构档案测试。

1. 从「拍照识药」选择药盒或处方样例，核对原文、候选名称、剂量和频次，逐项勾选后才可入档。
2. 拍照时调用系统相机。选图时调用本机文档选择器。相机不可用时会尝试打开本机选图。
3. 「手动添加」中的麦克风按钮只在点按后申请录音权限。Android 12 以上且已有设备端中文识别能力才可使用。没有适用服务、权限被拒绝或断网时服务报错均可手动检索。不会切换到普通云端识别。
4. 在「就诊清单」中可调起系统打印服务。优先在本机预览或选择本地 PDF 目标，避免将个人信息发送给网络打印机。
5. 系统返回键先关闭弹窗，再回首页，最后退出。切换到个人档案不会合并演示数据。清除应用存储或卸载会删除档案。

## 隐私边界

- APK 仅声明 `RECORD_AUDIO`，没有互联网、摄像头和读写整个相册的权限。相机通过临时授权 URI 写入本应用私有缓存，识别结束、取消、页面退出或进程下次启动时清理。异常中断后缓存文件可能暂存至下一次启动。
- 药品清单存入应用的 WebView 本地存储，演示版未另做数据库加密。系统备份已禁用。系统相机、文件管理器、输入法、语音服务和打印服务是独立组件，需另行检查其隐私设置。
- 网页和识别资源从 APK 内置文件提供，应用拦截保留的 `https://appassets.androidplatform.net/` 地址，仅允许同域静态资源。此域名充当本地页面的安全来源。应用禁止外网加载。脚本桥只提供相机临时文件清理、离线语音和打印。
- 参考 Android 官方的[本地内容加载](https://developer.android.com/develop/ui/views/layout/webapps/load-local-content)、[选图回调](https://developer.android.com/reference/android/webkit/WebChromeClient)、[相机输出](https://developer.android.com/reference/android/provider/MediaStore)、[离线语音](https://developer.android.com/reference/android/speech/SpeechRecognizer)与[打印接口](https://developer.android.com/reference/android/webkit/WebView)。

## 编译与验证

Windows 电脑在项目根目录运行以下命令。构建只需 Python 3、JDK 17、Android SDK Platform 35 和 Build Tools 35.0.0，无需联网或 Gradle。

```powershell
python android/build.py
```

本次构建将工具隔离在 `%TEMP%\yaoanban-35-zulu17-78865bdb`。若临时目录已清理或换机，请安装上述工具，并将 `JAVA_HOME` 和 `ANDROID_HOME` 指向本机 JDK 与 SDK 根目录再运行。工具分别来自 [Azul JDK](https://www.azul.com/downloads/) 和 [Google Android SDK](https://developer.android.com/tools/releases/build-tools)，下载后按各自官方元数据校验。编译步骤包括 [AAPT2](https://developer.android.com/tools/aapt2)、javac、D8、zipalign 和 [apksigner](https://developer.android.com/tools/apksigner)。

构建脚本自动核验入口 Activity、最低系统与目标版本、权限列表、APK 签名、对齐以及每份 Web 资源字节。首次会在临时工具目录生成测试签名密钥，不会打进 APK 或项目源文件。丢失该密钥后重新打包会更换签名，相同包名无法覆盖安装。切勿将此测试密钥用于正式发布。

如本机已配置 Node.js、Playwright、JSZip 和 Chrome，可执行以下测试。

```powershell
node android/check-ui.cjs
```

测试在断网 Chromium 手机视口中直接从 APK 读取页面、模型与样例，模拟系统回调，检查两种图片输入、OCR 复核、语音文本回填、打印和返回行为。本轮通过编译、签名和包内网页模拟核验。**尚未完成 Android 真机测试**，系统相机、厂商文档选择器、离线语音引擎、系统打印、手势返回与不同 WebView 版本仍需实测。
