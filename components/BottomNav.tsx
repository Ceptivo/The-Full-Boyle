"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, HeartHandshake, Trophy, Mail, SmilePlus, MessageCircleQuestion, Sparkles } from "lucide-react";
import { cn } from "@/lib/cn";

const items = [
  { href: "/", label: "Home", icon: Home },
  { href: "/gratitude", label: "Gratitude", icon: HeartHandshake },
  { href: "/brag-board", label: "Brag", icon: Trophy },
  { href: "/compliments", label: "Inbox", icon: Mail },
  { href: "/mood", label: "Mood", icon: SmilePlus },
  { href: "/ask-me-anything", label: "AMA", icon: MessageCircleQuestion },
  { href: "/read-my-mind", label: "Mind", icon: Sparkles },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="safe-bottom sticky bottom-0 z-10 border-t border-blush bg-cream/95 backdrop-blur">
      <ul className="mx-auto flex max-w-3xl items-stretch justify-between px-1">
        {items.map(({ href, label, icon: Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                className={cn(
                  "flex flex-col items-center gap-0.5 px-1 py-2.5 text-[10px] font-medium transition-colors",
                  active ? "text-rose" : "text-charcoal-soft hover:text-rose"
                )}
              >
                <Icon size={20} strokeWidth={active ? 2.5 : 2} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
