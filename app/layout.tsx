import { ClerkProvider } from "@clerk/nextjs"
import { arSA } from "@clerk/localizations"
import { shadcn } from "@clerk/ui/themes"
import type { Metadata } from "next"
import localFont from "next/font/local"
import { brandName, brandLine } from "@/lib/brand"
import { Inter, IBM_Plex_Sans_Arabic } from "next/font/google"
import { LanguageProvider } from "@/components/language"
import { getLocale } from "@/lib/i18n/server"
import { preview } from "@/lib/preview"
import "./globals.css"

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] })
const latinHeading = localFont({ src: "./fonts/alexandria-latin-wght-normal.woff2", weight: "100 900", adjustFontFallback: false, variable: "--font-display-latin" })
const arabicHeading = localFont({ src: "./fonts/alexandria-arabic-wght-normal.woff2", weight: "100 900", adjustFontFallback: false, variable: "--font-display-arabic" })
const arabic = IBM_Plex_Sans_Arabic({
  variable: "--font-arabic", subsets: ["arabic"], weight: ["400", "500", "600", "700"],
})

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()
  const name = brandName[locale]
  return {
    applicationName: name,
    title: { default: `${name} · ${brandLine[locale]}`, template: `%s · ${name}` },
    description: locale === "ar"
      ? "أنشئ مقاطع الفيديو والصور والتعليق الصوتي مع وَهَج، استوديو إبداعي يدعم العربية."
      : "Create video, images and voiceovers in Wahaj, an Arabic-first AI studio.",
  }
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const locale = await getLocale()
  const rtl = locale === "ar"
  const content = <LanguageProvider locale={locale}>{children}</LanguageProvider>
  return (
    <html lang={locale} dir={rtl ? "rtl" : "ltr"}
      className={`${inter.variable} ${latinHeading.variable} ${arabicHeading.variable} ${arabic.variable} dark h-full antialiased`}>
      <body className="flex h-full flex-col">
        {preview ? content : (
          <ClerkProvider localization={rtl ? arSA : undefined}
            appearance={{ theme: shadcn }}
            taskUrls={{ "choose-organization": "/session-tasks/choose-organization" }}>
            {content}
          </ClerkProvider>
        )}
      </body>
    </html>
  )
}
