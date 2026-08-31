"use client"

import { AdEditor } from "@/components/studios/ad-editor"
import { Button } from "@/components/ui/button"
import { useT } from "@/components/language"
import { useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { CheckIcon, SparkleIcon } from "lucide-react"

import { GenerateButton } from "@/components/studio/generate-button"
import { OptionSelect } from "@/components/studio/option-select"
import { UploadSlot } from "@/components/studio/upload-slot"
import {
  Composer,
  ComposerPrompt,
  pillSelectClass,
} from "@/components/studios/composer"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import {
  MARKETING_DURATIONS,
  MARKETING_MODEL,
  toCredits,
  type AspectRatio,
  type Resolution,
} from "@/lib/catalog"
import type { MarketingSettings } from "@/lib/generation"
import { pickedFormat } from "@/lib/studio-draft"
import {
  MARKETING_ASPECT_RATIOS,
  MARKETING_FORMATS,
  MARKETING_MAX_PRODUCTS,
  formatImage,
} from "@/lib/studios"
import type { Upload } from "@/lib/upload"

const starters = [
  { title: "Oud", format: "product-shot",
    ar: "لقطة قريبة لزجاجة العطر على خشب داكن. ينعكس ضوء جانبي دافئ على الغطاء، ثم تقترب الكاميرا ببطء من اسم العطر.",
    en: "A close shot of the perfume on dark wood. Warm side light reflects on the cap as the camera moves toward the label." },
  { title: "Iftar", format: "tv-spot",
    ar: "مائدة إفطار عند الغروب، بجانبها تمر وماء. تنتقل الكاميرا بهدوء نحو المنتج في وسط المائدة.",
    en: "An iftar table at sunset with dates and water. The camera glides toward the product in the center." },
  { title: "Eid gift", format: "unboxing",
    ar: "يدان تفتحان هدية العيد تحت ضوء الصباح. لقطة علوية تكشف تفاصيل المنتج ثم لقطة قريبة للعبوة الأصلية.",
    en: "Hands open an Eid gift in morning light. Reveal the product from above and cut to a close-up of the original packaging." },
] as const

const slotClass =
  "h-18 w-19.5 shrink-0 rounded-xl sm:h-auto [&>span:last-of-type]:font-heading [&>span:last-of-type]:text-[10px]/3.5 [&>span:last-of-type]:tracking-[0.04em] [&>span:last-of-type]:uppercase"

/**
 * Marketing Studio: add photos of the product, pick an ad format from the
 * cards, optionally brief it in the composer, and generate.
 */
export function MarketingStudio() {
  const t = useT()
  const router = useRouter()
  const [mode, setMode] = useState("ai")
  const [visited, setVisited] = useState(false)
  // Explore can open the studio with a format already picked.
  const [format, setFormat] = useState(
    () => pickedFormat() ?? MARKETING_FORMATS[0].id
  )
  const [products, setProducts] = useState<Upload[]>([])
  /** How many product photos are uploading right now. */
  const [uploading, setUploading] = useState(0)
  const [brief, setBrief] = useState("")
  const [duration, setDuration] = useState<number>(MARKETING_DURATIONS[0])
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>("9:16")
  const [resolution, setResolution] = useState<Resolution>("720p")

  // A photo still uploading is not in `products` yet: Generate waits for it,
  // or the ad would be made, and charged, from the earlier photos alone.
  const settings: MarketingSettings | null =
    products.length > 0 && uploading === 0
      ? {
          kind: "marketing",
          prompt: brief.trim(),
          format,
          products: products.map((product) => product.key),
          duration,
          aspectRatio,
          resolution,
        }
      : null

  return (
    <>
      {/* The studio's own light, behind the hero. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-130 bg-linear-to-b from-primary/11 to-transparent"
      />

      <div className="relative flex flex-col items-center gap-4 pt-4 lg:pt-6">
        <p className="text-[13px]/4 font-semibold tracking-[0.08em] text-muted-foreground uppercase">
          {t("Marketing Studio")}
        </p>
        <h1 className="max-w-190 text-center font-heading text-[30px]/8.5 font-bold tracking-[-0.02em] uppercase sm:text-[44px]/12 xl:text-[56px]/14.5">
          {t("From product photo to video ad")}
        </h1>
      </div>

      <ToggleGroup
        className="relative mx-auto" variant="outline" spacing={2}
        aria-label={t("Workspace")} value={[mode]} onValueChange={([next]) => {
          if (next) {
            setMode(String(next))
            setVisited(true)
          }
        }}
      >
        <ToggleGroupItem value="ai">{t("AI generation")}</ToggleGroupItem>
        <ToggleGroupItem value="local">{t("Local editor")}</ToggleGroupItem>
      </ToggleGroup>
      {visited && <div hidden={mode !== "local"}><AdEditor /></div>}
      <div hidden={mode !== "ai"} className="flex flex-col gap-6">
        <Composer>
          <div className="flex min-w-0 flex-1 flex-col gap-3.5">
            {!brief && (
              <div className="flex flex-wrap gap-1">
                {starters.map(item => (
                  <Button key={item.title} variant="secondary" size="xs"
                    onClick={() => {
                      setBrief(t.locale === "ar" ? item.ar : item.en)
                      setFormat(item.format)
                    }}>
                    {t(item.title)}
                  </Button>
                ))}
              </div>
            )}
            <ComposerPrompt
              value={brief}
              maxLength={2000}
              onChange={(event) => setBrief(event.target.value)}
              placeholder={t("Describe what happens in the ad, or leave it to the format")}
              aria-label={t("Brief")}
            />
            <div className="flex flex-wrap items-center gap-1.5">
              <OptionSelect
                label={t("Format")}
                value={format}
                onValueChange={setFormat}
                options={MARKETING_FORMATS.map((candidate) => ({
                  value: candidate.id,
                  label: candidate.name,
                  description: candidate.description,
                }))}
                className={pillSelectClass}
              />
              <OptionSelect
                label={t("Aspect ratio")}
                value={aspectRatio}
                onValueChange={setAspectRatio}
                options={MARKETING_ASPECT_RATIOS.map((value) => ({
                  value,
                  label: value,
                }))}
                className={pillSelectClass}
              />
              <OptionSelect
                label={t("Resolution")}
                value={resolution}
                onValueChange={setResolution}
                options={MARKETING_MODEL.resolutions.map((value) => ({
                  value,
                  label: value,
                }))}
                className={pillSelectClass}
              />
              <OptionSelect
                label={t("Duration")}
                value={duration}
                onValueChange={setDuration}
                options={MARKETING_DURATIONS.map((value) => ({
                  value,
                  label: `${value}${t("s")}`,
                }))}
                className={pillSelectClass}
              />
            </div>
          </div>

          <div className="flex shrink-0 gap-2">
            {products.map((product) => (
              <UploadSlot
                key={product.key}
                kind="image"
                label={t("Product")}
                value={product}
                onChange={() =>
                  setProducts((current) =>
                    current.filter((candidate) => candidate.key !== product.key)
                  )
                }
                className={slotClass}
              />
            ))}
            {products.length < MARKETING_MAX_PRODUCTS && (
              <UploadSlot
                // A fresh slot after each upload.
                key={products.length}
                kind="image"
                label={products.length === 0 ? t("Product") : t("Add photo")}
                value={null}
                // Appended to the list as it is when the upload lands, so a
                // photo removed in the meantime is not brought back.
                onChange={(upload) =>
                  upload && setProducts((current) => [...current, upload])
                }
                onUploadingChange={(busy) =>
                  setUploading((count) => count + (busy ? 1 : -1))
                }
                className={slotClass}
              />
            )}
          </div>

          <GenerateButton
            tall
            settings={settings}
            estimate={toCredits(
              duration * MARKETING_MODEL.usdPerSecond(resolution, true) + 0.01,
            )}
            onStarted={() => {
              setProducts([])
              setBrief("")
              router.push("/studios/marketing/generations")
            }}
          />
        </Composer>

        <div className="relative flex flex-col items-center gap-3.5">
          <h2 className="flex items-center gap-2 text-[15px]/5 font-semibold">
            <SparkleIcon
              aria-hidden="true"
              className="size-3.5 fill-primary text-primary"
            />
            {t("Pick a format")}
          </h2>

          <ToggleGroup
            value={[format]}
            onValueChange={([next]) => next && setFormat(next as string)}
            spacing={3}
            aria-label={t("Format")}
            className="grid w-full grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))] items-stretch sm:grid-cols-[repeat(auto-fill,minmax(11rem,1fr))]"
          >
            {MARKETING_FORMATS.map((candidate, index) => (
              <ToggleGroupItem
                key={candidate.id}
                value={candidate.id}
                className="group/format relative h-auto min-w-0 flex-col items-start justify-end overflow-clip rounded-xl border-2 border-transparent p-3 text-start whitespace-normal aspect-3/4 aria-pressed:border-primary"
              >
                <Image
                  src={formatImage(candidate.id)}
                  alt=""
                  fill
                  priority={index === 0}
                  sizes="(min-width: 1280px) 17vw, (min-width: 640px) 33vw, 50vw"
                  className="object-cover"
                />
                {/* Darkens the bottom of the artwork so the name stays readable. */}
                <span className="absolute inset-x-0 bottom-0 h-[55%] bg-linear-to-b from-transparent to-background/90" />
                <span className="absolute top-2.5 right-2.5 hidden size-5.5 items-center justify-center rounded-full bg-primary text-primary-foreground group-aria-pressed/format:flex">
                  <CheckIcon
                    aria-hidden="true"
                    className="size-3"
                    strokeWidth={3.5}
                  />
                </span>
                <span className="relative font-heading text-base/5 font-bold uppercase group-aria-pressed/format:text-primary">
                  {t(candidate.name)}
                </span>
                <span className="relative text-xs/4 font-normal text-soft">
                  {t(candidate.description)}
                </span>
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      </div>
    </>
  )
}
