"use client";
import { useMemo } from "react";
import { Button, Dropdown, Input, Tag, Text, type TableColumn } from "@/shared/ui";
import { Icon } from "@/shared/components/Icon";
import { Avatar } from "@/shared/components/Avatar";
import { ActionMenu } from "@/shared/components/ActionMenu";
import { ResponsiveTable } from "@/shared/components/ResponsiveTable";
import { EmptyState, LayoutToggle } from "@/shared/components/ViewControls";
import { StatusTag as SharedStatusTag } from "@/shared/components/StatusTag";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { formatDayLong } from "@/shared/utils/day";
import { initials, statusIntent, type Member } from "../data";
import { useTeam, type SortState } from "../TeamContext";


function MemberName({ m }: { m: Member }) {
  return (
    <span className="tui-flex tui-items-center tui-gap-3 tui-min-w-0">
      <Avatar initials={initials(m.name)} label={m.name} size="md" />
      <span className="tui-min-w-0">
        <Text as="span" size="sm" weight="semibold" className="tui-block tui-truncate">{m.name}</Text>
        <Text as="span" size="2xs" color="secondary" className="tui-block tui-truncate">{m.email}</Text>
      </span>
    </span>
  );
}

function RoleTag({ role }: { role: string }) {
  const { roles } = useTeam();
  return <Tag label={role} intent={roles.find((r) => r.name === role)?.intent ?? "coal"} size="sm" />;
}

function TeamName({ team }: { team: string }) {
  const { teams } = useTeam();
  return (
    <span className="tui-inline-flex tui-items-center tui-gap-2">
      <Icon name={teams.find((t) => t.name === team)?.icon ?? "group"} size="md" className="tui-text-indigo-600" />
      <Text as="span" size="sm">{team}</Text>
    </span>
  );
}

function StatusTag({ status }: { status: Member["status"] }) {
  return <SharedStatusTag label={status} intent={statusIntent[status]} />;
}

function MemberActions({ m }: { m: Member }) {
  const { openDrawer, setConfirm } = useTeam();
  return (
    <ActionMenu
      label={`Actions for ${m.name}`}
      items={[
        { id: "view", label: "View profile", icon: "visibility", onSelect: () => openDrawer({ type: "view", id: m.id }) },
        { id: "edit", label: "Edit member", icon: "edit", onSelect: () => openDrawer({ type: "edit", id: m.id }) },
        { id: "remove", label: "Remove", icon: "person_remove", danger: true, onSelect: () => setConfirm({ type: "remove", member: m }) },
      ]}
    />
  );
}

const columns: TableColumn<Member>[] = [
  { key: "name", title: "Member", sorter: true, minWidth: "240px", render: (_, m) => <MemberName m={m} /> },
  { key: "role", title: "Role", render: (_, m) => <RoleTag role={m.role} /> },
  { key: "team", title: "Team", render: (_, m) => <TeamName team={m.team} /> },
  { key: "projects", title: "Projects", align: "center", sorter: true, dataIndex: "projects" },
  { key: "status", title: "Status", render: (_, m) => <StatusTag status={m.status} /> },
  { key: "joined", title: "Joined on", sorter: true, minWidth: "110px", render: (_, m) => <Text size="sm">{formatDayLong(m.joined)}</Text> },
  { key: "actions", title: "Actions", align: "center", width: "72px", render: (_, m) => <MemberActions m={m} /> },
];

const compareBy: Record<string, (a: Member, b: Member) => number> = {
  name: (a, b) => a.name.localeCompare(b.name),
  projects: (a, b) => a.projects - b.projects,
  joined: (a, b) => a.joined.localeCompare(b.joined),
};
function sortRows(rows: Member[], sort: SortState) {
  const cmp = sort && compareBy[sort.columnKey];
  if (!sort || !cmp) return rows;
  const out = [...rows].sort(cmp);
  return sort.order === "desc" ? out.reverse() : out;
}

