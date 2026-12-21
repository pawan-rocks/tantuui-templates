"use client";
import { Button, Tag, Text, type TableColumn } from "@/shared/ui";
import { Icon } from "@/shared/components/Icon";
import { ActionMenu } from "@/shared/components/ActionMenu";
import { ResponsiveTable } from "@/shared/components/ResponsiveTable";
import { PermissionMatrix } from "./PermissionMatrix";
import { EmptyState } from "@/shared/components/ViewControls";
import { AvatarStack } from "@/shared/components/AvatarStack";
import { addDays, diffDays, formatDayLong } from "@/shared/utils/day";
import { INVITE_DAYS, initials, permissions, type Invitation } from "../data";
import { useTeam } from "../TeamContext";

/* ------------------------------------------------------------------ Teams */

export function TeamsTab() {
  const { teams, members, showTeam, openDrawer } = useTeam();
  return (
    <div className="tui-flex tui-flex-col tui-gap-4">
      <div className="tui-flex tui-items-center tui-justify-between tui-gap-3">
        <Text size="sm" color="secondary">{teams.length} teams</Text>
        <Button intent="indigo" size="sm" leadingIcon={<Icon name="add" size="sm" />} aria-haspopup="dialog" onClick={() => openDrawer({ type: "team" })}>
          Create team
        </Button>
      </div>
      <ul className="tui-grid tui-grid-cols-1 sm:tui-grid-cols-2 xl:tui-grid-cols-4 tui-gap-3">
        {teams.map((t) => {
          const people = members.filter((m) => m.team === t.name);
          const shown = people.slice(0, 4).map((m) => initials(m.name));
          return (
            <li key={t.id} className="tui-flex tui-flex-col tui-gap-3 tui-p-4 tui-rounded-xl tui-border-1 tui-border-coal-200 tui-bg-white">
              <div className="tui-flex tui-items-center tui-gap-3">
                <span className="tui-w-10 tui-h-10 tui-shrink-0 tui-rounded-lg tui-bg-indigo-50 tui-text-indigo-600 tui-flex tui-items-center tui-justify-center" aria-hidden="true">
                  <Icon name={t.icon} size="xl" />
                </span>
                <div className="tui-min-w-0">
                  <Text as="h3" size="sm" weight="semibold" className="tui-truncate">{t.name}</Text>
                  <Text as="p" size="2xs" color="secondary" className="tui-truncate">{t.description}</Text>
                </div>
              </div>
              <div className="tui-flex tui-items-center tui-justify-between tui-gap-2">
                {shown.length ? <AvatarStack initials={shown} more={people.length > 4 ? people.length - 4 : undefined} size="sm" /> : <Text size="xs" color="secondary">No members yet</Text>}
                <Text size="xs" color="secondary">{people.length} member{people.length === 1 ? "" : "s"}</Text>
              </div>
              <div className="tui-flex tui-items-center tui-justify-between tui-gap-2 tui-pt-3 tui-border-t-1 tui-border-coal-100">
                <Text size="xs" color="secondary" className="tui-truncate">Lead: {t.lead || "—"}</Text>
                <Button variant="plain" size="xs" intent="indigo" trailingIcon={<Icon name="arrow_forward" size="sm" />} onClick={() => showTeam(t.name)}>
                  View members
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ Roles & permissions */



export function RolesTab() {
  const { roles, members, openDrawer } = useTeam();
  return (
    <div className="tui-flex tui-flex-col tui-gap-4">
      <ul className="tui-grid tui-grid-cols-1 sm:tui-grid-cols-2 xl:tui-grid-cols-4 tui-gap-3">
        {roles.map((r) => {
          const count = members.filter((m) => m.role === r.name).length;
          return (
            <li key={r.id} className="tui-flex tui-flex-col tui-gap-2 tui-p-4 tui-rounded-xl tui-border-1 tui-border-coal-200 tui-bg-white">
              <div className="tui-flex tui-items-center tui-justify-between tui-gap-2">
                <Tag label={r.name} intent={r.intent} size="sm" />
                <Text size="xs" color="secondary">{count} member{count === 1 ? "" : "s"}</Text>
              </div>
              <Text as="p" size="xs" color="secondary">{r.description}</Text>
              <div className="tui-flex tui-items-center tui-justify-between tui-gap-2 tui-mt-auto tui-pt-2">
                <Text size="xs" weight="medium">{r.permissions.length} of {permissions.length} permissions</Text>
                <Button variant="plain" size="xs" intent="indigo" aria-haspopup="dialog" onClick={() => openDrawer({ type: "role", id: r.id })}>
                  Edit
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
      <PermissionMatrix />
    </div>
  );
}

/* ------------------------------------------------------------------ Invitations */

function expiry(inv: Invitation, today: string) {
  const left = INVITE_DAYS - diffDays(inv.sent, today);
  return left > 0 ? { label: `Expires in ${left} day${left === 1 ? "" : "s"}`, intent: left <= 2 ? ("warning" as const) : ("info" as const) } : { label: "Expired", intent: "danger" as const };
}

export function InvitationsTab() {
  const { invitations, today, resendInvite, setConfirm, openDrawer } = useTeam();
  const actions = (i: Invitation) => (
    <ActionMenu
      label={`Actions for ${i.email}`}
      items={[
        { id: "resend", label: "Resend invite", icon: "send", onSelect: () => resendInvite(i.id) },
        { id: "revoke", label: "Revoke", icon: "block", danger: true, onSelect: () => setConfirm({ type: "revoke", invite: i }) },
      ]}
    />
  );
  const columns: TableColumn<Invitation>[] = [
    {
      key: "email",
      title: "Email",
      minWidth: "220px",
      render: (_, i) => (
        <span className="tui-flex tui-items-center tui-gap-2 tui-min-w-0">
          <Icon name="mail" size="lg" className="tui-text-orange-600 tui-shrink-0" />
          <Text as="span" size="sm" weight="medium" className="tui-truncate">{i.email}</Text>
        </span>
      ),
    },
    { key: "role", title: "Role", dataIndex: "role" },
    { key: "team", title: "Team", dataIndex: "team" },
    { key: "invitedBy", title: "Invited by", dataIndex: "invitedBy" },
    { key: "sent", title: "Sent", render: (_, i) => <Text size="sm">{formatDayLong(i.sent)}</Text> },
    {
      key: "expires",
      title: "Status",
      render: (_, i) => {
        const e = expiry(i, today);
        return <Tag label={e.label} intent={e.intent} size="sm" />;
      },
    },
    { key: "actions", title: "Actions", align: "center", width: "72px", render: (_, i) => actions(i) },
  ];
  return (
    <div className="tui-flex tui-flex-col tui-gap-4">
      <div className="tui-flex tui-items-center tui-justify-between tui-gap-3">
        <Text size="sm" color="secondary">Invitations expire {INVITE_DAYS} days after they are sent (on {formatDayLong(addDays(today, INVITE_DAYS))} for one sent today).</Text>
        <Button intent="indigo" size="sm" leadingIcon={<Icon name="send" size="sm" />} aria-haspopup="dialog" onClick={() => openDrawer({ type: "add" })}>
          Invite member
        </Button>
      </div>
      <ResponsiveTable
        columns={columns}
        dataSource={invitations}
        rowKey="id"
        noun="invitations"
        fit="screen"
        perPageKey="team-invitations"
        renderCard={(i) => {
          const e = expiry(i, today);
          return (
            <>
              <div className="tui-flex tui-items-start tui-justify-between tui-gap-2">
                <span className="tui-min-w-0">
                  <Text as="span" size="sm" weight="semibold" className="tui-block tui-truncate">{i.email}</Text>
                  <Text as="span" size="2xs" color="secondary">{i.role} · {i.team}</Text>
                </span>
                {actions(i)}
              </div>
              <div className="tui-flex tui-flex-wrap tui-items-center tui-justify-between tui-gap-2">
                <Tag label={e.label} intent={e.intent} size="sm" />
                <Text size="xs" color="secondary">Sent {formatDayLong(i.sent)} by {i.invitedBy}</Text>
              </div>
            </>
          );
        }}
        empty={<EmptyState icon="mark_email_read" title="No pending invitations" />}
      />
    </div>
  );
}
