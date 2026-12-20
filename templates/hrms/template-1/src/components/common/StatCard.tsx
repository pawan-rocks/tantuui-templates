import { Link } from "react-router-dom";
import { Text } from "@tantuui/react";
import { Icon } from "./Icon";
import type { IconName } from "../../types";

export function StatCard({
  label, value, hint, icon, tone, to,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: IconName;
  tone?: "success" | "warning" | "danger" | "info";
  /** When set, the whole card navigates (e.g. to a filtered list). */
  to?: string;
}) {
  const body = (
    <>
      <div className="tui-flex tui-flex-col tui-gap-1 tui-min-w-0">
        <Text as="span" size="sm" color="secondary">{label}</Text>
        <Text as="span" size="3xl" weight="bold">{value}</Text>
        {hint && <Text as="span" size="xs" color="secondary">{hint}</Text>}
      </div>
      <span className={`stat-card__icon ${tone ? `stat-card__icon--${tone}` : ""}`}><Icon name={icon} /></span>
    </>
  );
  return to ? (
    <Link to={to} className="card stat-card">{body}</Link>
  ) : (
    <div className="card stat-card">{body}</div>
  );
}
