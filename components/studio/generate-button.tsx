"use client"

import { useT } from "@/components/language"
import { preview } from "@/lib/preview"
import { useState } from "react"
import Link from "next/link"
import { useStudioSession } from "@/components/studio-session"
import * as Sentry from "@sentry/nextjs"
import { SparkleIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { formatCredits } from "@/lib/catalog"
import { useCredits } from "@/lib/credits-store"
import { creditCost, type GenerationSettings } from "@/lib/generation"
import { StartError, startJob } from "@/lib/jobs"
import { cn } from "@/lib/utils"

type GenerateButtonProps = {
  /** The request as it stands, or null while it is incomplete. */
  settings: GenerationSettings | null
  /** Cost to show while `settings` is still incomplete. */
  estimate?: number
  onStarted?: () => void
  /** Puts the cost on its own line, for the tall button in the image bar. */
  tall?: boolean
  /** One row with no balance under it, for a button that sits in a toolbar. */
  inline?: boolean
  className?: string
}

/**
 * Starts a generation and shows what it will cost the organization. Visitors
 * sign in first; an organization without enough credits is sent to the plans.
 */
export function GenerateButton({
  settings,
  estimate,
  onStarted,
  tall = false,
  inline = false,
  className,
}: GenerateButtonProps) {
  const t = useT()
  const { isLoaded, isSignedIn, openSignIn } = useStudioSession()
  const balance = useCredits()
  const [starting, setStarting] = useState(false)
  const [error, setError] = useState<StartError | null>(null)

  const cost = settings ? creditCost(settings) : estimate
  const short = balance !== null && cost !== undefined && balance < cost

  async function generate() {
    if (!settings) return
    if (!isSignedIn && !preview) {
      openSignIn()
      return
    }

    setStarting(true)
    setError(null)
    try {
      await startJob(settings)
      onStarted?.()
    } catch (cause) {
      // A StartError is the server saying no; anything else is a bug.
      if (!(cause instanceof StartError)) {
        Sentry.captureException(cause, { tags: { feature: "generate", kind: settings.kind } })
      }
      setError(
        cause instanceof StartError
          ? cause
          : new StartError("Could not start the generation.")
      )
    } finally {
      setStarting(false)
    }
  }

  const needsCredits = short || error?.code === "insufficient_credits"

  return (
    <div className={cn("flex shrink-0 flex-col gap-2", tall && "sm:w-37.5", className)}>
      <Button
        title={preview ? t("Connect services to generate") : undefined}
        onClick={generate}
        // Until Clerk loads there is no telling whether to sign in or generate.
        disabled={preview || !isLoaded || starting || !settings}
        className={cn(
          "mb-0.75 shrink-0 text-[15px] font-semibold shadow-[0_3px_0_var(--color-primary-shadow)]",
          tall
            ? "rounded-[14px] max-sm:h-12 max-sm:gap-2.5 sm:h-auto sm:flex-1 sm:flex-col sm:gap-1"
            : cn("h-12 gap-2.5 rounded-[12px]", inline && "h-10.5 px-5.5")
        )}
      >
        {starting ? (
          <>
            <Spinner data-icon="inline-start" />
            {t("Starting")}
          </>
        ) : (
          preview ? t("Local preview") : t("Generate")
        )}
        {cost !== undefined && (
          <span className={cn("flex items-center gap-1", tall && "text-[13px]")}>
            <SparkleIcon data-icon="inline-start" className="fill-current" />
            {tall ? formatCredits(cost, t.locale) : cost.toLocaleString()}
          </span>
        )}
      </Button>

      {needsCredits ? (
        <p role="alert" className="text-xs/4.5 text-muted-foreground">
          {t("Not enough credits.")}{" "}
          <Link href="/pricing" className="font-semibold text-primary">
            {t("Add credits")}
          </Link>
        </p>
      ) : error ? (
        <p role="alert" className="text-xs/4.5 text-destructive">
          {t(error.message)}
        </p>
      ) : (
        !tall &&
        !inline &&
        balance !== null && (
          <p className="text-center text-xs/4.5 text-muted-foreground">
            {balance.toLocaleString()} {t("credits left")}
          </p>
        )
      )}
    </div>
  )
}
