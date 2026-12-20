import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Button, Text } from "@tantuui/react";
import { PageHeader } from "../../components/common/PageHeader";
import { FilterToolbar, SearchField } from "../../components/common/FilterToolbar";
import { EmployeeAvatar } from "../../components/common/People";
import { StatusBadge } from "../../components/common/StatusBadge";
import { KeyValues } from "../../components/common/Forms";
import { DetailDrawer } from "../../components/common/Overlays";
import { EmptyState } from "../../components/common/States";
import { Icon } from "../../components/common/Icon";
import { useDemoData } from "../../app/providers/DemoData";
import { useMediaQuery } from "../../lib/hooks";
import { fullName } from "../../lib/format";
import type { Employee } from "../../types";

function Preview({ emp }: { emp: Employee }) {
  const { getDepartment, getEmployee, employees } = useDemoData();
  const manager = emp.managerId ? getEmployee(emp.managerId) : undefined;
  const reports = employees.filter((e) => e.managerId === emp.id).length;
  return (
    <div className="tui-flex tui-flex-col tui-gap-4">
      <div className="person">
        <EmployeeAvatar name={fullName(emp)} size="lg" />
        <div className="person__text">
          <span className="person__name">{fullName(emp)}</span>
          <span className="person__sub">{emp.designation}</span>
        </div>
      </div>
      <KeyValues items={[
        { label: "Department", value: getDepartment(emp.departmentId)?.name ?? "-" },
        { label: "Manager", value: manager ? fullName(manager) : "None" },
        { label: "Direct reports", value: reports },
        { label: "Location", value: emp.location },
        { label: "Status", value: <StatusBadge status={emp.status} /> },
      ]} />
      <Link to={`/employees/${emp.id}`} className="org-preview-actions"><Button variant="outline" intent="tertiary" fullWidth>View profile</Button></Link>
    </div>
  );
}

