"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCoupleContext } from "@/lib/couple";

export async function answerAma(formData: FormData) {
  const dailyId = String(formData.get("dailyId") ?? "");
  const answerText = String(formData.get("content") ?? "").trim();
  if (!dailyId || !answerText) return;

  const { userId } = await getCoupleContext();
  const supabase = await createClient();

  const { error } = await supabase.from("ama_answers").insert({
    daily_id: dailyId,
    user_id: userId,
    answer_text: answerText,
  });

  if (error) throw new Error(error.message);

  revalidatePath("/ask-me-anything");
  revalidatePath("/");
}
