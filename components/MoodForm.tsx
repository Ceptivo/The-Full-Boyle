"use client";

import { useState, useTransition } from "react";
import { recordMood } from "@/app/actions/mood";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

const EMOJIS = ["😢", "😕", "😐", "🙂", "😄"];

export function MoodForm({ alreadyCheckedIn }: { alreadyCheckedIn: boolean }) {
  const [score, setScore] = useState(7);
  const [emoji, setEmoji] = useState("🙂");
  const [isPending, startTransition] = useTransition();

  if (alreadyCheckedIn) {
    return (
      <p className="text-sm text-charcoal-soft">
        You&apos;ve already checked in today — see you tomorrow.
      </p>
    );
  }

  return (
    <form
      action={(formData) => {
        // Computed on submit (a user event, not render) so it reflects the
        // browser's local day without risking a server/client hydration mismatch.
        formData.set("checkinDate", new Date().toLocaleDateString("en-CA"));
        formData.set("moodScore", String(score));
        formData.set("emoji", emoji);
        startTransition(() => recordMood(formData));
      }}
      className="space-y-4"
    >
      <div>
        <input
          type="range"
          min={1}
          max={10}
          value={score}
          onChange={(e) => setScore(Number(e.target.value))}
          className="w-full accent-rose"
        />
        <div className="flex justify-between text-xs text-charcoal-soft">
          <span>1</span>
          <span className="font-medium text-rose">{score}</span>
          <span>10</span>
        </div>
      </div>
      <div className="flex justify-between">
        {EMOJIS.map((e) => (
          <button
            key={e}
            type="button"
            onClick={() => setEmoji(e)}
            className={cn(
              "rounded-full p-2 text-2xl transition-colors",
              emoji === e ? "bg-blush" : "hover:bg-blush/60"
            )}
          >
            {e}
          </button>
        ))}
      </div>
      <Button type="submit" disabled={isPending} className="w-full">
        {isPending ? "Saving…" : "Check in"}
      </Button>
    </form>
  );
}
