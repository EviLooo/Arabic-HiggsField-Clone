import { LocalSession, MemberSession } from "@/components/studio-session"
import { preview } from "@/lib/preview"
import { TabBar } from "@/components/tab-bar"
import { TopNav } from "@/components/top-nav"

export default function AppLayout({ children }: LayoutProps<"/">) {
  const Session = preview ? LocalSession : MemberSession
  return (
    <Session>
      <TopNav />
      <main className="flex min-h-0 flex-1 flex-col">{children}</main>
      <TabBar />
    </Session>
  )
}
