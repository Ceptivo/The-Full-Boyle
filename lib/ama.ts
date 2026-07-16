import "server-only";
import { createClient } from "@/lib/supabase/server";

// Lazily picks (and persists) the couple's question for the given date,
// cycling through unused questions before repeating any. Idempotent: safe
// to call from both partners' page loads without double-inserting.
export async function getOrCreateTodayQuestion(
  coupleId: string,
  today: string
): Promise<{ id: string; question_id: string } | null> {
  const supabase = await createClient();

  const { data: existing } = await supabase
    .from("ama_daily")
    .select("id, question_id")
    .eq("couple_id", coupleId)
    .eq("checkin_date", today)
    .maybeSingle();

  if (existing) return existing;

  const { data: usedRows } = await supabase
    .from("ama_daily")
    .select("question_id")
    .eq("couple_id", coupleId);
  const usedSet = new Set((usedRows ?? []).map((u) => u.question_id));

  const { data: allQuestions } = await supabase.from("ama_questions").select("id");
  const unused = (allQuestions ?? []).filter((q) => !usedSet.has(q.id));
  const pool = unused.length ? unused : allQuestions ?? [];
  const pick = pool[Math.floor(Math.random() * pool.length)];

  if (!pick) return null;

  const { data: inserted } = await supabase
    .from("ama_daily")
    .upsert(
      { couple_id: coupleId, question_id: pick.id, checkin_date: today },
      { onConflict: "couple_id,checkin_date", ignoreDuplicates: true }
    )
    .select("id, question_id")
    .maybeSingle();

  if (inserted) return inserted;

  // Partner's page load won the race between our check and our insert.
  const { data: settled } = await supabase
    .from("ama_daily")
    .select("id, question_id")
    .eq("couple_id", coupleId)
    .eq("checkin_date", today)
    .maybeSingle();

  return settled ?? null;
}
