"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCoupleContext } from "@/lib/couple";

export async function addGratitudeEntry(formData: FormData) {
  const content = String(formData.get("content") ?? "").trim();
  if (!content) return;

  const { userId, coupleId } = await getCoupleContext();
  const supabase = await createClient();

  const { error } = await supabase.from("gratitude_entries").insert({
    couple_id: coupleId,
    author_id: userId,
    content,
  });

  if (error) throw new Error(error.message);

  revalidatePath("/gratitude");
  revalidatePath("/");
}
