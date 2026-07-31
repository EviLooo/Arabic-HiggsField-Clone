import { getTranslator } from "@/lib/i18n/server"
import type { Metadata } from "next"

import { StudioGenerations } from "@/components/studios/studio-generations"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslator()
  return { title: t("My generations · Cinema Studio") }
}

export default async function CinemaGenerationsPage() {
  const t = await getTranslator()
  return (
    <StudioGenerations
      kind="cinema"
      title={t("My generations")}
      unit="shot"
      empty={t("Shots your organization directs show up here.")}
    />
  )
}
