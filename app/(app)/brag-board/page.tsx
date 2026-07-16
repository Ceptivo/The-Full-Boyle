import { createClient } from "@/lib/supabase/server";
import { getCoupleContext, nameResolver } from "@/lib/couple";
import { addBragPost } from "@/app/actions/brag";
import { Composer } from "@/components/Composer";
import { BragReactionBar } from "@/components/BragReactionBar";
import { Card } from "@/components/ui/Card";
import { PageHeading } from "@/components/ui/PageHeading";
import { formatRelativeTime } from "@/lib/format";

const CATEGORY_LABEL: Record<string, string> = {
  work: "Work",
  personal: "Personal",
  fitness: "Fitness",
  other: "Other",
};

export default async function BragBoardPage() {
  const ctx = await getCoupleContext();
  const nameFor = nameResolver(ctx);
  const supabase = await createClient();

  const { data: posts } = await supabase
    .from("brag_posts")
    .select("id, content, category, author_id, subject_id, created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  const postIds = posts?.map((p) => p.id) ?? [];
  const { data: reactions } = postIds.length
    ? await supabase.from("brag_reactions").select("post_id, user_id, emoji").in("post_id", postIds)
    : { data: [] as { post_id: string; user_id: string; emoji: string }[] };

  return (
    <div>
      <PageHeading title="Brag Board" subtitle="Celebrate a win — yours or theirs." />

      <Card className="mb-6">
        <Composer
          action={addBragPost}
          placeholder="What happened?"
          submitLabel="Post it"
          extraFields={
            <div className="grid grid-cols-2 gap-3">
              <select
                name="subjectId"
                defaultValue={ctx.userId}
                className="rounded-xl border border-blush-dark bg-white px-3 py-2 text-sm text-charcoal"
              >
                <option value={ctx.userId}>About me</option>
                {ctx.partner && <option value={ctx.partner.id}>About {ctx.partner.displayName}</option>}
              </select>
              <select
                name="category"
                defaultValue="personal"
                className="rounded-xl border border-blush-dark bg-white px-3 py-2 text-sm text-charcoal"
              >
                <option value="work">Work</option>
                <option value="personal">Personal</option>
                <option value="fitness">Fitness</option>
                <option value="other">Other</option>
              </select>
            </div>
          }
        />
      </Card>

      <ul className="space-y-3">
        {posts?.map((post) => (
          <li key={post.id}>
            <Card tone="white" className="border border-blush">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-blush px-2.5 py-0.5 text-xs font-medium text-rose-dark">
                  {CATEGORY_LABEL[post.category]}
                </span>
                <span className="text-xs text-charcoal-soft">{formatRelativeTime(post.created_at)}</span>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-charcoal">{post.content}</p>
              <p className="mt-2 text-xs text-charcoal-soft">
                {post.author_id === post.subject_id
                  ? `${nameFor(post.author_id)} · own win`
                  : `${nameFor(post.author_id)} about ${nameFor(post.subject_id)}`}
              </p>
              <BragReactionBar
                postId={post.id}
                userId={ctx.userId}
                reactions={reactions?.filter((r) => r.post_id === post.id) ?? []}
              />
            </Card>
          </li>
        ))}
        {!posts?.length && (
          <p className="text-center text-sm text-charcoal-soft">No wins posted yet. Add one!</p>
        )}
      </ul>
    </div>
  );
}
