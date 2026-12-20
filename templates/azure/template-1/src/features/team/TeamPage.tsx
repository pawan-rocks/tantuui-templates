"use client";
import { Header } from "@/shared/layout/Header";
import { TeamProvider, useTeam } from "./TeamContext";
import { TEAM_PANEL_ID, TeamHeaderActions, TeamKpis, TeamTabs } from "./components/TeamOverview";
import { MembersTab } from "./components/MembersTab";
import { InvitationsTab, RolesTab, TeamsTab } from "./components/OtherTabs";
import { TeamDrawers } from "./components/TeamDrawers";
import { TeamUrlSync } from "./components/UrlSync";

function Panel() {
  const { tab, notice } = useTeam();
  return (
    <>
      <div id={TEAM_PANEL_ID} role="tabpanel" aria-labelledby={`team-tab-${tab}`} className="tui-flex tui-flex-col tui-gap-4">
        {tab === "members" && <MembersTab />}
        {tab === "teams" && <TeamsTab />}
        {tab === "roles" && <RolesTab />}
        {tab === "invitations" && <InvitationsTab />}
      </div>
      {/* Screen readers hear the result of each action */}
      <p className="tui-sr-only" aria-live="polite">{notice}</p>
    </>
  );
}

export function TeamPage() {
  return (
    <TeamProvider>
      <Header title="Team" subtitle="Manage your team members, roles and access across projects" searchPlaceholder="Search people" actions={<TeamHeaderActions />} />
      <main className="tui-flex tui-flex-col tui-gap-4 tui-p-4 md:tui-px-6">
        <TeamKpis />
        <section aria-label="Team" className="tui-flex tui-flex-col tui-gap-4 tui-bg-white tui-border-1 tui-border-coal-200 tui-rounded-xl tui-px-4 tui-pb-4">
          <TeamTabs />
          <Panel />
        </section>
      </main>
      <TeamDrawers />
      <TeamUrlSync />
    </TeamProvider>
  );
}
