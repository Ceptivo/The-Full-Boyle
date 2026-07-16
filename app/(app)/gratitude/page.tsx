import { createClient } from "@/lib/supabase/server";
import { getCoupleContext, nameResolver } from "@/lib/couple";
import { addGratitudeEntry } from "@/app/actions/gratitude";
import { Composer } from "@/components/Composer";
import { Card } from "@/components/ui/Card";
import { PageHeading } from "@/components/ui/PageHeading";
import { formatRelativeTime } from "@/lib/format";

export default async function GratitudePage() {
  const ctx = await getCoupleContext();
  const nameFor = nameResolver(ctx);
  const supabase = await createClient();

  const { data: entries } = await supabase
    .from("gratitude_entries")
    .select("id, content, created_at, author_id")
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <div>
      <PageHeading
        title="Gratitude Jar"
        subtitle="Drop in anything you're grateful for — big or small."
      />

      <Card className="mb-6">
        <Composer action={addGratitudeEntry} placeholder="I'm grateful for…" submitLabel="Add to the jar" />
      </Card>

      <ul className="space-y-3">
        {entries?.map((entry) => (
          <li key={entry.id}>
            <Card tone="white" className="border border-blush">
              <p className="whitespace-pre-wrap text-charcoal">{entry.content}</p>
              <p className="mt-2 text-xs text-charcoal-soft">
                {nameFor(entry.author_id)} · {formatRelativeTime(entry.created_at)}
              </p>
            </Card>
          </li>
        ))}
        {!entries?.length && (
          <p className="text-center text-sm text-charcoal-soft">
            The jar is empty. Add the first note.
          </p>
        )}
      </ul>
    </div>
  );
}
