/** Initials used on tasks and projects, mapped to the person's name on the Team page. */
const people: Record<string, string> = {
  AJ: "Aarav Joshi",
  SM: "Sneha Mehta",
  MC: "Manish Chauhan",
  ED: "Esha Desai",
  DC: "Dev Chopra",
};

function href(path: string, params: Record<string, string | undefined>): string {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v) qs.set(k, v);
  const s = qs.toString();
  return s ? `${path}?${s}` : path;
}

/** Team page with a member's profile open. Accepts a full name or known initials. */
export const teamHref = (member: string) => href("/team/", { member: people[member] ?? member });
/** Projects page filtered to one person (initials) and/or a search text. */
export const projectsHref = (o: { team?: string; q?: string } = {}) => href("/projects/", o);
/** Tasks page filtered to one assignee (initials). */
export const tasksHref = (assignee?: string) => href("/tasks/", { assignee });
