import Link from "next/link";
import {
  HeartHandshake,
  Trophy,
  Mail,
  SmilePlus,
  MessageCircleQuestion,
  Sparkles,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getCoupleContext, nameResolver } from "@/lib/couple";
import { Card } from "@/components/ui/Card";
import { PageHeading } from "@/components/ui/PageHeading";
import { formatRelativeTime } from "@/lib/format";

type FeedItem = {
  id: string;
  href: string;
  icon: typeof HeartHandshake;
  text: string;
  author: string;
  createdAt: string;
};

export default async function HomePage() {
  const ctx = await getCoupleContext();
  const nameFor = nameResolver(ctx);
  const supabase = await createClient();
  const today = new Date().toISOString().slice(0, 10);
  const todayLocal = new Date().toLocaleDateString("en-CA");

  const [
    { data: gratitude },
    { data: brag },
    { data: unreadCompliments },
    { data: moodToday },
    { data: amaToday },
  ] = await Promise.all([
    supabase
      .from("gratitude_entries")
      .select("id, content, author_id, created_at")
      .order("created_at", { ascending: false })
      .limit(8),
    supabase
      .from("brag_posts")
      .select("id, content, author_id, created_at")
      .order("created_at", { ascending: false })
      .limit(8),
    supabase
      .from("compliments")
      .select("id")
      .eq("recipient_id", ctx.userId)
      .lte("unlock_at", new Date().toISOString())
      .is("read_at", null),
    supabase.from("mood_checkins").select("user_id").eq("checkin_date", todayLocal),
    supabase
      .from("ama_daily")
      .select("id")
      .eq("couple_id", ctx.coupleId)
      .eq("checkin_date", today)
      .maybeSingle(),
  ]);

  const feed: FeedItem[] = [
    ...(gratitude ?? []).map((g) => ({
      id: `gratitude-${g.id}`,
      href: "/gratitude",
      icon: HeartHandshake,
      text: g.content,
      author: nameFor(g.author_id),
      createdAt: g.created_at,
    })),
    ...(brag ?? []).map((b) => ({
      id: `brag-${b.id}`,
      href: "/brag-board",
      icon: Trophy,
      text: b.content,
      author: nameFor(b.author_id),
      createdAt: b.created_at,
    })),
  ]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 12);

  const myMoodToday = moodToday?.some((m) => m.user_id === ctx.userId) ?? false;
  const partnerMoodToday = ctx.partner
    ? moodToday?.some((m) => m.user_id === ctx.partner!.id) ?? false
    : false;

  return (
    <div>
      <PageHeading title="Home" subtitle={`Hi ${ctx.me.displayName}, here's what's new.`} />

      <div className="mb-6 grid grid-cols-2 gap-3">
        <Link href="/compliments">
          <Card tone="white" className="h-full border border-blush">
            <Mail size={18} className="mb-2 text-rose" />
            <p className="text-sm font-medium text-charcoal">{unreadCompliments?.length ?? 0} waiting</p>
            <p className="text-xs text-charcoal-soft">Compliments</p>
          </Card>
        </Link>
        <Link href="/mood">
          <Card tone="white" className="h-full border border-blush">
            <SmilePlus size={18} className="mb-2 text-rose" />
            <p className="text-sm font-medium text-charcoal">{myMoodToday ? "Checked in" : "Not yet"}</p>
            <p className="text-xs text-charcoal-soft">
              {ctx.partner?.displayName ?? "Partner"}: {partnerMoodToday ? "checked in" : "not yet"}
            </p>
          </Card>
        </Link>
        <Link href="/ask-me-anything">
          <Card tone="white" className="h-full border border-blush">
            <MessageCircleQuestion size={18} className="mb-2 text-rose" />
            <p className="text-sm font-medium text-charcoal">Today&apos;s question</p>
            <p className="text-xs text-charcoal-soft">{amaToday ? "Ready to answer" : "Tap to load"}</p>
          </Card>
        </Link>
        <Link href="/read-my-mind">
          <Card tone="white" className="h-full border border-blush">
            <Sparkles size={18} className="mb-2 text-rose" />
            <p className="text-sm font-medium text-charcoal">Read My Mind</p>
            <p className="text-xs text-charcoal-soft">Play a round</p>
          </Card>
        </Link>
      </div>

      <h2 className="mb-3 font-serif text-lg text-charcoal">Recent activity</h2>
      <ul className="space-y-3">
        {feed.map((item) => {
          const Icon = item.icon;
          return (
            <li key={item.id}>
              <Link href={item.href}>
                <Card tone="white" className="border border-blush">
                  <div className="flex gap-3">
                    <Icon size={18} className="mt-0.5 shrink-0 text-rose" />
                    <div className="min-w-0">
                      <p className="line-clamp-2 text-sm text-charcoal">{item.text}</p>
                      <p className="mt-1 text-xs text-charcoal-soft">
                        {item.author} · {formatRelativeTime(item.createdAt)}
                      </p>
                    </div>
                  </div>
                </Card>
              </Link>
            </li>
          );
        })}
        {!feed.length && (
          <p className="text-center text-sm text-charcoal-soft">
            Nothing yet — add a gratitude note or a brag to get started.
          </p>
        )}
      </ul>
    </div>
  );
}
