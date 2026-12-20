"use client";
import { useState } from "react";
import { Button, Dropdown, ListGroup, ListItem, Tag, Text } from "@/shared/ui";
import { Card } from "@/shared/components/Card";
import { Icon } from "@/shared/components/Icon";
import { Progress } from "@/shared/components/Progress";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { permissions, type Role } from "../data";
import { useTeam } from "../TeamContext";

const groups = [...new Set(permissions.map((p) => p.group))];
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;

function Allowed({ on, role, label }: { on: boolean; role: string; label: string }) {
  return on ? (
    <span className="tui-inline-flex tui-items-center tui-justify-center tui-w-6 tui-h-6 tui-rounded-full tui-bg-success-50 tui-text-success-600" title={`${role}: ${label}`}>
      <Icon name="check" size="sm" />
      <span className="tui-sr-only">Allowed</span>
    </span>
  ) : (
    <span className="tui-inline-flex tui-items-center tui-justify-center tui-w-6 tui-h-6 tui-text-coal-300">
      <Icon name="remove" size="sm" />
      <span className="tui-sr-only">Not allowed</span>
    </span>
  );
}

function Legend() {
  return (
    <div className="tui-flex tui-items-center tui-gap-4" aria-hidden="true">
      <span className="tui-inline-flex tui-items-center tui-gap-1">
        <span className="tui-inline-flex tui-items-center tui-justify-center tui-w-5 tui-h-5 tui-rounded-full tui-bg-success-50 tui-text-success-600"><Icon name="check" size="xs" /></span>
        <Text as="span" size="xs" color="secondary">Allowed</Text>
      </span>
      <span className="tui-inline-flex tui-items-center tui-gap-1 tui-text-coal-300">
        <Icon name="remove" size="sm" />
        <Text as="span" size="xs" color="secondary">Not allowed</Text>
      </span>
    </div>
  );
}

/** md and up: selectable role list. Phones: a dropdown. */
function RolePicker({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const { roles, members } = useTeam();
  const desktop = useMediaQuery("(min-width: 768px)", true);
  const countFor = (r: Role) => members.filter((m) => m.role === r.name).length;
  if (!desktop) {
    return <Dropdown aria-label="Role" value={value} options={roles.map((r) => ({ value: r.id, label: r.name, subtitle: r.description }))} onChange={(v) => v && onChange(v)} />;
  }
  return (
    <nav aria-label="Roles" className="tui-w-60 tui-shrink-0">
      <ListGroup size="sm" bordered rounded radiusSize="lg" separators={false} className="tui-p-1">
        {roles.map((r) => {
          const active = r.id === value;
          return (
            <ListItem
              key={r.id}
              size="sm"
              divider={false}
              hoverable
              selected={active}
              intent="indigo"
              aria-current={active ? "true" : undefined}
              title={<span className={active ? "tui-font-semibold tui-text-indigo-700" : undefined}>{r.name}</span>}
              subtitle={plural(countFor(r), "member")}
              rightSection={<Text as="span" size="2xs" color="secondary">{r.permissions.length}/{permissions.length}</Text>}
              onClick={() => onChange(r.id)}
            />
          );
        })}
      </ListGroup>
    </nav>
  );
}

function RoleSummary({ role }: { role: Role }) {
  const { members, openDrawer } = useTeam();
  const count = members.filter((m) => m.role === role.name).length;
  const pct = Math.round((role.permissions.length / permissions.length) * 100);
  return (
    <div className="tui-flex tui-flex-wrap tui-items-start tui-justify-between tui-gap-3 tui-pb-3 tui-border-b-1 tui-border-coal-100">
      <div className="tui-flex tui-flex-col tui-gap-1 tui-min-w-0">
        <div className="tui-flex tui-items-center tui-gap-2">
          <Tag label={role.name} intent={role.intent} size="sm" />
          <Text as="span" size="xs" color="secondary">{plural(count, "member")}</Text>
        </div>
        <Text as="p" size="xs" color="secondary">{role.description}</Text>
      </div>
      <div className="tui-flex tui-items-center tui-gap-3 tui-shrink-0">
        <div className="tui-flex tui-flex-col tui-gap-1 tui-w-28">
          <Text as="span" size="xs" weight="semibold">{role.permissions.length} of {permissions.length} allowed</Text>
          <Progress value={pct} label={`${role.name}: ${role.permissions.length} of ${permissions.length} permissions`} trackClassName="tui-bg-coal-100" />
        </div>
        {role.id === "admin" ? (
          <span className="tui-inline-flex tui-items-center tui-gap-1 tui-text-coal-500" title="Admins always have every permission">
            <Icon name="lock" size="sm" />
            <Text as="span" size="xs" color="secondary">Locked</Text>
          </span>
        ) : (
          <Button variant="outline" size="sm" leadingIcon={<Icon name="edit" size="sm" />} aria-haspopup="dialog" onClick={() => openDrawer({ type: "role", id: role.id })}>
            Edit
          </Button>
        )}
      </div>
    </div>
  );
}

function PermissionGroups({ role }: { role: Role }) {
  return (
    <div className="tui-grid tui-grid-cols-1 lg:tui-grid-cols-2 tui-gap-4">
      {groups.map((g) => (
        <section key={g} aria-label={g} className="tui-flex tui-flex-col tui-gap-2">
          <Text as="h4" size="2xs" weight="semibold" color="secondary" className="tui-uppercase">{g}</Text>
          <ul className="tui-flex tui-flex-col tui-rounded-lg tui-border-1 tui-border-coal-200">
            {permissions
              .filter((p) => p.group === g)
              .map((p) => {
                const on = role.permissions.includes(p.id);
                return (
                  <li key={p.id} className="tui-flex tui-items-center tui-justify-between tui-gap-3 tui-px-3 tui-py-2 tui-border-b-1 tui-border-coal-100 last:tui-border-b-0">
                    <Text as="span" size="sm" color={on ? undefined : "secondary"}>{p.label}</Text>
                    <Allowed on={on} role={role.name} label={p.label} />
                  </li>
                );
              })}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** Pick a role, see what it can do, grouped by area. */
export function PermissionMatrix() {
  const { roles } = useTeam();
  const [roleId, setRoleId] = useState(roles[0]?.id ?? "");
  const role = roles.find((r) => r.id === roleId) ?? roles[0];
  if (!role) return null;
  return (
    <Card title="Permission Matrix" info="Which roles can do what. Use Edit on a role to change its permissions." action={<Legend />}>
      <div className="tui-flex tui-flex-col md:tui-flex-row tui-gap-4">
        <RolePicker value={role.id} onChange={setRoleId} />
        <section aria-label={`${role.name} permissions`} className="tui-flex-1 tui-min-w-0 tui-flex tui-flex-col tui-gap-4">
          <RoleSummary role={role} />
          <PermissionGroups role={role} />
        </section>
      </div>
    </Card>
  );
}
