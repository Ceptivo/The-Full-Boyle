"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCoupleContext } from "@/lib/couple";

export async function startRmmRound() {
  const { coupleId } = await getCoupleContext();
  const supabase = await createClient();

  const { data: usedRows } = await supabase
    .from("rmm_rounds")
    .select("question_id")
    .eq("couple_id", coupleId);
  const usedSet = new Set((usedRows ?? []).map((u) => u.question_id));

  const { data: allQuestions } = await supabase.from("rmm_questions").select("id");
  const unused = (allQuestions ?? []).filter((q) => !usedSet.has(q.id));
  const pool = unused.length ? unused : allQuestions ?? [];
  const pick = pool[Math.floor(Math.random() * pool.length)];
  if (!pick) return;

  const { error } = await supabase
    .from("rmm_rounds")
    .insert({ couple_id: coupleId, question_id: pick.id });

  if (error) throw new Error(error.message);

  revalidatePath("/read-my-mind");
}

export async function answerRmmRound(formData: FormData) {
  const roundId = String(formData.get("roundId") ?? "");
  const answerText = String(formData.get("content") ?? "").trim();
  if (!roundId || !answerText) return;

  const { userId } = await getCoupleContext();
  const supabase = await createClient();

  const { error } = await supabase.from("rmm_answers").insert({
    round_id: roundId,
    user_id: userId,
    answer_text: answerText,
  });

  if (error) throw new Error(error.message);

  revalidatePath("/read-my-mind");
}

export async function toggleRmmMatch(roundId: string, match: boolean) {
  const supabase = await createClient();
  await supabase.from("rmm_rounds").update({ match }).eq("id", roundId);
  revalidatePath("/read-my-mind");
}
