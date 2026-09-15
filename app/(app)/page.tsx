import { getTranslator } from "@/lib/i18n/server"
import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import {
  AudioLinesIcon,
  ClapperboardIcon,
  ChevronRightIcon,
  ImageIcon,
  ScissorsIcon,
  VideoIcon,
  type LucideIcon,
} from "lucide-react"

import { brandLine } from "@/lib/brand"
import { FormatRail, GenreRail } from "@/components/studio-rails"
import { TrendingPresets } from "@/components/trending-presets"
import { buttonVariants } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { formatImage } from "@/lib/studios"
import { cn } from "@/lib/utils"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslator()
  return { title: t("Explore") }
}

type Tool = {
  title: string
  description: string
  icon: LucideIcon
  href: string
  featured?: boolean
}

const tools: Tool[] = [
  {
    title: "Create Video",
    description: "Turn a prompt or image into video",
    icon: VideoIcon,
    href: "/video",
    featured: true,
  },
  {
    title: "Edit Video",
    description: "Transfer motion or swap an element",
    icon: ScissorsIcon,
    href: "/video/edit",
  },
  {
    title: "Image",
    description: "Generate and edit stills",
    icon: ImageIcon,
    href: "/image",
  },
  {
    title: "Audio",
    description: "Turn a script into a voiceover",
    icon: AudioLinesIcon,
    href: "/audio",
  },
]

async function ToolCard({ tool }: { tool: Tool }) {
  const t = await getTranslator()
  const Icon = tool.icon

  return (
    <Link
      href={tool.href}
      className={cn(
        "flex h-29 flex-col justify-between rounded-xl border bg-card p-4 outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50",
        tool.featured && "border-primary/35"
      )}
    >
      <Icon
        aria-hidden="true"
        strokeWidth={1.7}
        className={cn("size-5.5", tool.featured && "text-primary")}
      />
      <div className="flex flex-col gap-0.75">
        <h3 className="text-[15px]/4.5 font-semibold">{t(tool.title)}</h3>
        <p className="text-[13px]/4 text-muted-foreground">{t(tool.description)}</p>
      </div>
    </Link>
  )
}

const studioCardClass =
  "relative flex min-h-39 flex-1 flex-col justify-between gap-5 overflow-clip rounded-[18px] border bg-panel p-4 pe-[37%] lg:min-h-44.5 lg:p-5 outline-none transition-colors hover:bg-card focus-visible:ring-3 focus-visible:ring-ring/50"

const eyebrowClass =
  "text-xs/4 font-semibold tracking-[0.08em] text-muted-foreground uppercase"

async function RailHeader({
  title,
  hint,
  href,
  link,
}: {
  title: string
  hint?: string
  href: string
  link: string
}) {
  const t = await getTranslator()
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-baseline gap-2.5">
        <h2 className="font-heading text-xl/6 font-bold tracking-[-0.01em] uppercase">
          {t(title)}
        </h2>
        {hint && (
          <p className="truncate text-[13px]/4 text-muted-foreground max-sm:hidden">
            {t(hint)}
          </p>
        )}
      </div>
      <Link
        href={href}
        className={cn(
          buttonVariants({ variant: "link", size: "sm" }),
          "shrink-0 px-0 text-[13px] text-soft"
        )}
      >
        {t(link)}
        <ChevronRightIcon data-icon="inline-end" />
      </Link>
    </div>
  )
}

