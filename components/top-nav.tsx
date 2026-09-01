import { getTranslator } from "@/lib/i18n/server"
import Link from "next/link"

import { AccountActions } from "@/components/account-actions"
import { preview } from "@/lib/preview"
import { Logo } from "@/components/logo"
import { NavLink } from "@/components/nav-link"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const navItemClass = cn(
  buttonVariants({ variant: "ghost" }),
  "rounded-md px-2 lg:px-3 text-subtle data-active:bg-primary/10 data-active:text-primary"
)

export async function TopNav() {
  const t = await getTranslator()
  return (
    <header className="flex h-17 shrink-0 items-center justify-between gap-2 px-4 sm:px-6">
      <div className="flex items-center gap-3 lg:gap-6">
        <Link href="/" className="rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
          {/* The mark alone until there is room for the name. */}
          <Logo compact={!preview} />
        </Link>
        <nav aria-label={t("Main")} className="flex items-center gap-1 max-md:hidden">
          <NavLink href="/" exact className={navItemClass}>
            {t("Explore")}
          </NavLink>
          <NavLink href="/video" className={navItemClass}>
            {t("Video")}
          </NavLink>
          <NavLink href="/image" className={navItemClass}>
            {t("Image")}
          </NavLink>
          <NavLink href="/audio" className={navItemClass}>
            {t("Audio")}
          </NavLink>
          <NavLink href="/studios" className={navItemClass}>
            {t("Studios")}
          </NavLink>
        </nav>
      </div>
      <div className="flex items-center gap-2 sm:gap-2.5">
        <AccountActions />
      </div>
    </header>
  )
}
