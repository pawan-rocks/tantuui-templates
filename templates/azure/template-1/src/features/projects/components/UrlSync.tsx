"use client";
import { Suspense } from "react";
import { useUrlParams } from "@/shared/hooks/useUrlParams";
import { defaultFilters, useProjects } from "../ProjectsContext";

/** `?team=<initials>` and `?q=<text>` start the list filtered. */
function Sync() {
  const { replaceFilters } = useProjects();
  useUrlParams((params) => {
    const team = params.get("team");
    const q = params.get("q");
    if (!team && !q) return;
    replaceFilters({ ...defaultFilters, team: team ?? "all", query: q ?? "" });
  });
  return null;
}

export function ProjectsUrlSync() {
  return (
    <Suspense fallback={null}>
      <Sync />
    </Suspense>
  );
}
