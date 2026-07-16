"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCoupleContext } from "@/lib/couple";

export async function recordMood(formData: FormData) {
  const moodScore = Number(formData.get("moodScore"));
  const emoji = String(formData.get("emoji") ?? "");
  const checkinDate = String(formData.get("checkinDate") ?? "");

  if (!checkinDate || !emoji || !Number.isFinite(moodScore) || moodScore < 1 || moodScore > 10) {
    return;
  }

  const { userId, coupleId } = await getCoupleContext();
  const supabase = await createClient();

  const { error } = await supabase.from("mood_checkins").insert({
    couple_id: coupleId,
    user_id: userId,
    mood_score: moodScore,
    emoji,
    checkin_date: checkinDate,
  });

  if (error && !error.message.includes("duplicate key")) {
    throw new Error(error.message);
  }

  revalidatePath("/mood");
  revalidatePath("/");
}
