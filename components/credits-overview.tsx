"use client"

import { useT } from "@/components/language"
import { useEffect, useState } from "react"
import Link from "next/link"
import { useStudioSession } from "@/components/studio-session"

import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Spinner } from "@/components/ui/spinner"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatCredits } from "@/lib/catalog"
import { formatTimestamp } from "@/components/studio/job-meta"
import { cn } from "@/lib/utils"

type Entry = {
  id: string
  type: "grant" | "charge" | "refund"
  amount: number
  description: string
  createdAt: number
}

type Overview = {
  balance: number
  plan: { name: string; credits: number } | null
  ledger: Entry[]
}

const ACTIONS = { grant: "Added", charge: "Spent", refund: "Refunded" }

function formatAmount(amount: number, locale: "ar" | "en") {
  return `${amount < 0 ? "−" : "+"}${formatCredits(Math.abs(amount), locale)}`
}

/** The organization's balance, plan and ledger. */
export function CreditsOverview() {
  const t = useT()
  const { isLoaded, orgId } = useStudioSession()
  const [overview, setOverview] = useState<Overview | null>(null)

  useEffect(() => {
    if (!orgId) return
    let current = true
    void fetch("/api/credits?ledger")
      .then((response) => (response.ok ? response.json() : null))
      .then((result) => {
        if (current) setOverview(result)
      })
      .catch(() => {})
    return () => {
      current = false
    }
  }, [orgId])

  if (isLoaded && !orgId) {
    return (
      <p className="text-sm text-muted-foreground">
        {t("Sign in and choose an organization to see its credits.")}
      </p>
    )
  }

  if (!overview) return <Spinner className="size-6 text-muted-foreground" />

  const { balance, plan, ledger } = overview

  return (
    <>
      <div className="grid gap-3.5 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardDescription>{t("Credits left")}</CardDescription>
            <CardTitle className="flex items-baseline gap-2 font-heading text-[34px]/9 font-bold">
              {balance.toLocaleString()}
              {plan && (
                <span className="font-sans text-[13px] font-normal text-muted-foreground">
                  {t("of")} {plan.credits.toLocaleString()} {t("this period")}
                </span>
              )}
            </CardTitle>
          </CardHeader>
          {plan && (
            <CardContent>
              <Progress
                value={Math.min(100, (balance / plan.credits) * 100)}
                aria-label={t("Credits left this period")}
              />
            </CardContent>
          )}
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>{t("Plan")}</CardDescription>
            <CardTitle className="font-heading text-[34px]/9 font-bold uppercase">
              {plan?.name ?? t("Free")}
            </CardTitle>
            <CardAction>
              <Link
                href="/pricing"
                className={cn(buttonVariants({ size: "lg" }), "px-3.5 font-semibold")}
              >
                {plan ? t("Change plan") : t("Choose a plan")}
              </Link>
            </CardAction>
          </CardHeader>
          <CardContent className="text-[13px] text-muted-foreground">
            {plan
              ? `${plan.credits.toLocaleString()} ${t("credits added every month")}`
              : t("No credits included. Pick a plan to start generating.")}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("Usage history")}</CardTitle>
        </CardHeader>
        <CardContent>
          {ledger.length === 0 ? (
            <p className="text-[13px] text-muted-foreground">
              {t("Nothing yet. Credits you add and spend are listed here.")}
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("Credits")}</TableHead>
                  <TableHead>{t("For")}</TableHead>
                  <TableHead>{t("Transaction")}</TableHead>
                  <TableHead className="text-right">{t("Date")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ledger.map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell
                      className={cn(
                        "font-semibold",
                        entry.type !== "charge" && "text-primary"
                      )}
                    >
                      {formatAmount(entry.amount, t.locale)}
                    </TableCell>
                    <TableCell>{entry.description.split(" · ").map(t).join(" · ")}</TableCell>
                    <TableCell className="text-soft">
                      {t(ACTIONS[entry.type])}
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground">
                      {formatTimestamp(entry.createdAt, t.locale)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </>
  )
}
