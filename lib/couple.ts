import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

export interface CouplePartner {
  id: string;
  displayName: string;
  partnerSlot: 1 | 2;
}

export interface CoupleContext {
  userId: string;
  coupleId: string;
  me: CouplePartner;
  partner: CouplePartner | null;
}

// Centralizes the auth + couple-membership check so every page and Server
// Action verifies the same way. Redirects to /login when there is no
// session or no linked profile.
export const getCoupleContext = cache(async (): Promise<CoupleContext> => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, couple_id, partner_slot, display_name")
    .order("partner_slot", { ascending: true });

  const me = profiles?.find((p) => p.id === user.id);

  if (!me) {
    redirect("/login");
  }

  const partnerRow = profiles?.find((p) => p.id !== user.id) ?? null;

  return {
    userId: user.id,
    coupleId: me.couple_id,
    me: { id: me.id, displayName: me.display_name, partnerSlot: me.partner_slot },
    partner: partnerRow
      ? {
          id: partnerRow.id,
          displayName: partnerRow.display_name,
          partnerSlot: partnerRow.partner_slot,
        }
      : null,
  };
});

export function nameResolver(ctx: Pick<CoupleContext, "userId" | "me" | "partner">) {
  return (profileId: string) =>
    profileId === ctx.userId ? "You" : (ctx.partner?.displayName ?? "Your partner");
}
