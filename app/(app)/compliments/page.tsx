import { createClient } from "@/lib/supabase/server";
import { getCoupleContext } from "@/lib/couple";
import { sendCompliment } from "@/app/actions/compliments";
import { Composer } from "@/components/Composer";
import { MarkComplimentsRead } from "@/components/MarkComplimentsRead";
import { Card } from "@/components/ui/Card";
import { PageHeading } from "@/components/ui/PageHeading";
import { Input, Label } from "@/components/ui/Field";
import { formatDateTime, formatRelativeTime } from "@/lib/format";

export default async function ComplimentsPage() {
  const ctx = await getCoupleContext();
  const supabase = await createClient();
  const nowIso = new Date().toISOString();

  const { data: unlocked } = await supabase
    .from("compliments")
    .select("id, content, unlock_at, read_at")
    .eq("recipient_id", ctx.userId)
    .lte("unlock_at", nowIso)
    .order("unlock_at", { ascending: false });

  const { data: pendingSent } = await supabase
    .from("compliments")
    .select("id, content, unlock_at")
    .eq("sender_id", ctx.userId)
    .gt("unlock_at", nowIso)
    .order("unlock_at", { ascending: true });

  const unreadIds = unlocked?.filter((c) => !c.read_at).map((c) => c.id) ?? [];

  const defaultUnlock = new Date(new Date().getTime() + 60 * 60 * 1000);
  const defaultUnlockLocal = new Date(
    defaultUnlock.getTime() - defaultUnlock.getTimezoneOffset() * 60000
  )
    .toISOString()
    .slice(0, 16);

  return (
    <div>
      <PageHeading
        title="Private Compliments"
        subtitle="Write something kind, and schedule when it unlocks."
      />

      <MarkComplimentsRead ids={unreadIds} />

      <Card className="mb-6">
        <Composer
          action={sendCompliment}
          placeholder="Write a compliment for your partner…"
          submitLabel="Schedule it"
          extraFields={
            <div>
              <Label htmlFor="unlockAt">Unlocks at</Label>
              <Input
                id="unlockAt"
                name="unlockAt"
                type="datetime-local"
                defaultValue={defaultUnlockLocal}
                required
              />
            </div>
          }
        />
      </Card>

      <section className="mb-8">
        <h2 className="mb-3 font-serif text-lg text-charcoal">For you</h2>
        <ul className="space-y-3">
          {unlocked?.map((c) => (
            <li key={c.id}>
              <Card tone="white" className="border border-blush">
                <p className="whitespace-pre-wrap text-charcoal">{c.content}</p>
                <p className="mt-2 text-xs text-charcoal-soft">
                  Unlocked {formatRelativeTime(c.unlock_at)}
                </p>
              </Card>
            </li>
          ))}
          {!unlocked?.length && (
            <p className="text-sm text-charcoal-soft">Nothing unlocked yet. Check back later.</p>
          )}
        </ul>
      </section>

      <section>
        <h2 className="mb-3 font-serif text-lg text-charcoal">Waiting to unlock</h2>
        <ul className="space-y-3">
          {pendingSent?.map((c) => (
            <li key={c.id}>
              <Card className="border border-blush">
                <p className="whitespace-pre-wrap text-charcoal">{c.content}</p>
                <p className="mt-2 text-xs text-charcoal-soft">
                  Unlocks {formatDateTime(c.unlock_at)}
                </p>
              </Card>
            </li>
          ))}
          {!pendingSent?.length && (
            <p className="text-sm text-charcoal-soft">Nothing scheduled right now.</p>
          )}
        </ul>
      </section>
    </div>
  );
}
