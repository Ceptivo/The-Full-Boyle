"use client";

import { useTransition } from "react";
import { toggleRmmMatch } from "@/app/actions/rmm";
import { cn } from "@/lib/cn";

export function MatchToggle({ roundId, match }: { roundId: string; match: boolean | null }) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="mt-4 flex items-center gap-2">
      <span className="text-xs text-charcoal-soft">Was that a match?</span>
      <button
        type="button"
        disabled={isPending}
        onClick={() => startTransition(() => toggleRmmMatch(roundId, true))}
        className={cn(
          "rounded-full px-3 py-1 text-xs font-medium transition-colors disabled:opacity-50",
          match === true ? "bg-rose text-cream" : "bg-blush text-charcoal-soft hover:bg-blush-dark"
        )}
      >
        Yes
      </button>
      <button
        type="button"
        disabled={isPending}
        onClick={() => startTransition(() => toggleRmmMatch(roundId, false))}
        className={cn(
          "rounded-full px-3 py-1 text-xs font-medium transition-colors disabled:opacity-50",
          match === false ? "bg-rose text-cream" : "bg-blush text-charcoal-soft hover:bg-blush-dark"
        )}
      >
        No
      </button>
    </div>
  );
}
