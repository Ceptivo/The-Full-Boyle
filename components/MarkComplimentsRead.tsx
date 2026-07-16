"use client";

import { useEffect, useRef } from "react";
import { markComplimentsRead } from "@/app/actions/compliments";

export function MarkComplimentsRead({ ids }: { ids: string[] }) {
  const fired = useRef(false);

  useEffect(() => {
    if (fired.current || !ids.length) return;
    fired.current = true;
    markComplimentsRead(ids);
  }, [ids]);

  return null;
}
