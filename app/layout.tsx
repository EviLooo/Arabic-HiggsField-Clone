import { ClerkProvider } from "@clerk/nextjs"
import { arSA } from "@clerk/localizations"
import { shadcn } from "@clerk/ui/themes"
import type { Metadata } from "next"
import { Inter, Space_Grotesk, IBM_Plex_Sans_Arabic } from "next/font/google"
import { LanguageProvider } from "@/components/language"
import { getLocale } from "@/lib/i18n/server"
import { preview } from "@/lib/preview"
import "./globals.css"

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] })
const heading = Space_Grotesk({ variable: "--font-space-grotesk", subsets: ["latin"] })
const arabic = IBM_Plex_Sans_Arabic({
  variable: "--font-arabic", subsets: ["arabic"], weight: ["400", "500", "600", "700"],
})

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: { default: "Wahaj", template: "%s · Wahaj" },
    description: (await getLocale()) === "ar"
      ? "أنشئ الفيديو والصور والتعليق الصوتي بالذكاء الاصطناعي."
      : "AI video, image and audio generation.",
  }
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const locale = await getLocale()
  const rtl = locale === "ar"
  const content = <LanguageProvider locale={locale}>{children}</LanguageProvider>
  return (
    <html lang={locale} dir={rtl ? "rtl" : "ltr"}
      className={`${inter.variable} ${heading.variable} ${arabic.variable} dark h-full antialiased`}>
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
