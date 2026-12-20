/* Local printed Chinese OCR. Each scan runs in a fresh worker with no persistent image cache. */
(() => {
  'use strict'
  const workerPath = new URL('vendor/ocr/read.js', document.currentScript.src)

  async function render(image, width) {
    // Keep typical printed characters near the LSTM's useful size. Tall pages need a second bound.
    const scale = Math.min(width / image.naturalWidth, width * 2 / image.naturalHeight, 2)
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
    const ctx = canvas.getContext('2d', { alpha: false })
    ctx.fillStyle = 'white'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.imageSmoothingQuality = 'high'
    ctx.filter = 'grayscale(1)'
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
    const png = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'))
    canvas.width = canvas.height = 1
    if (!png) throw new Error('无法处理图片，请裁剪后重试')
    return png.arrayBuffer()
  }

  window.readMedicinePhoto = async (file, onProgress = () => {}) => {
    if (!(file instanceof Blob) || !file.size || file.type === 'image/svg+xml')
      throw new Error('请选择药盒或处方照片')
    if (file.size > 25 * 1024 * 1024) throw new Error('图片超过 25 MB，请裁剪药名区域后重试')
    if (!window.Worker || !window.WebAssembly) throw new Error('设备不支持离线识别，请手动输入')
    const image = new Image()
    const url = URL.createObjectURL(file)
    let worker, timer
    try {
      onProgress(0.02, '读取照片')
      image.src = url
      try { await image.decode() }
      catch { throw new Error('图片无法打开，请使用清晰的 JPG 或 PNG 照片') }
      onProgress(0.08, '准备离线识别')
      const firstImage = await render(image, 768)
      worker = new Worker(workerPath)
      const result = await new Promise((resolve, reject) => {
        timer = setTimeout(() => reject(new Error('识别超时，请裁剪到药名区域后重试')), 60000)
        const fail = () => reject(new Error('离线识别失败，请检查本地资源或手动输入'))
        worker.onerror = fail
        worker.onmessageerror = fail
        let retried = false
        worker.onmessage = async ({ data }) => {
          if (data.error) return fail()
          if (data.retry && !retried) {
            retried = true
            onProgress(0.58, '放大核对小字')
            try {
              const larger = await render(image, 1344)
              worker.postMessage(larger, [larger])
            } catch (error) { reject(error) }
          } else if (typeof data.text === 'string') {
            resolve(data.text.trim())
          } else if (Number.isFinite(data.progress)) {
            onProgress((retried ? 0.58 : 0.15) + data.progress * 0.4, '本机识别文字')
          }
        }
        worker.postMessage(firstImage, [firstImage])
      })
      onProgress(1, '识别完成，请核对原图')
      return result
    } finally {
      clearTimeout(timer)
      worker?.terminate()
      URL.revokeObjectURL(url)
      image.removeAttribute('src')
    }
  }
})()
