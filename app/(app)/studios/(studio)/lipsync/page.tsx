import { getTranslator } from "@/lib/i18n/server"
import type { Metadata } from "next"

import { LipsyncStudio } from "@/components/studios/lipsync-studio"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslator()
  return { title: t("Lipsync Studio") }
}

export default function LipsyncStudioPage() {
  return <LipsyncStudio />
}
