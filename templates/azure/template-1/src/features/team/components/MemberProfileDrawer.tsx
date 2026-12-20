"use client";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Button, Tag, Text } from "@/shared/ui";
import { Icon } from "@/shared/components/Icon";
import { Avatar } from "@/shared/components/Avatar";
import { Card } from "@/shared/components/Card";
import { StatusTag } from "@/shared/components/StatusTag";
import { ResponsiveDrawer } from "@/shared/components/ResponsiveDrawer";
import { projectsHref, tasksHref } from "@/shared/utils/links";
import { diffDays, formatDayLong } from "@/shared/utils/day";
import { initials, permissions, statusIntent } from "../data";
import { useTeam } from "../TeamContext";

/** "12 days", "4 months", "1 year 2 months" */
function tenure(days: number): string {
  const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;
  if (days < 30) return plural(Math.max(0, days), "day");
  const months = Math.floor(days / 30.44);
  if (months < 12) return plural(months, "month");
  const y = Math.floor(months / 12);
  const m = months % 12;
  return m ? `${plural(y, "year")} ${plural(m, "month")}` : plural(y, "year");
}

function StatTile({ icon, label, value }: { icon: string; label: string; value: ReactNode }) {
  return (
    <div className="tui-flex tui-flex-col tui-gap-1 tui-p-3 tui-rounded-lg tui-border-1 tui-border-coal-200 tui-bg-white tui-min-w-0">
      <span className="tui-inline-flex tui-items-center tui-gap-1 tui-text-coal-500">
        <Icon name={icon} size="sm" />
        <Text as="span" size="2xs" color="secondary">{label}</Text>
      </span>
      <Text as="span" size="md" weight="semibold" className="tui-truncate">{value}</Text>
    </div>
  );
}

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="tui-flex tui-items-center tui-justify-between tui-gap-4 tui-py-3 tui-border-b-1 tui-border-coal-100 last:tui-border-b-0">
      <dt><Text as="span" size="sm" color="secondary">{label}</Text></dt>
      <dd className="tui-min-w-0 tui-text-right"><Text as="span" size="sm" weight="medium">{children}</Text></dd>
    </div>
  );
}

