import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function Card({
  children,
  className,
  tone = "blush",
}: {
  children: ReactNode;
  className?: string;
  tone?: "blush" | "white";
}) {
  return (
    <div
      className={cn(
        "rounded-2xl p-5 shadow-sm",
        tone === "blush" ? "bg-blush" : "bg-white",
        className
      )}
    >
      {children}
    </div>
  );
}
