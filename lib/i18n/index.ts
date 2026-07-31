import arabic from "./ar.json"

export type Locale = "ar" | "en"
export const localeCookie = "studio-locale"
export const resolveLocale = (value?: string): Locale => value === "en" ? "en" : "ar"

export function translator(locale: Locale) {
  const translate = (key: string): string => {
    if (locale === "en") return key.replaceAll("&apos;", "'")
    if (key.includes(" · ")) return key.split(" · ").map(translate).join(" · ")
    if (/^\d+s$/.test(key)) return key.slice(0, -1) + " ث"
    if (Object.hasOwn(arabic, key)) return arabic[key as keyof typeof arabic] as string
    return key
  }
  return Object.assign(translate, { locale })
}
