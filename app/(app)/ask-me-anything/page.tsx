import { createClient } from "@/lib/supabase/server";
import { getCoupleContext, nameResolver } from "@/lib/couple";
import { getOrCreateTodayQuestion } from "@/lib/ama";
import { answerAma } from "@/app/actions/ama";
import { Composer } from "@/components/Composer";
import { Card } from "@/components/ui/Card";
import { PageHeading } from "@/components/ui/PageHeading";
import { formatDate } from "@/lib/format";

export default async function AskMeAnythingPage() {
  const ctx = await getCoupleContext();
  const nameFor = nameResolver(ctx);
  const supabase = await createClient();
  const today = new Date().toISOString().slice(0, 10);

  const todayDaily = await getOrCreateTodayQuestion(ctx.coupleId, today);

  let todayQuestionText: string | null = null;
  let todayAnswers: { user_id: string; answer_text: string }[] = [];

  if (todayDaily) {
    const { data: question } = await supabase
      .from("ama_questions")
      .select("text")
      .eq("id", todayDaily.question_id)
      .maybeSingle();
    todayQuestionText = question?.text ?? null;

    const { data: answers } = await supabase
      .from("ama_answers")
      .select("user_id, answer_text")
      .eq("daily_id", todayDaily.id);
    todayAnswers = answers ?? [];
  }

  const myAnswer = todayAnswers.find((a) => a.user_id === ctx.userId)?.answer_text ?? null;

  const { data: pastDaily } = await supabase
    .from("ama_daily")
    .select("id, question_id, checkin_date")
    .eq("couple_id", ctx.coupleId)
    .lt("checkin_date", today)
    .order("checkin_date", { ascending: false })
    .limit(30);

  const pastQuestionIds = [...new Set((pastDaily ?? []).map((d) => d.question_id))];
  const { data: pastQuestions } = pastQuestionIds.length
    ? await supabase.from("ama_questions").select("id, text").in("id", pastQuestionIds)
    : { data: [] as { id: string; text: string }[] };
  const questionTextMap = new Map((pastQuestions ?? []).map((q) => [q.id, q.text]));

  const pastDailyIds = (pastDaily ?? []).map((d) => d.id);
  const { data: pastAnswers } = pastDailyIds.length
    ? await supabase.from("ama_answers").select("daily_id, user_id, answer_text").in("daily_id", pastDailyIds)
    : { data: [] as { daily_id: string; user_id: string; answer_text: string }[] };

  return (
    <div>
      <PageHeading title="Ask Me Anything" subtitle="One question a day, for both of you." />

      <Card className="mb-8">
        {todayQuestionText ? (
          <>
            <p className="font-serif text-lg text-charcoal">{todayQuestionText}</p>
            {ctx.partner && (
              <p className="mt-2 text-xs text-charcoal-soft">
                {todayAnswers.some((a) => a.user_id === ctx.partner!.id)
                  ? `${ctx.partner.displayName} has answered.`
                  : `Waiting on ${ctx.partner.displayName}.`}
              </p>
            )}
            {myAnswer ? (
              <div className="mt-4 space-y-3">
                {todayAnswers.map((a) => (
                  <div key={a.user_id} className="rounded-xl bg-white p-3 text-sm">
                    <p className="mb-1 text-xs font-medium text-rose-dark">{nameFor(a.user_id)}</p>
                    <p className="whitespace-pre-wrap text-charcoal">{a.answer_text}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-4">
                <Composer
                  action={answerAma}
                  placeholder="Your answer…"
                  submitLabel="Answer"
                  extraFields={<input type="hidden" name="dailyId" value={todayDaily!.id} />}
                />
              </div>
            )}
          </>
        ) : (
          <p className="text-sm text-charcoal-soft">No question available right now.</p>
        )}
      </Card>

      <section>
        <h2 className="mb-3 font-serif text-lg text-charcoal">Past questions</h2>
        <ul className="space-y-3">
          {pastDaily?.map((d) => (
            <li key={d.id}>
              <Card tone="white" className="border border-blush">
                <p className="text-xs text-charcoal-soft">{formatDate(d.checkin_date)}</p>
                <p className="mt-1 font-medium text-charcoal">{questionTextMap.get(d.question_id)}</p>
                <div className="mt-3 space-y-2">
                  {pastAnswers
                    ?.filter((a) => a.daily_id === d.id)
                    .map((a) => (
                      <div key={a.user_id} className="rounded-xl bg-blush p-3 text-sm">
                        <p className="mb-1 text-xs font-medium text-rose-dark">{nameFor(a.user_id)}</p>
                        <p className="whitespace-pre-wrap text-charcoal">{a.answer_text}</p>
                      </div>
                    ))}
                  {!pastAnswers?.some((a) => a.daily_id === d.id) && (
                    <p className="text-xs text-charcoal-soft">No answers recorded.</p>
                  )}
                </div>
              </Card>
            </li>
          ))}
          {!pastDaily?.length && <p className="text-sm text-charcoal-soft">No history yet.</p>}
        </ul>
      </section>
    </div>
  );
}
