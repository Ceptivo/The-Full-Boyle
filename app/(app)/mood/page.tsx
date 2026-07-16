import { createClient } from "@/lib/supabase/server";
import { getCoupleContext } from "@/lib/couple";
import { MoodForm } from "@/components/MoodForm";
import { MoodTrendChart } from "@/components/MoodTrendChart";
import { Card } from "@/components/ui/Card";
import { PageHeading } from "@/components/ui/PageHeading";

export default async function MoodPage() {
  const ctx = await getCoupleContext();
  const supabase = await createClient();

  const since = new Date();
  since.setDate(since.getDate() - 30);

  const { data: checkins } = await supabase
    .from("mood_checkins")
    .select("user_id, mood_score, checkin_date")
    .gte("checkin_date", since.toISOString().slice(0, 10))
    .order("checkin_date", { ascending: true });

  const today = new Date().toLocaleDateString("en-CA");
  const alreadyCheckedIn = checkins?.some(
    (c) => c.user_id === ctx.userId && c.checkin_date === today
  ) ?? false;

  const mine = (checkins ?? [])
    .filter((c) => c.user_id === ctx.userId)
    .map((c) => ({ date: c.checkin_date, score: c.mood_score }));
  const partnerPoints = (checkins ?? [])
    .filter((c) => c.user_id === ctx.partner?.id)
    .map((c) => ({ date: c.checkin_date, score: c.mood_score }));

  return (
    <div>
      <PageHeading title="Mood Check-in" subtitle="One check-in a day. See how you're both doing." />

      <Card className="mb-6">
        <MoodForm alreadyCheckedIn={alreadyCheckedIn} />
      </Card>

      <Card tone="white" className="border border-blush">
        <h2 className="mb-3 font-serif text-lg text-charcoal">Last 30 days</h2>
        <MoodTrendChart mine={mine} partner={partnerPoints} partnerName={ctx.partner?.displayName ?? null} />
      </Card>
    </div>
  );
}
