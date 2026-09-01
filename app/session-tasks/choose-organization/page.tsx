import Link from "next/link"
import { Logo } from "@/components/logo"
import { Suspense } from "react"
import { TaskChooseOrganization } from "@clerk/nextjs"

/**
 * Every member works inside an organization, which owns the credits and the
 * library. Clerk sends signed-in users without one here to create or join it.
 */
export default function ChooseOrganizationPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 px-4 py-6">
      <Link href="/"><Logo /></Link>
      <Suspense>
        <TaskChooseOrganization redirectUrlComplete="/" />
      </Suspense>
    </div>
  )
}
