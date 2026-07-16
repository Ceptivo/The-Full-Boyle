"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCoupleContext } from "@/lib/couple";

export async function sendCompliment(formData: FormData) {
  const content = String(formData.get("content") ?? "").trim();
  const unlockAtLocal = String(formData.get("unlockAt") ?? "");
  if (!content || !unlockAtLocal) return;

  const { userId, coupleId, partner } = await getCoupleContext();
  if (!partner) return;

  const unlockAt = new Date(unlockAtLocal).toISOString();

  const supabase = await createClient();
  const { error } = await supabase.from("compliments").insert({
    couple_id: coupleId,
    sender_id: userId,
    recipient_id: partner.id,
    content,
    unlock_at: unlockAt,
  });

  if (error) throw new Error(error.message);

  revalidatePath("/compliments");
  revalidatePath("/");
}

export async function markComplimentsRead(ids: string[]) {
  if (!ids.length) return;

  const supabase = await createClient();
  await supabase
    .from("compliments")
    .update({ read_at: new Date().toISOString() })
    .in("id", ids)
    .is("read_at", null);

  revalidatePath("/compliments");
}
