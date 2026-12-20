"use client";
import { Button } from "@/shared/ui";
import { StatCard, StatGrid } from "@/shared/components/StatCard";
import { Icon } from "@/shared/components/Icon";
import { PageTabs } from "@/shared/components/PageTabs";
import { diffDays } from "@/shared/utils/day";
import { useTeam, type TeamTab } from "../TeamContext";

export function TeamHeaderActions() {
  const { openDrawer } = useTeam();
  return (
    <>
      <span className="tui-hidden sm:tui-inline-flex">
        <Button variant="outline" size="md" leadingIcon={<Icon name="upload" />} aria-haspopup="dialog" onClick={() => openDrawer({ type: "import" })}>
          Import members
        </Button>
      </span>
      <Button intent="indigo" size="md" leadingIcon={<Icon name="person_add" />} aria-label="Add member" aria-haspopup="dialog" onClick={() => openDrawer({ type: "add" })}>
        {/* Icon only on phones */}
        <span className="tui-hidden sm:tui-inline">Add member</span>
      </Button>
    </>
  );
}

export function TeamKpis() {
  const { members, invitations, teams, today } = useTeam();
  const joined = members.filter((m) => diffDays(m.joined, today) <= 30).length;
  return (
    <StatGrid label="Team summary">
      <StatCard
        label="Total members"
        value={members.length}
        icon="group"
        tone="info"
        trend={joined ? { text: `+${joined}`, srText: "joined in the last 30 days" } : undefined}
      />
      <StatCard label="Active members" value={members.filter((m) => m.status === "Active").length} icon="check_circle" tone="success" />
      <StatCard label="Pending invites" value={invitations.length} icon="mail" tone="orange" />
      <StatCard label="Teams" value={teams.length} icon="workspaces" tone="indigo" />
    </StatGrid>
  );
}

export const TEAM_PANEL_ID = "team-panel";

export function TeamTabs() {
  const { tab, setTab, members, teams, roles, invitations } = useTeam();
  const tabs: { id: TeamTab; label: string }[] = [
    { id: "members", label: `Members (${members.length})` },
    { id: "teams", label: `Teams (${teams.length})` },
    { id: "roles", label: `Roles & Permissions (${roles.length})` },
    { id: "invitations", label: `Invitations (${invitations.length})` },
  ];
  return (
    <div className="tui-border-b-1 tui-border-coal-200">
      <PageTabs tabs={tabs} value={tab} onChange={setTab} aria-label="Team sections" idPrefix="team" panelId={TEAM_PANEL_ID} />
    </div>
  );
}
