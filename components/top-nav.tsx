import { getTranslator } from "@/lib/i18n/server"
import Link from "next/link"

import { AccountActions } from "@/components/account-actions"
import { Logo } from "@/components/logo"
import { NavLink } from "@/components/nav-link"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const navItemClass = cn(
  buttonVariants({ variant: "ghost" }),
  "rounded-md px-3 text-subtle data-active:bg-secondary data-active:text-foreground"
)

export async function TopNav() {
  const t = await getTranslator()
  return (
    <header className="flex h-15 shrink-0 items-center justify-between gap-3 px-4">
      <div className="flex items-center gap-5">
        <Link href="/" className="rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
          {/* The mark alone until there is room for the name. */}
          <Logo className="max-lg:[&>span:last-child]:hidden" />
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