function MemberCard({ m }: { m: Member }) {
  return (
    <>
      <div className="tui-flex tui-items-start tui-justify-between tui-gap-2">
        <MemberName m={m} />
        <MemberActions m={m} />
      </div>
      <div className="tui-flex tui-flex-wrap tui-items-center tui-gap-2">
        <RoleTag role={m.role} />
        <StatusTag status={m.status} />
      </div>
      <dl className="tui-grid tui-grid-cols-3 tui-gap-3">
        <div className="tui-min-w-0"><dt><Text size="2xs" color="secondary">Team</Text></dt><dd><TeamName team={m.team} /></dd></div>
        <div><dt><Text size="2xs" color="secondary">Projects</Text></dt><dd><Text size="sm">{m.projects}</Text></dd></div>
        <div><dt><Text size="2xs" color="secondary">Joined</Text></dt><dd><Text size="sm">{formatDayLong(m.joined)}</Text></dd></div>
      </dl>
    </>
  );
}

function FilterBar() {
  const { filters, setFilter, clearFilters, hasFilters, teams, roles, layout, setLayout } = useTeam();
  const teamOptions = [{ value: "all", label: "Team: All" }, ...teams.map((t) => ({ value: t.name, label: t.name }))];
  const roleOptions = [{ value: "all", label: "Role: All" }, ...roles.map((r) => ({ value: r.name, label: r.name }))];
  const statusOptions = [{ value: "all", label: "Status: All" }, { value: "Active", label: "Active" }, { value: "Inactive", label: "Inactive" }];
  return (
    <div className="tui-flex tui-flex-col md:tui-flex-row md:tui-items-center md:tui-justify-between tui-gap-2">
      {/* Phones: 2-column grid. md and up: one wrapping row. */}
      <div className="tui-grid tui-grid-cols-2 tui-gap-2 md:tui-flex md:tui-flex-wrap md:tui-items-center">
        <div className="tui-col-span-2 md:tui-w-72">
          <Input
            size="sm"
            aria-label="Search members"
            placeholder="Search members by name, email or role..."
            leadingIcon={<Icon name="search" size="sm" />}
            value={filters.query}
            onChange={(e) => setFilter("query", e.target.value)}
          />
        </div>
        <div className="tui-min-w-0 md:tui-w-40">
          <Dropdown aria-label="Team" size="sm" variant="outline" value={filters.team} options={teamOptions} onChange={(v) => setFilter("team", v ?? "all")} />
        </div>
        <div className="tui-min-w-0 md:tui-w-44">
          <Dropdown aria-label="Role" size="sm" variant="outline" value={filters.role} options={roleOptions} onChange={(v) => setFilter("role", v ?? "all")} />
        </div>
        <div className="tui-col-span-2 sm:tui-col-span-1 tui-min-w-0 md:tui-w-36">
          <Dropdown aria-label="Status" size="sm" variant="outline" value={filters.status} options={statusOptions} onChange={(v) => setFilter("status", v ?? "all")} />
        </div>
        {hasFilters && (
          <div className="tui-col-span-2">
            <Button variant="plain" size="sm" intent="indigo" onClick={clearFilters}>Clear all</Button>
          </div>
        )}
      </div>
      {/* The list/grid toggle only matters where the table can show (md and up) */}
      <LayoutToggle value={layout} onChange={setLayout} className="tui-hidden md:tui-inline-flex" />
    </div>
  );
}

export function MembersTab() {
  const { filtered, sort, setSort, selected, setSelected, layout, filters } = useTeam();
  const desktop = useMediaQuery("(min-width: 768px)", true);
  const rows = useMemo(() => sortRows(filtered, sort), [filtered, sort]);
  return (
    <div className="tui-flex tui-flex-col tui-gap-4">
      <FilterBar />
      {selected.length > 0 && (
        <Text size="xs" color="secondary" aria-live="polite">{selected.length} selected</Text>
      )}
      <ResponsiveTable
        // A new filter or sort starts on page 1
        key={`${JSON.stringify(filters)}|${sort?.columnKey}${sort?.order}`}
        columns={columns}
        dataSource={rows}
        rowKey="id"
        noun="members"
        fit="screen"
        perPageKey={`team-members-${layout}`}
        view={desktop && layout === "list" ? "auto" : "cards"}
        cardColumns={3}
        sortState={sort}
        onSortChange={setSort}
        rowSelection={{
          type: "checkbox",
          selectedRowKeys: selected,
          // ResponsiveTable merges this page's selection with the other pages
          onChange: (keys) => setSelected(keys.map(String)),
        }}
        renderCard={(m) => <MemberCard m={m} />}
        empty={<EmptyState icon="person_search" title="No members match these filters" hint="Change the filters or clear them to see everyone." />}
      />
    </div>
  );
}
