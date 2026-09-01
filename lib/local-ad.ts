export type Artwork = HTMLVideoElement | HTMLImageElement
export type AdCopy = { headline: string; offer: string; action: string; captions: string[] }

export function download(blob: Blob, name: string) {
  const link = document.createElement("a")
  link.href = URL.createObjectURL(blob)
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 60000)
}

export function drawAd(canvas: HTMLCanvasElement, source: Artwork, copy: AdCopy, progress: number) {
  const ctx = canvas.getContext("2d")!
  const video = source instanceof HTMLVideoElement
  const w = video ? source.videoWidth : source.naturalWidth
  const h = video ? source.videoHeight : source.naturalHeight
  if (!w || !h) return
  const scale = Math.max(canvas.width / w, canvas.height / h)
  ctx.drawImage(source, (canvas.width - w * scale) / 2, (canvas.height - h * scale) / 2, w * scale, h * scale)
  const gradient = ctx.createLinearGradient(0, 590, 0, 1280)
  gradient.addColorStop(0, "transparent")
  gradient.addColorStop(1, "rgba(0,0,0,.94)")
  ctx.fillStyle = gradient
  ctx.fillRect(0, 590, 720, 690)
  const theme = getComputedStyle(document.documentElement)
  const family = theme.getPropertyValue("--font-arabic")
  function text(value: string, y: number, size: number, color = "white") {
    ctx.textAlign = "center"
    ctx.direction = /\p{Script=Arabic}/u.test(value) ? "rtl" : "ltr"
    ctx.font = `600 ${size}px ${family}, sans-serif`
    ctx.fillStyle = color
    ctx.fillText(value, 360, y, 620)
  }
  const lines = copy.captions
  if (lines.length) {
    ctx.fillStyle = "rgba(0,0,0,.72)"
    ctx.fillRect(32, 730, 656, 78)
    text(lines[Math.min(lines.length - 1, Math.floor(progress * lines.length))], 780, 35)
  }
  text(copy.headline, 908, 58)
  text(copy.offer, 988, 43)
  if (copy.action) {
    ctx.fillStyle = theme.getPropertyValue("--primary").trim()
    ctx.beginPath()
    ctx.roundRect(140, 1030, 440, 86, 20)
    ctx.fill()
    text(copy.action, 1086, 36, theme.getPropertyValue("--primary-foreground").trim())
  }
}

// Real-time browser export. A separate narration replaces the clip soundtrack.
export async function recordAd(
  canvas: HTMLCanvasElement, source: Artwork, audio: HTMLAudioElement | null,
  copy: AdCopy, seconds: number, signal: AbortSignal,
) {
  const video = source instanceof HTMLVideoElement ? source : null
  const sound = audio ?? video
  const format = ["video/mp4", "video/webm"].find(type => MediaRecorder.isTypeSupported(type))
  if (!format) throw new Error("No encoder")
  const stream = canvas.captureStream(30)
  const context = sound ? new AudioContext() : null
  try {
    if (sound && context) {
      const destination = context.createMediaStreamDestination()
      context.createMediaElementSource(sound).connect(destination)
      stream.addTrack(destination.stream.getAudioTracks()[0])
      await context.resume()
    }
    const recorder = new MediaRecorder(stream, { mimeType: format, videoBitsPerSecond: 5000000 })
    const chunks: Blob[] = []
    recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data) }
    const result = new Promise<Blob>((resolve, reject) => {
      recorder.onstop = () => resolve(new Blob(chunks, { type: format }))
      recorder.onerror = () => reject(new Error("Recording error"))
    })
    drawAd(canvas, source, copy, 0)
    await Promise.all([video?.play(), audio?.play()])
    recorder.start()
    const start = performance.now()
    const timer = window.setInterval(() => {
      const fraction = (performance.now() - start) / (seconds * 1000)
      drawAd(canvas, source, copy, Math.min(1, fraction))
      if (fraction >= 1 || signal.aborted || document.hidden) {
        if (recorder.state === "recording") recorder.stop()
      }
    }, 1000 / 30)
    try {
      const blob = await result
      if (signal.aborted || document.hidden || !blob.size || performance.now() - start < seconds * 1000 - 50) {
        throw new Error("Interrupted export")
      }
      download(blob, format === "video/mp4" ? "wahaj.mp4" : "wahaj.webm")
    } finally {
      clearInterval(timer)
    }
  } finally {
    video?.pause()
    audio?.pause()
    stream.getTracks().forEach(track => track.stop())
    await context?.close()
  }
}
