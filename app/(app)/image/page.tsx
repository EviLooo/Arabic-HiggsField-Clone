import { getTranslator } from "@/lib/i18n/server"
import type { Metadata } from "next"

import { ImageStudio } from "@/components/image/image-studio"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslator()
  return { title: t("Image") }
}

export default function ImagePage() {
  return <ImageStudio />
}
