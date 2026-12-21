"use client";
import { useMemo } from "react";
import { Text, type TableColumn } from "@/shared/ui";
import { Icon } from "@/shared/components/Icon";
import { Avatar } from "@/shared/components/Avatar";
import { FileIcon } from "@/shared/components/FileIcon";
import { ActionMenu, type ActionMenuItem } from "@/shared/components/ActionMenu";
import { ResponsiveTable } from "@/shared/components/ResponsiveTable";
import { EmptyState } from "@/shared/components/ViewControls";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { initials } from "@/features/team/data";
import { formatClock, relativeDay } from "@/shared/utils/day";
import { fileKind, formatBytes } from "@/shared/utils/files";
import { downloadFile } from "@/shared/utils/download";
import type { DocItem } from "../data";
import { FileCard } from "./FileGrid";
import { useDocuments, type SortState } from "../DocumentsContext";

export function useItemActions() {
  const { view, openFolder, setDialog, toggleStar, trash, restore } = useDocuments();
  /** Opening a folder navigates; opening a file previews it. */
  const openItem = (i: DocItem) => (i.type === "folder" ? openFolder(i.id) : setDialog({ type: "preview", id: i.id }));
  const items = (i: DocItem): ActionMenuItem[] =>
    view === "trash"
      ? [
          { id: "restore", label: "Restore", icon: "restore_from_trash", onSelect: () => restore([i.id]) },
          { id: "delete", label: "Delete forever", icon: "delete_forever", danger: true, onSelect: () => setDialog({ type: "delete-forever", ids: [i.id] }) },
        ]
      : [
          { id: "open", label: i.type === "folder" ? "Open" : "Preview", icon: i.type === "folder" ? "folder_open" : "visibility", onSelect: () => openItem(i) },
          ...(i.type === "file" ? [{ id: "download", label: "Download", icon: "download", onSelect: () => downloadFile(i.name, i.url) }] : []),
          { id: "rename", label: "Rename", icon: "edit", onSelect: () => setDialog({ type: "rename", id: i.id }) },
          { id: "share", label: "Share", icon: "person_add", onSelect: () => setDialog({ type: "share", id: i.id }) },
          { id: "star", label: i.starred ? "Remove star" : "Add star", icon: i.starred ? "star" : "star_outline", onSelect: () => toggleStar([i.id]) },
          { id: "trash", label: "Move to trash", icon: "delete", danger: true, onSelect: () => trash([i.id]) },
        ];
  return { openItem, items };
}

function NameCell({ i }: { i: DocItem }) {
  const { view } = useDocuments();
  const { openItem } = useItemActions();
  return (
    <span className="tui-flex tui-items-center tui-gap-3 tui-min-w-0">
      <FileIcon kind={i.type === "folder" ? "folder" : fileKind(i.name)} size="sm" />
      {view === "trash" ? (
        <Text as="span" size="sm" weight="medium" className="tui-truncate">{i.name}</Text>
      ) : (
        <button type="button" onClick={() => openItem(i)} className="tui-min-w-0 tui-border-0 tui-bg-transparent tui-p-0 tui-cursor-pointer tui-text-left">
          <Text as="span" size="sm" weight="medium" className="tui-block tui-truncate hover:tui-text-indigo-600">{i.name}</Text>
        </button>
      )}
      {i.starred && <Icon name="star" size="sm" className="tui-text-warning-500 tui-shrink-0" aria-label="Starred" />}
      {i.sharedWith.length > 1 && <Icon name="group" size="sm" className="tui-text-coal-400 tui-shrink-0" aria-label="Shared" />}
    </span>
  );
}

function Owner({ name }: { name: string }) {
  return (
    <span className="tui-inline-flex tui-items-center tui-gap-2 tui-min-w-0">
      <Avatar initials={initials(name)} label={name} />
      <Text as="span" size="sm" className="tui-truncate">{name}</Text>
    </span>
  );
}

export function Modified({ i }: { i: DocItem }) {
  const { today } = useDocuments();
  return <Text as="span" size="sm"><time dateTime={`${i.day}T${i.time}`}>{relativeDay(i.day, today)}, {formatClock(i.time)}</time></Text>;
}

export function SizeCell({ i }: { i: DocItem }) {
  const { childCount } = useDocuments();
  return <Text as="span" size="sm" color={i.type === "folder" ? "secondary" : undefined}>{i.type === "folder" ? `${childCount(i.id)} items` : formatBytes(i.bytes ?? 0)}</Text>;
}

const compareBy: Record<string, (a: DocItem, b: DocItem) => number> = {
  name: (a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }),
  modified: (a, b) => (a.day + a.time).localeCompare(b.day + b.time),
  size: (a, b) => (a.bytes ?? 0) - (b.bytes ?? 0),
};
/** Folders always come first; within each group sort by the chosen column (default name). */
function sortItems(list: DocItem[], sort: SortState) {
  const cmp = compareBy[sort?.columnKey ?? "name"] ?? compareBy.name;
  const dir = sort?.order === "desc" ? -1 : 1;
  return [...list].sort((a, b) => (a.type === b.type ? cmp(a, b) * dir : a.type === "folder" ? -1 : 1));
}

/** The table on md and up (cards on phones); the grid is the same data as cards on every screen. */
export function FileTable() {
  const { visible, sort, setSort, selected, setSelected, layout, view, query, typeFilter, folderId } = useDocuments();
  const { items: actions } = useItemActions();
  const desktop = useMediaQuery("(min-width: 768px)", true);
  const rows = useMemo(() => sortItems(visible, sort), [visible, sort]);

  const columns: TableColumn<DocItem>[] = [
    { key: "name", title: "Name", sorter: true, minWidth: "260px", render: (_, i) => <NameCell i={i} /> },
    { key: "owner", title: "Owner", minWidth: "160px", render: (_, i) => <Owner name={i.owner} /> },
    { key: "modified", title: "Last Modified", sorter: true, minWidth: "170px", render: (_, i) => <Modified i={i} /> },
    { key: "size", title: "Size", sorter: true, render: (_, i) => <SizeCell i={i} /> },
    { key: "actions", title: "Actions", align: "center", width: "72px", render: (_, i) => <ActionMenu label={`Actions for ${i.name}`} items={actions(i)} /> },
  ];

  const empty =
    view === "trash" ? <EmptyState icon="delete" title="Trash is empty" hint="Items you delete stay here until you remove them for good." />
    : query.trim() || typeFilter !== "all" ? <EmptyState icon="search_off" title="No matching documents" hint="Try another name or type." />
    : view === "starred" ? <EmptyState icon="star" title="No starred documents" hint="Use Add star in a file's menu to find it here quickly." />
    : view === "shared" ? <EmptyState icon="group" title="Nothing shared with you yet" />
    : <EmptyState icon="folder_open" title="This folder is empty" hint="Upload files or create a folder." />;

  return (
    <ResponsiveTable
      // A new location, search or filter starts on page 1
      key={`${view}|${folderId}|${query}|${typeFilter}|${sort?.columnKey}${sort?.order}`}
      columns={columns}
      dataSource={rows}
      rowKey="id"
      noun="items"
      fit="screen"
      perPageKey={`documents-${layout}`}
      view={desktop && layout === "list" ? "auto" : "cards"}
      cardColumns={4}
      sortState={sort}
      onSortChange={setSort}
      rowSelection={{ type: "checkbox", selectedRowKeys: selected, onChange: (keys) => setSelected(keys.map(String)) }}
      empty={empty}
      renderCard={(i) => <FileCard i={i} />}
    />
  );
}
