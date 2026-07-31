import { getTranslator } from "@/lib/i18n/server"
import type { Metadata } from "next"

import { MobilePane } from "@/components/studio/studio-layout"
import { PresetPicker } from "@/components/video/preset-picker"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslator()
  return { title: t("Choose a preset") }
}

export default function PresetPickerPage() {
  return (
    <>
      <MobilePane />
      <PresetPicker />
    </>
  )
}
