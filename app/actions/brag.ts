"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCoupleContext } from "@/lib/couple";
import type { BragCategory } from "@/lib/types";

const VALID_CATEGORIES: BragCategory[] = ["work", "personal", "fitness", "other"];

export async function addBragPost(formData: FormData) {
  const content = String(formData.get("content") ?? "").trim();
  const categoryRaw = String(formData.get("category") ?? "personal");
  const subjectId = String(formData.get("subjectId") ?? "");
  const category = (VALID_CATEGORIES as string[]).includes(categoryRaw)
    ? (categoryRaw as BragCategory)
    : "personal";

  if (!content || !subjectId) return;

  const { userId, coupleId } = await getCoupleContext();
  const supabase = await createClient();

  const { error } = await supabase.from("brag_posts").insert({
    couple_id: coupleId,
    author_id: userId,
    subject_id: subjectId,
    category,
    content,
  });

  if (error) throw new Error(error.message);

  revalidatePath("/brag-board");
  revalidatePath("/");
}

export async function toggleBragReaction(postId: string, emoji: string) {
  const { userId } = await getCoupleContext();
  const supabase = await createClient();

  const { data: existing } = await supabase
    .from("brag_reactions")
    .select("id, emoji")
    .eq("post_id", postId)
    .eq("user_id", userId)
    .maybeSingle();

  if (existing && existing.emoji === emoji) {
    await supabase.from("brag_reactions").delete().eq("id", existing.id);
  } else if (existing) {
    await supabase.from("brag_reactions").update({ emoji }).eq("id", existing.id);
  } else {
    await supabase.from("brag_reactions").insert({ post_id: postId, user_id: userId, emoji });
  }

  revalidatePath("/brag-board");
  revalidatePath("/");
}
