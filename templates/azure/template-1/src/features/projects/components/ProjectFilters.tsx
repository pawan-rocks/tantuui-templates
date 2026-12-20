"use client";
import { Button, DatePicker, Dropdown, Input } from "@/shared/ui";
import { Icon } from "@/shared/components/Icon";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { PageTabs } from "@/shared/components/PageTabs";
import { FieldButton, LayoutToggle } from "@/shared/components/ViewControls";
import { members, priorities, statuses } from "../data";
import { matchesTab, useProjects, type GroupBy, type TabId } from "../ProjectsContext";
import { fromIso, toIso } from "../utils";

const tabs: { id: TabId; label: string }[] = [
  { id: "all", label: "All projects" },
  { id: "mine", label: "My projects" },
  { id: "active", label: "Active" },
  { id: "completed", label: "Completed" },
  { id: "risk", label: "At risk" },
];

const groupOptions: { value: GroupBy; label: string }[] = [
  { value: "none", label: "Group by: None" },
  { value: "status", label: "Group by: Status" },
  { value: "priority", label: "Group by: Priority" },
];

const statusOptions = [{ value: "all", label: "Status: All" }, ...statuses.map((s) => ({ value: s, label: s }))];
const priorityOptions = [{ value: "all", label: "Priority: All" }, ...priorities.map((p) => ({ value: p, label: p }))];
const teamOptions = [{ value: "all", label: "Team: All" }, ...members.map((m) => ({ value: m.initials, label: m.name }))];

export function ProjectTabs() {
  const { projects, filters, setFilter, layout, setLayout, openDrawer } = useProjects();
  return (
    <div className="tui-flex tui-flex-col-reverse lg:tui-flex-row lg:tui-items-stretch tui-justify-between tui-gap-x-3 tui-border-b-1 tui-border-coal-200">
      <PageTabs
        tabs={tabs.map((t) => ({ id: t.id, label: `${t.label} (${projects.filter((p) => matchesTab(p, t.id)).length})` }))}
        value={filters.tab}
        onChange={(id) => setFilter("tab", id)}
        aria-label="Project views"
        idPrefix="projects"
        panelId="projects-panel"
      />
      <div className="tui-flex tui-flex-wrap tui-items-center tui-gap-2 tui-py-2 tui-shrink-0">
        <div className="tui-w-full sm:tui-w-44">
          <Dropdown
            aria-label="Group by"
            size="sm"
            variant="outline"
            value={filters.groupBy}
            options={groupOptions}
            leadingIcon={<Icon name="grid_view" size="sm" />}
            onChange={(v) => v && setFilter("groupBy", v as GroupBy)}
          />
        </div>
        {/* Columns and the list/grid toggle only matter for the table, which is md and up */}
        <span className="tui-hidden md:tui-inline-flex">
          <FieldButton leadingIcon={<Icon name="view_column" size="sm" />} aria-haspopup="dialog" onClick={() => openDrawer({ type: "columns" })}>
            Columns
          </FieldButton>
        </span>
        <LayoutToggle value={layout} onChange={setLayout} className="tui-hidden md:tui-inline-flex" />
      </div>
    </div>
  );
}

export function ProjectFilterBar() {
  const { filters, setFilter, clearFilters, hasActiveFilters } = useProjects();
  const desktop = useMediaQuery("(min-width: 768px)", true);
  // Mobile: 2-column grid that fills the screen. md and up: one wrapping row of fixed-width filters.
  return (
    <div className="tui-grid tui-grid-cols-2 tui-gap-2 md:tui-flex md:tui-flex-wrap md:tui-items-center">
      <div className="tui-col-span-2 md:tui-w-72">
        <Input
          size="sm"
          aria-label="Search projects"
          placeholder="Search projects by name, team or tag..."
          leadingIcon={<Icon name="search" size="sm" />}
          value={filters.query}
          onChange={(e) => setFilter("query", e.target.value)}
        />
      </div>
      <div className="tui-min-w-0 md:tui-w-36">
        <Dropdown aria-label="Status" size="sm" variant="outline" value={filters.status} options={statusOptions} onChange={(v) => setFilter("status", v ?? "all")} />
      </div>
      <div className="tui-min-w-0 md:tui-w-36">
        <Dropdown aria-label="Priority" size="sm" variant="outline" value={filters.priority} options={priorityOptions} onChange={(v) => setFilter("priority", v ?? "all")} />
      </div>
      <div className="tui-col-span-2 sm:tui-col-span-1 tui-min-w-0 md:tui-w-40">
        <Dropdown aria-label="Team" size="sm" variant="outline" value={filters.team} options={teamOptions} onChange={(v) => setFilter("team", v ?? "all")} />
      </div>
      <div className="tui-col-span-2 sm:tui-col-span-1 tui-min-w-0 md:tui-w-56">
        <DatePicker
          isRange
          size="sm"
          isClearable
          // The preset sidebar doesn't fit beside the calendar on phones
          presets={desktop ? undefined : false}
          placeholder="Deadline: Any date"
          rangeStart={filters.from ? fromIso(filters.from) : null}
          rangeEnd={filters.to ? fromIso(filters.to) : null}
          onRangeChange={(start, end) => {
            setFilter("from", start ? toIso(start) : null);
            setFilter("to", end ? toIso(end) : null);
          }}
        />
      </div>
      {hasActiveFilters && (
        <div className="tui-col-span-2">
          <Button variant="plain" size="sm" intent="indigo" onClick={clearFilters}>
            Clear all
          </Button>
        </div>
      )}
    </div>
  );
}

