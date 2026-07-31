import { getTranslator } from "@/lib/i18n/server"
import type { Metadata } from "next"

import { StudioGenerations } from "@/components/studios/studio-generations"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslator()
  return { title: t("My generations · Lipsync Studio") }
}

export default async function LipsyncGenerationsPage() {
  const t = await getTranslator()
  return (
    <StudioGenerations
      kind="lipsync"
      title={t("My generations")}
      unit="video"
      empty={t("Talking videos your organization makes show up here.")}
    />
  )
}
