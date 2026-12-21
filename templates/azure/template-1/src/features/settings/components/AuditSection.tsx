"use client";
import { useState } from "react";
import { Dropdown, Input, Tag, Text, type Intent, type TableColumn } from "@/shared/ui";
import { Icon } from "@/shared/components/Icon";
import { ResponsiveTable } from "@/shared/components/ResponsiveTable";
import { EmptyState, FieldButton } from "@/shared/components/ViewControls";
import { csvCell, download } from "@/shared/utils/csv";
import { formatDayLong } from "@/shared/utils/day";
import { auditActions, type AuditAction, type AuditEntry } from "../data";
import { useSettings } from "../SettingsContext";

const actionIntent: Record<AuditAction, Intent> = {
  Settings: "indigo",
  Member: "info",
  Project: "teal",
  Security: "danger",
  Integration: "warning",
  "Sign-in": "coal",
};

const columns: TableColumn<AuditEntry>[] = [
  { key: "when", title: "Date & time", minWidth: "150px", render: (_, a) => <Text size="sm">{formatDayLong(a.day)}, {a.time}</Text> },
  { key: "user", title: "User", dataIndex: "user", minWidth: "140px" },
  { key: "action", title: "Category", render: (_, a) => <Tag label={a.action} intent={actionIntent[a.action]} size="sm" /> },
  { key: "target", title: "Activity", minWidth: "260px", render: (_, a) => <Text size="sm">{a.target}</Text> },
  { key: "ip", title: "IP address", render: (_, a) => <Text size="xs" color="secondary">{a.ip}</Text> },
];

export function AuditSection() {
  const { audit } = useSettings();
  const [query, setQuery] = useState("");
  const [action, setAction] = useState("all");
  const q = query.trim().toLowerCase();
  const rows = audit.filter((a) => (action === "all" || a.action === action) && (!q || `${a.user} ${a.target} ${a.ip}`.toLowerCase().includes(q)));

  const exportCsv = () => {
    const lines = [["Date", "Time", "User", "Category", "Activity", "IP"].join(","), ...rows.map((a) => [a.day, a.time, a.user, a.action, a.target, a.ip].map(csvCell).join(","))];
    download(`audit-log-${new Date().toISOString().slice(0, 10)}.csv`, lines.join("\n"), "text/csv");
  };

  return (
    <div className="tui-flex tui-flex-col tui-gap-4">
      <div className="tui-flex tui-flex-col md:tui-flex-row md:tui-items-center md:tui-justify-between tui-gap-2">
        <div className="tui-grid tui-grid-cols-1 sm:tui-grid-cols-2 tui-gap-2 md:tui-flex md:tui-items-center">
          <div className="md:tui-w-72">
            <Input size="sm" aria-label="Search audit log" placeholder="Search by user, activity or IP..." leadingIcon={<Icon name="search" size="sm" />} value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <div className="md:tui-w-44">
            <Dropdown
              aria-label="Category"
              size="sm"
              variant="outline"
              value={action}
              options={[{ value: "all", label: "Category: All" }, ...auditActions.map((a) => ({ value: a, label: a }))]}
              onChange={(v) => setAction(v ?? "all")}
            />
          </div>
        </div>
        <FieldButton leadingIcon={<Icon name="download" size="sm" />} disabled={!rows.length} onClick={exportCsv}>
          Export CSV
        </FieldButton>
      </div>
      <ResponsiveTable
        key={`${q}|${action}`}
        columns={columns}
        dataSource={rows}
        rowKey="id"
        size="sm"
        noun="events"
        fit="screen"
        perPageKey="settings-audit"
        renderCard={(a) => (
          <>
            <div className="tui-flex tui-items-start tui-justify-between tui-gap-2">
              <Text as="span" size="sm" weight="semibold">{a.user}</Text>
              <Tag label={a.action} intent={actionIntent[a.action]} size="sm" />
            </div>
            <Text as="p" size="sm">{a.target}</Text>
            <Text as="p" size="xs" color="secondary">{formatDayLong(a.day)}, {a.time} · {a.ip}</Text>
          </>
        )}
        empty={<EmptyState icon="manage_search" title="No events match these filters" />}
      />
    </div>
  );
}
