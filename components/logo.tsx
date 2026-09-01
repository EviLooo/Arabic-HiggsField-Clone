import Image from "next/image"
import { brandName } from "@/lib/brand"
import { getLocale } from "@/lib/i18n/server"

export async function Logo({ compact = false }: { compact?: boolean }) {
  const locale = await getLocale()
  return (
    <picture className="block shrink-0">
      {compact && <source media="(max-width: 479px), (min-width: 768px) and (max-width: 1023px)" srcSet="/brand/wahaj.svg" />}
      <Image
        src={`/brand/wahaj-${locale}.svg`}
        alt={brandName[locale]}
        width={locale === "ar" ? 246 : 296}
        height={96}
        unoptimized
        className="h-9 w-auto max-w-none"
      />
    </picture>
  )
}
