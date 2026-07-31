"use client"

import { createContext, useContext, useTransition } from "react"
import { useRouter } from "next/navigation"
import { DirectionProvider } from "@base-ui/react/direction-provider"
import { LanguagesIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { translator, localeCookie, type Locale } from "@/lib/i18n"

const Language = createContext<Locale>("ar")
export const useLocale = () => useContext(Language)
export const useT = () => translator(useLocale())

export function LanguageProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return (
    <Language.Provider value={locale}>
      <DirectionProvider direction={locale === "ar" ? "rtl" : "ltr"}>
        {children}
      </DirectionProvider>
    </Language.Provider>
  )
}

export function LanguageSwitch() {
  const next = useLocale() === "ar" ? "en" : "ar"
  const router = useRouter()
  const [pending, start] = useTransition()
  return (
    <Button variant="ghost" size="sm" lang={next} disabled={pending}
      onClick={() => {
        document.cookie = `${localeCookie}=${next}; Path=/; Max-Age=31536000; SameSite=Lax`
        start(() => router.refresh())
      }}>
      <LanguagesIcon aria-hidden="true" />
      {next === "ar" ? "العربية" : "English"}
    </Button>
  )
}
