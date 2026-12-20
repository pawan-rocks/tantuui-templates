import { Link } from "react-router-dom";
import { fullName, initials } from "../../lib/format";
import type { Employee } from "../../types";

const PALETTE = ["", "avatar--c1", "avatar--c2", "avatar--c3", "avatar--c4", "avatar--c5"];

function paletteFor(key: string): string {
  let hash = 0;
  for (const ch of key) hash = (hash * 31 + ch.charCodeAt(0)) % 997;
  return PALETTE[hash % PALETTE.length];
}

/** Initials avatar. TantuUI has no Avatar component, so this is composed from tokens. */
export function EmployeeAvatar({ name, size = "md" }: { name: string; size?: "sm" | "md" | "lg" | "xl" }) {
  const cls = ["avatar", size === "md" ? "" : `avatar--${size}`, paletteFor(name)].filter(Boolean).join(" ");
  return (
    <span className={cls} aria-hidden="true">
      {initials(name)}
    </span>
  );
}

/** Name link for use inside a TableCell title; does not trigger the row click. */
export function PersonLink({ to, children }: { to: string; children: string }) {
  return (
    <Link to={to} className="link-btn" onClick={(e) => e.stopPropagation()}>
      {children}
    </Link>
  );
}

/** Avatar with name and a secondary line (cards, drawers, lists). Tables use TableCell slots instead. */
export function EmployeeSummary({
  employee, sub, to, size = "md",
}: {
  employee: Pick<Employee, "firstName" | "lastName" | "designation">;
  sub?: string;
  to?: string;
  size?: "sm" | "md" | "lg";
}) {
  const name = fullName(employee);
  return (
    <div className="person">
      <EmployeeAvatar name={name} size={size} />
      <div className="person__text">
        {to ? (
          <Link to={to} className="person__name link-btn" onClick={(e) => e.stopPropagation()}>{name}</Link>
        ) : (
          <span className="person__name">{name}</span>
        )}
        <span className="person__sub">{sub ?? employee.designation}</span>
      </div>
    </div>
  );
}
