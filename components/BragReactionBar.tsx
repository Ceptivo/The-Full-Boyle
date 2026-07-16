"use client";

import { useTransition } from "react";
import { toggleBragReaction } from "@/app/actions/brag";
import { cn } from "@/lib/cn";

const EMOJIS = ["❤️", "👏", "🎉"];

export function BragReactionBar({
  postId,
  reactions,
  userId,
}: {
  postId: string;
  reactions: { user_id: string; emoji: string }[];
  userId: string;
}) {
  const [isPending, startTransition] = useTransition();
  const myReaction = reactions.find((r) => r.user_id === userId)?.emoji;

  return (
    <div className="mt-3 flex gap-2">
      {EMOJIS.map((emoji) => {
        const count = reactions.filter((r) => r.emoji === emoji).length;
        const mine = myReaction === emoji;
        return (
          <button
            key={emoji}
            type="button"
            disabled={isPending}
            onClick={() => startTransition(() => toggleBragReaction(postId, emoji))}
            className={cn(
              "flex items-center gap-1 rounded-full px-2.5 py-1 text-sm transition-colors disabled:opacity-50",
              mine ? "bg-rose text-cream" : "bg-blush text-charcoal-soft hover:bg-blush-dark"
            )}
          >
            <span>{emoji}</span>
            {count > 0 && <span className="text-xs">{count}</span>}
          </button>
        );
      })}
    </div>
  );
}