export function OrganizationPage() {
  const { employees } = useDemoData();
  const isMobile = useMediaQuery("(max-width: 767px)");
  const [q, setQ] = useState("");
  // Start with leadership and their direct reports visible; deeper teams are collapsed so the chart fits on screen.
  const [collapsed, setCollapsed] = useState<Set<string>>(() => {
    const hasKids = new Set(employees.filter((e) => e.status !== "Inactive" && e.managerId).map((e) => e.managerId as string));
    return new Set(employees.filter((e) => e.managerId && hasKids.has(e.id)).map((e) => e.id));
  });
  const scrollRef = useRef<HTMLDivElement>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const children = useMemo(() => {
    const map = new Map<string | null, Employee[]>();
    for (const e of employees) {
      if (e.status === "Inactive") continue;
      const list = map.get(e.managerId) ?? [];
      list.push(e);
      map.set(e.managerId, list);
    }
    return map;
  }, [employees]);

  const needle = q.trim().toLowerCase();
  const matches = useMemo(() => {
    if (!needle) return null;
    const hit = new Set<string>();
    const byId = new Map(employees.map((e) => [e.id, e]));
    for (const e of employees) {
      if (`${fullName(e)} ${e.designation}`.toLowerCase().includes(needle)) {
        let cur: Employee | undefined = e;
        while (cur) { hit.add(cur.id); cur = cur.managerId ? byId.get(cur.managerId) : undefined; }
      }
    }
    return hit;
  }, [needle, employees]);

  const allExpanded = collapsed.size === 0;
  const selected = employees.find((e) => e.id === selectedId) ?? null;
  const toggle = (id: string) => setCollapsed((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });

  const renderNode = (e: Employee): ReactNode => {
    if (matches && !matches.has(e.id)) return null;
    const kids = children.get(e.id) ?? [];
    const isCollapsed = !matches && collapsed.has(e.id);
    return (
      <li key={e.id}>
        <div className="org__node">
          <button type="button" className={`org__card ${selectedId === e.id ? "org__card--selected" : ""}`} onClick={() => setSelectedId(e.id)}>
            <EmployeeAvatar name={fullName(e)} size="lg" />
            <span className="person__text">
              <span className="person__name">{fullName(e)}</span>
              <span className="person__sub">{e.designation}</span>
            </span>
            {kids.length > 0 && <span className="org__reports">{kids.length} {kids.length === 1 ? "report" : "reports"}</span>}
          </button>
          {kids.length > 0 && (
            <button
              type="button"
              className={`org__toggle ${isCollapsed ? "" : "org__toggle--open"}`}
              aria-label={`${isCollapsed ? "Expand" : "Collapse"} ${fullName(e)}'s team`}
              aria-expanded={!isCollapsed}
              onClick={() => toggle(e.id)}
            >
              <Icon name={isCollapsed ? "plus" : "chevronDown"} size={14} />
            </button>
          )}
        </div>
        {kids.length > 0 && !isCollapsed && <ul>{kids.map(renderNode)}</ul>}
      </li>
    );
  };

  /** Mobile: the same reporting lines as an indented tree, so teams collapse and expand like on desktop. */
  const renderTreeNode = (e: Employee): ReactNode => {
    if (matches && !matches.has(e.id)) return null;
    const kids = children.get(e.id) ?? [];
    const isCollapsed = !matches && collapsed.has(e.id);
    return (
      <li key={e.id}>
        <div className="org-tree__row">
          {kids.length > 0 ? (
            <button
              type="button"
              className={`org-tree__toggle ${isCollapsed ? "" : "org-tree__toggle--open"}`}
              aria-label={`${isCollapsed ? "Expand" : "Collapse"} ${fullName(e)}'s team`}
              aria-expanded={!isCollapsed}
              onClick={() => toggle(e.id)}
            >
              <Icon name="chevronRight" size={16} />
            </button>
          ) : (
            <span className="org-tree__spacer" aria-hidden="true" />
          )}
          <button type="button" className={`org-tree__person ${selectedId === e.id ? "org-tree__person--selected" : ""}`} onClick={() => setSelectedId(e.id)}>
            <EmployeeAvatar name={fullName(e)} />
            <span className="person__text">
              <span className="person__name">{fullName(e)}</span>
              <span className="person__sub">{e.designation}</span>
            </span>
            {kids.length > 0 && <span className="org-tree__count" aria-label={`${kids.length} direct reports`}>{kids.length}</span>}
          </button>
        </div>
        {kids.length > 0 && !isCollapsed && <ul className="org-tree__children">{kids.map(renderTreeNode)}</ul>}
      </li>
    );
  };

  // Keep the chart centred: when it is wider than the card, scroll so the middle (the top person) is in view.
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
  }, [collapsed, needle, isMobile]);

  const roots = children.get(null) ?? [];
  return (
    <div className="tui-flex tui-flex-col tui-gap-5 tui-w-full">
      <PageHeader title="Organization" description="Reporting lines across the company. Select a person for a quick preview." />
      <div className="org-layout">
        <section className="card">
          <FilterToolbar>
            <SearchField value={q} onChange={setQ} placeholder="Search people or roles" />
            {!matches && (
              <>
                {!isMobile && <span className="toolbar__spacer" />}
                <Button intent="primary" size="sm" variant={isMobile ? "outline" : "solid"} onClick={() => setCollapsed(allExpanded ? new Set(employees.filter((e) => (children.get(e.id) ?? []).length > 0).map((e) => e.id)) : new Set())}>
                  {allExpanded ? "Collapse all" : "Expand all"}
                </Button>
              </>
            )}
          </FilterToolbar>
          <div className="tui-p-5">
            {isMobile ? (
              roots.length === 0 || (matches && matches.size === 0) ? (
                <EmptyState title="No matches" description="Try another name or role." />
              ) : (
                <ul className="org-tree" aria-label="Reporting lines">{roots.map(renderTreeNode)}</ul>
              )
            ) : roots.length === 0 || (matches && matches.size === 0) ? (
              <EmptyState title="No matches" description="Try another name or role." />
            ) : (
              <div className="org-scroll" ref={scrollRef}><div className="org-chart"><ul>{roots.map(renderNode)}</ul></div></div>
            )}
          </div>
        </section>
        {!isMobile && (
          <aside className="card" aria-label="Employee preview">
            <div className="card__header tui-flex tui-items-center tui-justify-between tui-gap-3 tui-px-5 tui-py-4"><Text as="h2" size="md" weight="semibold">Preview</Text></div>
            <div className="tui-p-5">
              {selected ? <Preview emp={selected} /> : <EmptyState title="Select a person" description="Their details appear here." icon="user" />}
            </div>
          </aside>
        )}
      </div>
      {isMobile && (
        <DetailDrawer isOpen={!!selected} onClose={() => setSelectedId(null)} title={selected ? fullName(selected) : ""}>
          {selected && <Preview emp={selected} />}
        </DetailDrawer>
      )}
    </div>
  );
}
