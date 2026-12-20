"use client";
import { StatCard, StatGrid } from "@/shared/components/StatCard";
import { useProjects } from "../ProjectsContext";

export function ProjectKpis() {
  const { projects } = useProjects();
  return (
    <StatGrid label="Project summary">
      <StatCard label="Total projects" value={projects.length} icon="deployed_code" tone="indigo" />
      <StatCard label="Active projects" value={projects.filter((p) => p.status !== "Completed").length} icon="play_arrow" tone="indigo" />
      <StatCard label="Completed projects" value={projects.filter((p) => p.status === "Completed").length} icon="task_alt" tone="success" />
      <StatCard label="At risk" value={projects.filter((p) => p.atRisk).length} icon="warning" tone="danger" highlight />
    </StatGrid>
  );
}
