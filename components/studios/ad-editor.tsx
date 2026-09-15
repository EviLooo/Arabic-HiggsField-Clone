"use client"

import { useEffect, useRef, useState } from "react"
import { useT } from "@/components/language"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { OptionSelect } from "@/components/studio/option-select"
import { captionLines, subtitles } from "@/lib/captions"
import { drawAd, download, recordAd, type Artwork } from "@/lib/local-ad"

function loadMedia(url: string, kind: "video" | "audio" | "image") {
  return new Promise<Artwork | HTMLAudioElement>((resolve, reject) => {
    const element = kind === "image" ? new Image() : document.createElement(kind)
    element.onerror = () => reject(new Error("Media unavailable"))
    if (element instanceof HTMLImageElement) element.onload = () => resolve(element)
    else {
      element.preload = "auto"
      element.onloadeddata = () => resolve(element)
    }
    element.src = url
  })
}

type Asset = { name: string; url: string; kind: "image" | "video" | "audio" }

function useAsset() {
  const [asset, set] = useState<Asset>()
  useEffect(() => () => { if (asset) URL.revokeObjectURL(asset.url) }, [asset])
  function choose(file?: File) {
    if (!file) return set(undefined)
    const kind = file.type.startsWith("video/") ? "video" : file.type.startsWith("audio/") ? "audio" : "image"
    set({ name: file.name, kind, url: URL.createObjectURL(file) })
  }
  return { asset, choose }
}

