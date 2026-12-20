import { Pill } from "@tantuui/react";
import type { Intent } from "@tantuui/react";

const INTENT: Record<string, Intent> = {
  // positive
  Active: "success", Present: "success", Approved: "success", Completed: "success", Published: "success",
  Open: "success", Hired: "success", "On track": "success", Public: "success",
  // attention
  Pending: "warning", Probation: "warning", Late: "warning", Processing: "warning", "In progress": "warning",
  Expiring: "warning", "At risk": "warning", "On hold": "warning", Optional: "warning", Scheduled: "default",
  // negative
  Rejected: "danger", Absent: "danger", Expired: "danger",
  // informational
  "On leave": "default", Submitted: "default", Company: "default", Offer: "default", Interview: "default",
  // neutral
  Inactive: "default", Draft: "default", Closed: "default", "Not started": "default",
};

/** Pill with a text label, so state is never communicated by color alone. */
export function StatusBadge({ status }: { status: string }) {
  return <Pill label={status} variant="subtle" size="sm" intent={INTENT[status] ?? "default"} />;
}
