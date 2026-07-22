"use client"

import * as React from "react"
import { FraudAlertCard, type Transaction, TIER_CUTOFFS } from "@/components/fraud-alert-card"

const SCENARIOS: Record<"high" | "medium" | "low", Transaction> = {
  high: {
    merchant: "DIGITEK ELECTRONICS",
    amount: 1289.0,
    when: "Today, 1:42 PM",
    location: "Lagos, NG",
    cardLast4: "4417",
    bankName: "Meridian Bank",
    flagNotes: {
      location: "Unusual location for you",
      amount: "3× your usual spend here",
      other: ["New device"],
    },
  },
  medium: {
    merchant: "Blue Bottle Coffee",
    amount: 62.5,
    when: "Today, 12:08 PM",
    location: "Portland, OR",
    cardLast4: "4417",
    bankName: "Meridian Bank",
    flagNotes: {
      location: "Different city than usual",
      amount: "Higher than your typical coffee spend",
    },
  },
  low: {
    merchant: "Apple Music",
    amount: 10.99,
    when: "Today, 9:15 AM",
    location: "Online",
    cardLast4: "4417",
    bankName: "Meridian Bank",
    flagNotes: {
      other: ["New merchant for you"],
    },
  },
}

function scenarioFor(score: number): Transaction {
  if (score >= TIER_CUTOFFS.high) return SCENARIOS.high
  if (score >= TIER_CUTOFFS.medium) return SCENARIOS.medium
  return SCENARIOS.low
}

export default function Page() {
  const [score, setScore] = React.useState(94)

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center gap-6 bg-muted/30 px-4 py-10">
      <header className="flex flex-col gap-1.5">
        <h1 className="font-mono text-[11px] font-medium uppercase tracking-widest text-muted-foreground">
          Fraud alert, without the alarm
        </h1>
        <p className="text-pretty text-xs leading-relaxed text-muted-foreground">
          The system&apos;s aggressiveness scales with its certainty. Slide to see the same card shift its
          stance from a light check to a decisive pause.
        </p>
      </header>

      <FraudAlertCard score={score} transaction={scenarioFor(score)} />

      {/* Tuning control */}
      <div className="w-full rounded-2xl border border-border bg-card p-4">
        <div className="flex items-center justify-between">
          <label htmlFor="score" className="text-sm font-medium">
            Confidence signal
          </label>
          <span className="font-mono text-xs text-muted-foreground">internal: {score}</span>
        </div>
        <input
          id="score"
          type="range"
          min={0}
          max={100}
          value={score}
          onChange={(e) => setScore(Number(e.target.value))}
          className="mt-3 w-full accent-foreground"
          aria-label="Adjust the internal fraud confidence signal"
        />
        <div className="mt-2 flex justify-between text-[11px] text-muted-foreground">
          <span>Let through</span>
          <span>Ask first ({TIER_CUTOFFS.medium})</span>
          <span>Pause ({TIER_CUTOFFS.high})</span>
        </div>
        <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
          The cardholder never sees this number — only a plain-spoken phrase. The cutoffs are just knobs.
        </p>
      </div>
    </main>
  )
}