export function AdEditor() {
  const t = useT()
  const canvas = useRef<HTMLCanvasElement>(null)
  const artwork = useRef<Artwork | null>(null)
  const controller = useRef<AbortController | null>(null)
  const [headline, setHeadline] = useState("")
  const [offer, setOffer] = useState("")
  const [action, setAction] = useState("")
  const [script, setScript] = useState("")
  const [length, setLength] = useState(5)
  const [clipLength, setClipLength] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [ready, setReady] = useState(false)
  const [position, setPosition] = useState(0)
  const { asset, choose } = useAsset()
  const { asset: narration, choose: chooseAudio } = useAsset()
  const url = asset?.url ?? "/wahaj-art/studios/formats/product-shot.jpg"
  const kind = asset?.kind ?? "image"
  const seconds = clipLength || length
  const captions = captionLines(script)

  useEffect(() => () => controller.current?.abort(), [])
  useEffect(() => {
    let active = true
    loadMedia(url, kind).then(media => {
      if (!active || media instanceof HTMLAudioElement) return
      if (media instanceof HTMLVideoElement && (!Number.isFinite(media.duration) || media.duration > 60)) {
        throw new Error("Clip too long")
      }
      artwork.current = media
      setClipLength(media instanceof HTMLVideoElement ? media.duration : 0)
      setReady(true)
    }).catch(() => { if (active) setError("Choose a valid image or a video up to 60 seconds.") })
    return () => { active = false }
  }, [url, kind])

  useEffect(() => {
    const source = artwork.current
    const target = canvas.current
    if (!ready || !source || !target || busy) return
    const render = () => drawAd(target, source, { headline, offer, action, captions: captionLines(script) }, position)
    if (source instanceof HTMLVideoElement) {
      source.onseeked = render
      source.currentTime = position * source.duration
    }
    render()
    let active = true
    document.fonts.ready.then(() => { if (active) render() })
    return () => {
      active = false
      if (source instanceof HTMLVideoElement) source.onseeked = null
    }
  }, [ready, headline, offer, action, script, position, busy])

  async function save() {
    if (!canvas.current || busy) return
    const abort = new AbortController()
    controller.current = abort
    setBusy(true)
    setError("")
    try {
      const [media, audio] = await Promise.all([
        loadMedia(url, kind),
        narration && loadMedia(narration.url, "audio"),
        document.fonts.ready,
      ])
      if (abort.signal.aborted || media instanceof HTMLAudioElement) return
      const voice = audio instanceof HTMLAudioElement ? audio : null
      if (voice && (!Number.isFinite(voice.duration) || voice.duration > seconds)) {
        setError("The narration exceeds the clip length. Shorten it or increase duration.")
        return
      }
      await recordAd(canvas.current, media, voice, { headline, offer, action, captions }, seconds, abort.signal)
    } catch {
      setError("Export interrupted. Keep the tab visible and try again in Chrome.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="relative mx-auto grid w-full max-w-190 items-center gap-6 rounded-2xl border bg-card p-5 sm:grid-cols-[minmax(0,1fr)_15rem]">
      <fieldset disabled={busy} className="flex min-w-0 flex-col gap-3">
        <p className="text-sm text-muted-foreground">{t("Edit a sample or choose your own media. Files stay in this browser.")}</p>
        <Label htmlFor="ad-visual">{t("Photo or video")}</Label>
        <Label htmlFor="ad-visual" className="cursor-pointer overflow-hidden rounded-lg border bg-muted p-2.5 focus-within:ring-2 focus-within:ring-primary">
          <span className="truncate">{asset?.name ?? t("Choose a file")}</span>
          <input id="ad-visual" className="sr-only" type="file" accept="image/*,video/*" onChange={event => {
          setReady(false)
          setError("")
          setPosition(0)
          choose(event.target.files?.[0])
          event.target.value = ""
        }} />
        </Label>
        {asset && <Button size="sm" variant="ghost" onClick={() => {
          setReady(false)
          setError("")
          setPosition(0)
          choose()
        }}>{t("Use sample")}</Button>}
        <Input dir="auto" value={headline} maxLength={48} aria-label={t("Headline")} placeholder={t("Headline")} onChange={e => setHeadline(e.target.value)} />
        <Input dir="auto" value={offer} maxLength={42} aria-label={t("Offer or price")} placeholder={t("Offer or price")} onChange={e => setOffer(e.target.value)} />
        <Input dir="auto" value={action} maxLength={24} aria-label={t("Call to action")} placeholder={t("Call to action")} onChange={e => setAction(e.target.value)} />
        <Label htmlFor="ad-voice">{t("Narration replaces original audio (optional)")}</Label>
        <Label htmlFor="ad-voice" className="cursor-pointer overflow-hidden rounded-lg border bg-muted p-2.5 focus-within:ring-2 focus-within:ring-primary">
          <span className="truncate">{narration?.name ?? t("Choose a file")}</span>
          <input id="ad-voice" className="sr-only" type="file" accept="audio/*" onChange={event => {
            chooseAudio(event.target.files?.[0])
            event.target.value = ""
          }} />
        </Label>
        {narration && <Button size="sm" variant="ghost" onClick={() => chooseAudio()}>{t("Remove narration")}</Button>}
        {narration && <audio className="w-full" controls src={narration.url} />}
        <Textarea value={script} maxLength={1500} aria-label={t("Captions")} placeholder={t("Captions, one line per equal time slot")} onChange={e => setScript(e.target.value)} />
        <div className="flex flex-wrap items-center gap-2">
          {clipLength ? <span>{clipLength.toFixed(1)}{t("s")}</span> : (
            <OptionSelect label={t("Duration")} value={length} className="w-auto" onValueChange={setLength}
              options={[5, 10, 15, 30].map(value => ({ value, label: String(value) + t("s") }))} />
          )}
          <Button disabled={!ready || busy} onClick={save}>{t(busy ? "Exporting… Keep this tab visible" : "Export video")}</Button>
          <Button variant="outline" disabled={!ready || !captions.length}
            onClick={() => download(new Blob([subtitles(captions, seconds)], { type: "text/plain;charset=utf-8" }), "wahaj.srt")}>
            SRT
          </Button>
        </div>
        {error && <p role="alert" className="text-sm text-destructive">{t(error)}</p>}
      </fieldset>
      <div className="mx-auto flex w-full max-w-60 flex-col gap-2 max-sm:order-first max-sm:max-w-40">
        <canvas ref={canvas} hidden={!ready} width={720} height={1280} className="aspect-9/16 w-full rounded-xl bg-black" aria-label={t("Ad preview")} />
        <input type="range" dir="ltr" className="accent-primary" aria-label={t("Seek")} min={0} max={1} step={0.01} value={position} disabled={busy} onChange={e => setPosition(Number(e.target.value))} />
      </div>
    </section>
  )
}
