import { getTranslator } from "@/lib/i18n/server"
import type { Metadata } from "next"

import { EditRail } from "@/components/video/edit-rail"
import { JobFeed } from "@/components/video/job-feed"
import { Panel, PanelHeader } from "@/components/video/panel"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslator()
  return { title: t("Edit video") }
}

export default async function EditVideoPage() {
  const t = await getTranslator()
  return (
    <>
      <EditRail />
      <Panel>
        <PanelHeader>
          <h1 className="font-heading text-lg/5.5 font-bold uppercase">{t("History")}</h1>
        </PanelHeader>
        <JobFeed kind="video-edit" />
      </Panel>
    </>
  )
}
