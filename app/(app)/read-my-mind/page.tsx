import { createClient } from "@/lib/supabase/server";
import { getCoupleContext } from "@/lib/couple";
import { startRmmRound, answerRmmRound } from "@/app/actions/rmm";
import { Composer } from "@/components/Composer";
import { MatchToggle } from "@/components/MatchToggle";
import { Card } from "@/components/ui/Card";
import { PageHeading } from "@/components/ui/PageHeading";
import { SubmitButton } from "@/components/ui/SubmitButton";

export default async function ReadMyMindPage() {
  const ctx = await getCoupleContext();
  const supabase = await createClient();

  const { data: latestRound } = await supabase
    .from("rmm_rounds")
    .select("id, question_id, revealed_at, match")
    .eq("couple_id", ctx.coupleId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  let questionText: string | null = null;
  let answers: { user_id: string; answer_text: string }[] = [];

  if (latestRound) {
    const { data: q } = await supabase
      .from("rmm_questions")
      .select("text")
      .eq("id", latestRound.question_id)
      .maybeSingle();
    questionText = q?.text ?? null;

    const { data: a } = await supabase
      .from("rmm_answers")
      .select("user_id, answer_text")
      .eq("round_id", latestRound.id);
    answers = a ?? [];
  }

  const myAnswer = answers.find((a) => a.user_id === ctx.userId);
  const partnerAnswer = ctx.partner ? answers.find((a) => a.user_id === ctx.partner!.id) : undefined;

  const { data: revealedRounds } = await supabase
    .from("rmm_rounds")
    .select("match")
    .eq("couple_id", ctx.coupleId)
    .not("revealed_at", "is", null);

  const totalRevealed = revealedRounds?.length ?? 0;
  const totalMatches = revealedRounds?.filter((r) => r.match).length ?? 0;
  const matchRate = totalRevealed ? Math.round((totalMatches / totalRevealed) * 100) : null;

  return (
    <div>
      <PageHeading
        title="Read My Mind"
        subtitle="Answer the same prompt privately — see if you're thinking alike."
      />

      <Card className="mb-6">
        {!latestRound && (
          <div className="text-center">
            <p className="mb-3 text-sm text-charcoal-soft">No round in progress.</p>
            <form action={startRmmRound}>
              <SubmitButton>Start a round</SubmitButton>
            </form>
          </div>
        )}

        {latestRound && !latestRound.revealed_at && (
          <>
            <p className="font-serif text-lg text-charcoal">{questionText}</p>
            {myAnswer ? (
              <p className="mt-4 text-sm text-charcoal-soft">
                Answer locked in — waiting on {ctx.partner?.displayName ?? "your partner"}.
              </p>
            ) : (
              <div className="mt-4">
                <Composer
                  action={answerRmmRound}
                  placeholder="Your answer…"
                  submitLabel="Lock it in"
                  extraFields={<input type="hidden" name="roundId" value={latestRound.id} />}
                />
              </div>
            )}
          </>
        )}

        {latestRound && latestRound.revealed_at && (
          <>
            <p className="font-serif text-lg text-charcoal">{questionText}</p>
            <div className="mt-4 space-y-3">
              <div className="rounded-xl bg-white p-3 text-sm">
                <p className="mb-1 text-xs font-medium text-rose-dark">You</p>
                <p className="text-charcoal">{myAnswer?.answer_text}</p>
              </div>
              {ctx.partner && (
                <div className="rounded-xl bg-white p-3 text-sm">
                  <p className="mb-1 text-xs font-medium text-rose-dark">{ctx.partner.displayName}</p>
                  <p className="text-charcoal">{partnerAnswer?.answer_text}</p>
                </div>
              )}
            </div>
            <MatchToggle roundId={latestRound.id} match={latestRound.match} />
            <form action={startRmmRound} className="mt-4">
              <SubmitButton>Play another round</SubmitButton>
            </form>
          </>
        )}
      </Card>

      <Card tone="white" className="border border-blush">
        <p className="text-sm text-charcoal-soft">Match rate</p>
        <p className="font-serif text-3xl text-rose">{matchRate === null ? "—" : `${matchRate}%`}</p>
        <p className="text-xs text-charcoal-soft">
          {totalMatches} of {totalRevealed} rounds matched
        </p>
      </Card>
    </div>
  );
}
