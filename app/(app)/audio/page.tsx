import { getTranslator } from "@/lib/i18n/server"
import type { Metadata } from "next"

import { AudioStudio } from "@/components/audio/audio-studio"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslator()
  return { title: t("Audio") }
}

export default function AudioPage() {
  return <AudioStudio />
}
