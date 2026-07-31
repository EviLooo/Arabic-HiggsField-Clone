import { getTranslator } from "@/lib/i18n/server"
import { preview } from "@/lib/preview"
import { Suspense } from "react"
import type { Metadata } from "next"
import { PricingTable } from "@clerk/nextjs"

import { ScrollArea } from "@/components/ui/scroll-area"
import {
  CREDIT_USD,
  IMAGE_MODELS,
  MARGIN,
  SPEECH_MODELS,
  VIDEO_MODELS,
  formatCredits,
  toCredits,
} from "@/lib/catalog"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslator()
  return { title: t("Plans") }
}

const seedance = VIDEO_MODELS[0]
const wan = VIDEO_MODELS.find((model) => model.id.includes("wan"))!

/** What typical generations cost, worked out from the same prices we charge. */
const examples = [
  {
    label: `${wan.name} video · 5s · 720p`,
    credits: toCredits(5 * wan.usdPerSecond("720p", true)),
  },
  {
    label: `${seedance.name} video · 5s · 720p`,
    credits: toCredits(5 * seedance.usdPerSecond("720p", true)),
  },
  {
    label: `${IMAGE_MODELS[0].name} image`,
    credits: toCredits(IMAGE_MODELS[0].usdPerImage),
  },
  {
    label: `${SPEECH_MODELS[0].name} voiceover · 500 characters`,
    credits: toCredits(500 * SPEECH_MODELS[0].usdPerChar),
  },
]

export default async function PricingPage() {
  const t = await getTranslator()
  return (
    <ScrollArea className="min-h-0 flex-1">
      <div className="flex flex-col items-center gap-8 px-4 pt-10 pb-12">
        <div className="flex flex-col items-center gap-2.5 text-center">
          <h1 className="font-heading text-[28px]/8 font-bold sm:text-[40px]/11 tracking-[-0.02em] uppercase">
            {t("Plans for teams")}
          </h1>
          <p className="text-sm/5 text-muted-foreground">
            {t("One shared pool of credits for your organization. Every member generates from it.")}
          </p>
        </div>

        <div className="w-full max-w-270">
          {/* The table reads the session, so it streams in. */}
          <Suspense>
            {!preview && <PricingTable for="organization" newSubscriptionRedirectUrl="/credits" />}
          </Suspense>
        </div>

        <section className="flex w-full max-w-270 flex-col gap-3.5 rounded-[16px] border bg-panel px-6 py-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-heading text-base font-bold uppercase">
              {t("What a credit buys")}
            </h2>
            <p className="text-[13px] text-muted-foreground">
              {t.locale === "ar"
                ? `سعر النقطة ${CREDIT_USD.toFixed(2)} دولار. تُحسب التكلفة بسعر النموذج مضافًا إليه ${Math.round((MARGIN - 1) * 100)}%.`
                : `One credit costs $${CREDIT_USD.toFixed(2)}. Generations cost the model's price plus ${Math.round((MARGIN - 1) * 100)}%.`}
            </p>
          </div>
          <ul className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {examples.map((example) => (
              <li
                key={t.locale === "ar" ? example.label.replace(" video · 5s", " · فيديو 5 ث").replace(" image", " · صورة").replace(" voiceover · 500 characters", " · تعليق صوتي من 500 حرف") : example.label}
                className="flex flex-col gap-1 rounded-[12px] bg-card p-3.5"
              >
                <span className="text-[13px] text-muted-foreground">
                  {t.locale === "ar" ? example.label.replace(" video · 5s", " · فيديو 5 ث").replace(" image", " · صورة").replace(" voiceover · 500 characters", " · تعليق صوتي من 500 حرف") : example.label}
                </span>
                <span className="text-[15px] font-semibold">
                  {formatCredits(example.credits, t.locale)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </ScrollArea>
  )
}