export default async function ExplorePage() {
  const t = await getTranslator()
  return (
    <ScrollArea className="min-h-0 flex-1">
      <div className="mx-auto flex w-full max-w-page flex-col gap-7 px-4 pt-2 pb-6">
        <section
          aria-label={t("Studios")}
          className="grid shrink-0 gap-4 xl:grid-cols-[minmax(0,1fr)_28.875rem]"
        >
          <article className="wahaj-cover relative isolate flex flex-col justify-center overflow-clip rounded-[18px] border bg-panel px-5 py-7 sm:px-9 md:min-h-98">
            <Image
              src="/wahaj-art/explore/cinema.jpg"
              alt=""
              fill
              priority
              sizes="(min-width: 1280px) 65vw, 100vw"
              className="wahaj-still -z-10 object-cover"
            />
            <div className="relative flex max-w-100 flex-col items-start gap-4.5">
              <p className="flex items-center gap-2 text-sm font-medium text-soft">
                <ClapperboardIcon className="size-4 text-primary" aria-hidden="true" />
                {t("Cinema Studio")}
              </p>
              <h1 className="wahaj-title font-heading font-bold">
                {brandLine[t.locale]}
              </h1>
              <p className="max-w-85 text-sm/5.25 text-soft">
                {t("Direct the shot like a film set: pick the genre, camera, lens, light and movement.")}
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  href="/studios/cinema"
                  className={cn(
                    buttonVariants({ size: "lg" }),
                    "h-10 px-4 text-[13px] font-semibold"
                  )}
                >
                  {t("Open Cinema Studio")}
                </Link>
                <Link
                  href="/studios"
                  className={cn(
                    buttonVariants({ variant: "secondary", size: "lg" }),
                    "h-10 px-4 text-[13px] font-semibold"
                  )}
                >
                  {t("All studios")}
                </Link>
              </div>
            </div>
          </article>

          <div className="grid gap-4 sm:grid-cols-2 xl:flex xl:flex-col">
            <Link href="/studios/marketing" className={studioCardClass}>
              <Image
                src="/wahaj-art/explore/advert.jpg"
                alt=""
                width={112}
                height={144}
                className="absolute inset-y-3 end-3 h-[calc(100%-1.5rem)] w-[29%] rounded-xl object-cover lg:hidden"
              />
              <p className={eyebrowClass}>{t("Marketing Studio")}</p>
              <div className="flex max-w-52 flex-col gap-1.5">
                <h2 className="font-heading text-xl/6 font-bold tracking-[-0.01em] lg:text-[22px]">
                  {t("Product photo to video ad")}
                </h2>
                <p className="text-[13px]/4.75 text-muted-foreground">
                  {t("From UGC to a TV spot, in six formats")}
                </p>
              </div>
              <div
                aria-hidden="true"
                className="absolute top-1/2 end-0 h-44.5 w-56.5 -translate-y-1/2 max-lg:hidden"
              >
                <Image
                  src={formatImage("ugc")}
                  alt=""
                  width={92}
                  height={123}
                  className="absolute top-7.5 left-0.5 h-30.75 w-23 -rotate-8 rounded-[10px] object-cover opacity-85"
                />
                <Image
                  src={formatImage("product-shot")}
                  alt=""
                  width={92}
                  height={123}
                  className="absolute top-7.5 left-32 h-30.75 w-23 rotate-8 rounded-[10px] object-cover opacity-85"
                />
                <Image
                  src="/wahaj-art/explore/advert.jpg"
                  alt=""
                  width={105}
                  height={140}
                  className="absolute top-4.75 left-14.5 h-35 w-26.25 rounded-xl border-2 border-white/20 object-cover"
                />
              </div>
            </Link>

            <Link href="/studios/lipsync" className={studioCardClass}>
              <Image
                src="/wahaj-art/explore/portrait.jpg"
                alt=""
                width={112}
                height={144}
                className="absolute inset-y-3 end-3 h-[calc(100%-1.5rem)] w-[29%] rounded-xl object-cover lg:hidden"
              />
              <p className={eyebrowClass}>{t("Lipsync Studio")}</p>
              <div className="flex max-w-52 flex-col gap-1.5">
                <h2 className="font-heading text-xl/6 font-bold tracking-[-0.01em] lg:text-[22px]">
                  {t("Make any portrait talk")}
                </h2>
                <p className="text-[13px]/4.75 text-muted-foreground">
                  {t("Add a face, write the line, choose the voice")}
                </p>
              </div>
              <div
                aria-hidden="true"
                className="absolute top-1/2 end-5 h-36 w-45 -translate-y-1/2 overflow-clip rounded-xl max-lg:hidden"
              >
                <Image
                  src="/wahaj-art/explore/portrait.jpg"
                  alt=""
                  fill
                  sizes="180px"
                  className="object-cover"
                />
                <span className="absolute bottom-2.5 left-2.5 flex h-6.5 items-center gap-1.5 rounded-full bg-background/85 px-2.5 text-xs/4 font-medium">
                  <AudioLinesIcon className="size-3.5 text-primary" />
                  {t("“I never left.”")}
                </span>
              </div>
            </Link>
          </div>
        </section>

        <section
          aria-label={t("Tools")}
          className="grid shrink-0 grid-cols-2 gap-3 lg:grid-cols-4"
        >
          {tools.map((tool) => (
            <ToolCard key={tool.title} tool={tool} />
          ))}
        </section>

        <section className="flex shrink-0 flex-col gap-3.5">
          <RailHeader
            title={t("Start an ad")}
            hint={t("Pick a format, add your product")}
            href="/studios/marketing"
            link={t("Marketing Studio")}
          />
          <FormatRail />
        </section>

        <section className="flex shrink-0 flex-col gap-3.5">
          <RailHeader
            title={t("Direct a scene")}
            hint={t("Pick a genre, describe the shot")}
            href="/studios/cinema"
            link={t("Cinema Studio")}
          />
          <GenreRail />
        </section>

        <section className="flex shrink-0 flex-col gap-3.5">
          <RailHeader
            title={t("Trending presets")}
            href="/video/presets"
            link={t("View all")}
          />
          <TrendingPresets />
        </section>
      </div>
    </ScrollArea>
  )
}
