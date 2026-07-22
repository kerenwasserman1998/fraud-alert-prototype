"use client"

import * as React from "react"
import {
  ShieldAlert,
  ShieldQuestion,
  ShieldCheck,
  Check,
  X,
  Lock,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

/* -------------------------------------------------------------------------- */
/*  Types & tunable configuration                                             */
/* -------------------------------------------------------------------------- */

export type TransactionFlagNotes = {
  amount?: string
  location?: string
  other?: string[]
}

export type Transaction = {
  merchant: string
  amount: number
  currency?: string
  when: string
  location: string
  cardLast4: string
  bankName?: string
  flagNotes: TransactionFlagNotes
}

type TierId = "high" | "medium" | "low"

/**
 * The tiers and their treatments are the design.
 * These cutoffs are just knobs — round and tunable.
 */
export const TIER_CUTOFFS = { high: 90, medium: 60 } as const

function resolveTier(score: number): TierId {
  if (score >= TIER_CUTOFFS.high) return "high"
  if (score >= TIER_CUTOFFS.medium) return "medium"
  return "low"
}

type TierConfig = {
  Icon: React.ComponentType<{ className?: string }>
  /** Short confidence phrase shown alongside the score. */
  confidence: string
  /** What the system actually did. */
  didLabel: string
  /** The headline, in the cardholder's corner. */
  headline: string
  /** One calm supporting line. */
  support: string
  bar: string
  iconWrap: string
  chip: string
  ring: string
}

const TIERS: Record<TierId, TierConfig> = {
  high: {
    Icon: ShieldAlert,
    confidence: "Very likely fraud",
    didLabel: "Charge paused",
    headline: "We paused a charge that didn't look like you.",
    support: "It's on hold and hasn't left your account. Take your time.",
    bar: "bg-tier-high",
    iconWrap: "bg-tier-high-surface text-tier-high-foreground ring-tier-high-border",
    chip: "bg-tier-high-surface text-tier-high-foreground ring-tier-high-border",
    ring: "ring-tier-high-border",
  },
  medium: {
    Icon: ShieldQuestion,
    confidence: "Possibly unusual",
    didLabel: "Holding for review",
    headline: "Does this purchase look right?",
    support: "We're holding it for a moment while you take a look.",
    bar: "bg-tier-med",
    iconWrap: "bg-tier-med-surface text-tier-med-foreground ring-tier-med-border",
    chip: "bg-tier-med-surface text-tier-med-foreground ring-tier-med-border",
    ring: "ring-tier-med-border",
  },
  low: {
    Icon: ShieldCheck,
    confidence: "Probably fine, just checking",
    didLabel: "Went through",
    headline: "Quick check — did you make this?",
    support: "We let it through. Just confirming so we can learn what's normal for you.",
    bar: "bg-tier-low",
    iconWrap: "bg-tier-low-surface text-tier-low-foreground ring-tier-low-border",
    chip: "bg-tier-low-surface text-tier-low-foreground ring-tier-low-border",
    ring: "ring-tier-low-border",
  },
}

type Resolution = "safe" | "fraud" | null

/* -------------------------------------------------------------------------- */
/*  Continuous confidence meter                                               */
/* -------------------------------------------------------------------------- */

function formatConfidenceLabel(score: number): string {
  const pct = Math.min(99, Math.round(score))
  return `${pct}% confident this wasn't you`
}

function ConfidenceMeter({
  score,
  tier,
}: {
  score: number
  tier: TierConfig
}) {
  const pct = Math.max(4, Math.min(100, score))
  return (
    <div className="w-full">
      <div className="overflow-hidden [contain:paint]" aria-hidden="true">
        <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-foreground/8">
          <div
            className={cn("h-full rounded-full transition-[width] duration-700 ease-out", tier.bar)}
            style={{ width: `${pct}%` }}
          />
          {/* Tier boundaries — a reminder the score is continuous, the lines are knobs */}
          {[TIER_CUTOFFS.medium, TIER_CUTOFFS.high].map((mark) => (
            <span
              key={mark}
              className="absolute inset-y-0 w-px bg-background/70"
              style={{ left: `${mark}%` }}
            />
          ))}
        </div>
      </div>
      <p className="mt-1 text-xs tabular-nums text-muted-foreground">
        {formatConfidenceLabel(score)}
      </p>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  Transaction facts — typographic, field-tied annotations                   */
/* -------------------------------------------------------------------------- */

const FLAG_NOTE_CLASS = "text-[11px] text-muted-foreground/60"

function TransactionFacts({
  merchant,
  amount,
  when,
  location,
  flagNotes,
}: {
  merchant: string
  amount: string
  when: string
  location: string
  flagNotes: TransactionFlagNotes
}) {
  const amountNoteId = flagNotes.amount ? "flag-note-amount" : undefined
  const locationNoteId = flagNotes.location ? "flag-note-location" : undefined
  const hasAnnotations =
    Boolean(flagNotes.amount) ||
    Boolean(flagNotes.location) ||
    (flagNotes.other?.length ?? 0) > 0

  return (
    <div
      className="mt-4 rounded-2xl bg-card p-4 shadow-sm"
      role="group"
      aria-label="Transaction details"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <p className="min-w-0 flex-1 text-base font-semibold leading-snug tracking-tight">
          {merchant}
        </p>
        <p
          id="transaction-amount"
          aria-describedby={amountNoteId}
          className="shrink-0 text-lg font-semibold tabular-nums tracking-tight"
        >
          {amount}
        </p>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground">
        <time>{when}</time>
        <span aria-hidden="true" className="text-muted-foreground/35">
          ·
        </span>
        <span id="transaction-location" aria-describedby={locationNoteId}>
          {location}
        </span>
      </div>

      {hasAnnotations ? (
        <div className="mt-2 space-y-0.5" role="note" aria-label="Why this stood out">
          {flagNotes.amount ? (
            <p id={amountNoteId} className={FLAG_NOTE_CLASS}>
              {flagNotes.amount}
            </p>
          ) : null}
          {flagNotes.location ? (
            <p id={locationNoteId} className={FLAG_NOTE_CLASS}>
              {flagNotes.location}
            </p>
          ) : null}
          {flagNotes.other?.map((note) => (
            <p key={note} className={FLAG_NOTE_CLASS}>
              {note}
            </p>
          ))}
        </div>
      ) : null}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  Card                                                                      */
/* -------------------------------------------------------------------------- */

export type FraudAlertCardProps = {
  score: number
  transaction: Transaction
  onResolve?: (resolution: "safe" | "fraud") => void
  className?: string
}

export function FraudAlertCard({ score, transaction, onResolve, className }: FraudAlertCardProps) {
  const tierId = resolveTier(score)
  const tier = TIERS[tierId]
  const [resolution, setResolution] = React.useState<Resolution>(null)

  // Reset the resolved state whenever the alert changes (e.g. demo slider).
  React.useEffect(() => {
    setResolution(null)
  }, [score, transaction.merchant, transaction.amount])

  const currency = transaction.currency ?? "USD"
  const amount = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(transaction.amount)

  function handle(res: "safe" | "fraud") {
    setResolution(res)
    onResolve?.(res)
  }

  const { Icon } = tier

  return (
    <section
      aria-label="Card activity check"
      className={cn(
        "w-full max-w-sm overflow-hidden rounded-3xl border border-border/60 bg-muted text-card-foreground shadow-sm",
        className,
      )}
    >
      {/* Bank / card context */}
      <header className="flex items-center justify-between px-5 pt-5">
        <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
          <Lock className="size-3.5" />
          <span>{transaction.bankName ?? "Meridian Bank"}</span>
        </div>
        <span className="font-mono text-xs text-muted-foreground">
          {"•••• "}
          {transaction.cardLast4}
        </span>
      </header>

      <div className="px-5 pb-5 pt-4">
        {/* Confidence read-out */}
        <div className="flex items-center gap-3">
          <div className={cn("flex size-11 shrink-0 items-center justify-center rounded-full ring-1", tier.iconWrap)}>
            <Icon className="size-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold tracking-tight">{tier.confidence}</span>
              <span
                className={cn(
                  "shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1",
                  tier.chip,
                )}
              >
                {tier.didLabel}
              </span>
            </div>
            <div className="mt-2">
              <ConfidenceMeter score={score} tier={tier} />
            </div>
          </div>
        </div>

        {/* Headline */}
        <h2 className="mt-5 bg-muted text-xl font-semibold leading-snug tracking-tight text-card-foreground">
          {tier.headline}
        </h2>

        <TransactionFacts
          merchant={transaction.merchant}
          amount={amount}
          when={transaction.when}
          location={transaction.location}
          flagNotes={transaction.flagNotes}
        />

        {/* Support line */}
        <p className="mt-4 text-pretty text-sm leading-relaxed text-muted-foreground">{tier.support}</p>

        {/* Actions or resolution */}
        <div className="mt-5">
          {resolution ? (
            <ResolvedNotice resolution={resolution} />
          ) : (
            <TierActions tierId={tierId} onResolve={handle} />
          )}
        </div>
      </div>
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/*  Per-tier actions — aggressiveness scales with certainty                   */
/* -------------------------------------------------------------------------- */

function ReportSecondaryButton({ onClick }: { onClick: () => void }) {
  return (
    <Button
      size="lg"
      variant="outline"
      onClick={onClick}
      className="h-11 w-full border-border bg-card text-sm font-medium text-foreground hover:bg-muted/50 dark:bg-card"
    >
      I don&apos;t recognize this
    </Button>
  )
}

function TierActions({
  tierId,
  onResolve,
}: {
  tierId: TierId
  onResolve: (res: "safe" | "fraud") => void
}) {
  if (tierId === "high") {
    // Protective, decisive: the safety action leads.
    return (
      <div className="flex flex-col gap-2">
        <Button
          size="lg"
          onClick={() => onResolve("fraud")}
          className="h-11 w-full bg-tier-high-action text-white hover:bg-tier-high-action/90"
        >
          This wasn&apos;t me
        </Button>
        <Button
          size="lg"
          variant="ghost"
          onClick={() => onResolve("safe")}
          className="h-11 w-full text-muted-foreground hover:text-foreground"
        >
          Actually, it was me
        </Button>
      </div>
    )
  }

  if (tierId === "medium") {
    // Collaborative: two balanced choices, equal weight, side by side.
    return (
      <div className="flex flex-col gap-2">
        <Button size="lg" onClick={() => onResolve("safe")} className="h-11 w-full">
          Yes, this was me
        </Button>
        <ReportSecondaryButton onClick={() => onResolve("fraud")} />
      </div>
    )
  }

  // Low: "all good" is easy; reporting stays quiet.
  return (
    <div className="flex flex-col gap-2">
      <Button
        size="lg"
        onClick={() => onResolve("safe")}
        className="h-11 w-full"
      >
        All good
      </Button>
      <ReportSecondaryButton onClick={() => onResolve("fraud")} />
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  Calm confirmation after a choice                                          */
/* -------------------------------------------------------------------------- */

function ResolvedNotice({ resolution }: { resolution: "safe" | "fraud" }) {
  const safe = resolution === "safe"
  return (
    <div
      role="status"
      className={cn(
        "flex items-start gap-3 rounded-2xl border p-4 text-sm leading-relaxed",
        safe
          ? "border-tier-low-border bg-tier-low-surface text-tier-low-foreground"
          : "border-tier-high-border bg-tier-high-surface text-tier-high-foreground",
      )}
    >
      <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-white/60">
        {safe ? <Check className="size-3.5" /> : <X className="size-3.5" />}
      </span>
      <p className="text-pretty">
        {safe
          ? "Got it — thanks for confirming. We'll let this one through and remember it's you."
          : "Thanks for the heads up. We've frozen the card and your account is safe. A new card is already on its way."}
      </p>
    </div>
  )
}
