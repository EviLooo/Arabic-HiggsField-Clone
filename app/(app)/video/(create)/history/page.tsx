import { getTranslator } from "@/lib/i18n/server"
import type { Metadata } from "next"

import { MobilePane } from "@/components/studio/studio-layout"
import { JobFeed } from "@/components/video/job-feed"
import { PanelHeader, PanelTabs } from "@/components/video/panel"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslator()
  return { title: t("Video history") }
}

export default function HistoryPage() {
  return (
    <>
      <MobilePane />
      <PanelHeader>
        <PanelTabs />
      </PanelHeader>
      <JobFeed kind="video" />
    </>
  )
}
