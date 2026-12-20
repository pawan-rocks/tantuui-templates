"use client";
import { Suspense } from "react";
import { useUrlParams } from "@/shared/hooks/useUrlParams";
import { useTeam } from "../TeamContext";

/** `?member=<full name>` opens that member's profile (or searches for it when there is no exact match). */
function Sync() {
  const { members, setTab, setFilter, openDrawer } = useTeam();
  useUrlParams((params) => {
    const member = params.get("member");
    if (!member) return;
    setTab("members");
    const match = members.find((m) => m.name.toLowerCase() === member.toLowerCase());
    if (match) openDrawer({ type: "view", id: match.id });
    else setFilter("query", member);
  });
  return null;
}

export function TeamUrlSync() {
  return (
    <Suspense fallback={null}>
      <Sync />
    </Suspense>
  );
}
