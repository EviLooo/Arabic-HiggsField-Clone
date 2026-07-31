import { getTranslator } from "@/lib/i18n/server"
import type { Metadata } from "next"

import { CinemaStudio } from "@/components/studios/cinema-studio"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslator()
  return { title: t("Cinema Studio") }
}

export default function CinemaStudioPage() {
  return <CinemaStudio />
}
