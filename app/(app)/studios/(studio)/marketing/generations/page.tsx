import { getTranslator } from "@/lib/i18n/server"
import type { Metadata } from "next"

import { StudioGenerations } from "@/components/studios/studio-generations"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslator()
  return { title: t("My generations · Marketing Studio") }
}

export default async function MarketingGenerationsPage() {
  const t = await getTranslator()
  return (
    <StudioGenerations
      kind="marketing"
      title={t("My generations")}
      unit="ad"
      empty={t("Ads your organization makes show up here.")}
    />
  )
}