export function MemberProfileDrawer() {
  const { drawer, closeDrawer, members, roles, teams, today, openDrawer, setConfirm } = useTeam();
  const m = drawer?.type === "view" ? members.find((x) => x.id === drawer.id) : undefined;
  const role = roles.find((r) => r.name === m?.role);
  const team = teams.find((t) => t.name === m?.team);
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    if (!m) return;
    try {
      await navigator.clipboard.writeText(m.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: nothing to do, the email is visible
    }
  };

  const groups = [...new Set(permissions.map((p) => p.group))];
  const allowed = role ? permissions.filter((p) => role.permissions.includes(p.id)).length : 0;

  return (
    <ResponsiveDrawer
      isOpen={!!m}
      onClose={closeDrawer}
      title="Member profile"
      width="560px"
      footer={
        m && (
          <>
            <Button variant="outline" size="md" intent="danger" leadingIcon={<Icon name="person_remove" />} onClick={() => { closeDrawer(); setConfirm({ type: "remove", member: m }); }}>
              Remove
            </Button>
            <Button intent="indigo" size="md" leadingIcon={<Icon name="edit" />} onClick={() => openDrawer({ type: "edit", id: m.id })}>
              Edit member
            </Button>
          </>
        )
      }
    >
      {m && (
        <div className="tui-flex tui-flex-col tui-gap-4">
          {/* Identity */}
          <section aria-label="Identity" className="tui-flex tui-flex-col tui-gap-4 tui-p-5 tui-rounded-xl tui-bg-indigo-50 tui-border-1 tui-border-indigo-100">
            <div className="tui-flex tui-items-center tui-gap-4">
              <Avatar initials={initials(m.name)} label={m.name} size="lg" />
              <div className="tui-min-w-0 tui-flex tui-flex-col tui-gap-2">
                <Text as="h3" size="xl" weight="bold" className="tui-truncate">{m.name}</Text>
                <div className="tui-flex tui-flex-wrap tui-items-center tui-gap-2">
                  <Tag label={m.role} intent={role?.intent ?? "coal"} size="sm" />
                  <StatusTag label={m.status} intent={statusIntent[m.status]} />
                </div>
              </div>
            </div>
            <div className="tui-flex tui-flex-wrap tui-items-center tui-justify-between tui-gap-2 tui-pt-3 tui-border-t-1 tui-border-indigo-100">
              <span className="tui-inline-flex tui-items-center tui-gap-2 tui-min-w-0 tui-text-coal-600">
                <Icon name="mail" size="md" />
                <Text as="span" size="sm" className="tui-truncate">{m.email}</Text>
              </span>
              <div className="tui-flex tui-gap-1">
                <Button variant="plain" size="sm" intent="indigo" leadingIcon={<Icon name="send" size="sm" />} onClick={() => window.open(`mailto:${encodeURIComponent(m.email)}`, "_self")}>
                  Email
                </Button>
                <Button variant="plain" size="sm" intent="indigo" leadingIcon={<Icon name={copied ? "check" : "content_copy"} size="sm" />} onClick={copyEmail} aria-live="polite">
                  {copied ? "Copied" : "Copy email"}
                </Button>
              </div>
            </div>
          </section>

          {/* At a glance */}
          <div className="tui-grid tui-grid-cols-3 tui-gap-3">
            <StatTile icon="folder" label="Projects" value={m.projects} />
            <StatTile icon={team?.icon ?? "group"} label="Team" value={m.team} />
            <StatTile icon="schedule" label="Member for" value={tenure(diffDays(m.joined, today))} />
          </div>

          <div className="tui-flex tui-flex-wrap tui-gap-2">
            <Link href={tasksHref(initials(m.name))} className="tui-inline-flex tui-items-center tui-gap-1 tui-px-3 tui-py-1_5 tui-rounded-lg tui-border-1 tui-border-indigo-200 tui-text-sm tui-font-medium tui-text-indigo-700 tui-no-underline hover:tui-bg-indigo-50 tui-focus-ring">
              <Icon name="check_box" size="sm" /> View tasks
            </Link>
            <Link href={projectsHref({ team: initials(m.name) })} className="tui-inline-flex tui-items-center tui-gap-1 tui-px-3 tui-py-1_5 tui-rounded-lg tui-border-1 tui-border-indigo-200 tui-text-sm tui-font-medium tui-text-indigo-700 tui-no-underline hover:tui-bg-indigo-50 tui-focus-ring">
              <Icon name="folder" size="sm" /> View projects
            </Link>
          </div>
          <Card title="Details">
            <dl>
              <DetailRow label="Email">{m.email}</DetailRow>
              <DetailRow label="Team">
                <span className="tui-inline-flex tui-items-center tui-gap-1">
                  <Icon name={team?.icon ?? "group"} size="sm" className="tui-text-indigo-600" />
                  {m.team}
                </span>
              </DetailRow>
              <DetailRow label="Team lead">{team?.lead && team.lead !== m.name ? team.lead : "—"}</DetailRow>
              <DetailRow label="Role">{m.role}</DetailRow>
              <DetailRow label="Joined on">{formatDayLong(m.joined)}</DetailRow>
            </dl>
          </Card>

          {role && (
            <Card title="Access" info={`Permissions come from the ${role.name} role. Change them in Roles & Permissions.`} action={<Tag label={`${allowed} of ${permissions.length}`} intent="indigo" size="sm" />}>
              <div className="tui-flex tui-flex-col tui-gap-4">
                {groups.map((g) => (
                  <section key={g} aria-label={g} className="tui-flex tui-flex-col tui-gap-2">
                    <Text as="h4" size="2xs" weight="semibold" color="secondary" className="tui-uppercase">{g}</Text>
                    <ul className="tui-flex tui-flex-col tui-gap-2">
                      {permissions.filter((p) => p.group === g).map((p) => {
                        const on = role.permissions.includes(p.id);
                        return (
                          <li key={p.id} className="tui-flex tui-items-center tui-gap-2">
                            <Icon name={on ? "check_circle" : "block"} size="md" className={on ? "tui-text-success-600" : "tui-text-coal-300"} />
                            <Text as="span" size="sm" color={on ? undefined : "secondary"}>{p.label}</Text>
                            <span className="tui-sr-only">{on ? "allowed" : "not allowed"}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                ))}
              </div>
            </Card>
          )}
        </div>
      )}
    </ResponsiveDrawer>
  );
}
