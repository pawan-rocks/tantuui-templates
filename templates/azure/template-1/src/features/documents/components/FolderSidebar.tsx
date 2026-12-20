"use client";
import { useState } from "react";
import { Button, Dropdown, ListGroup, ListItem, Text } from "@/shared/ui";
import { Icon } from "@/shared/components/Icon";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { views, type DocItem } from "../data";
import { useDocuments } from "../DocumentsContext";

function FolderNode({ folder, depth }: { folder: DocItem; depth: number }) {
  const { items, folderId, view, openFolder, path } = useDocuments();
  const children = items.filter((i) => i.parentId === folder.id && i.type === "folder" && !i.trashed);
  // Open the branches that lead to the current folder
  const [open, setOpen] = useState(() => path.some((p) => p.id === folder.id));
  const active = view === "all" && folderId === folder.id;
  return (
    <li>
      <div
        className={`tui-flex tui-items-center tui-gap-1 tui-rounded-md tui-pr-2 ${active ? "tui-bg-indigo-50" : "hover:tui-bg-coal-50"}`}
        style={{ paddingLeft: `calc(${depth} * var(--tui-spacing-4))` }}
      >
        {children.length ? (
          <Button variant="plain" size="xs" intent="coal" aria-label={`${open ? "Collapse" : "Expand"} ${folder.name}`} aria-expanded={open} onClick={() => setOpen(!open)}>
            <Icon name={open ? "expand_more" : "chevron_right"} size="md" />
          </Button>
        ) : (
          <span className="tui-inline-block tui-w-6 tui-shrink-0" aria-hidden="true" />
        )}
        <button
          type="button"
          aria-current={active ? "page" : undefined}
          onClick={() => openFolder(folder.id)}
          className="tui-flex tui-flex-1 tui-items-center tui-gap-2 tui-min-w-0 tui-py-1_5 tui-border-0 tui-bg-transparent tui-cursor-pointer tui-text-left"
        >
          <Icon name={open ? "folder_open" : "folder"} size="md" className="tui-text-warning-500 tui-shrink-0" />
          <Text as="span" size="sm" className={`tui-truncate ${active ? "tui-font-semibold tui-text-indigo-700" : ""}`}>{folder.name}</Text>
        </button>
      </div>
      {open && children.length > 0 && (
        <ul>{children.map((c) => <FolderNode key={c.id} folder={c} depth={depth + 1} />)}</ul>
      )}
    </li>
  );
}

/** md and up: views and the project folder tree. Phones: one dropdown. */
export function FolderSidebar() {
  const { items, view, folderId, openView, openFolder, setDialog } = useDocuments();
  const desktop = useMediaQuery("(min-width: 768px)", true);
  const projects = items.filter((i) => i.project && !i.trashed);
  const trashCount = items.filter((i) => i.trashed).length;

  if (!desktop) {
    const value = view === "all" && folderId ? `folder:${folderId}` : view;
    return (
      <Dropdown
        aria-label="Location"
        value={value}
        options={[
          ...views.map((v) => ({ value: v.id, label: v.label, titlePrefixIcon: <Icon name={v.icon} size="sm" /> })),
          ...projects.map((p) => ({ value: `folder:${p.id}`, label: p.name, titlePrefixIcon: <Icon name="folder" size="sm" /> })),
        ]}
        onChange={(v) => {
          if (!v) return;
          if (v.startsWith("folder:")) openFolder(v.slice(7));
          else openView(v as typeof view);
        }}
      />
    );
  }

  return (
    <nav aria-label="Document locations" className="tui-flex tui-flex-col tui-gap-4 tui-p-3 tui-bg-white tui-rounded-xl tui-border-1 tui-border-coal-200 tui-h-full tui-overflow-y-auto">
      <ListGroup size="sm" bordered={false} rounded={false} separators={false}>
        {views.map((v) => {
          const active = view === v.id && (v.id !== "all" || folderId === null);
          return (
            <ListItem
              key={v.id}
              size="sm"
              divider={false}
              hoverable
              selected={active}
              intent="indigo"
              aria-current={active ? "page" : undefined}
              titlePrefixIcon={<Icon name={v.icon} size="md" className={active ? "tui-text-indigo-600" : "tui-text-coal-600"} />}
              title={<span className={active ? "tui-font-semibold tui-text-indigo-700" : undefined}>{v.label}</span>}
              rightSection={v.id === "trash" && trashCount ? <Text as="span" size="2xs" color="secondary">{trashCount}</Text> : undefined}
              onClick={() => openView(v.id)}
            />
          );
        })}
      </ListGroup>
      <section aria-label="Project folders" className="tui-flex tui-flex-col tui-gap-1 tui-pt-3 tui-border-t-1 tui-border-coal-100">
        <div className="tui-flex tui-items-center tui-justify-between tui-px-2">
          <Text as="h3" size="2xs" weight="semibold" color="secondary" className="tui-uppercase">Project Folders</Text>
          <Button variant="plain" size="xs" intent="coal" aria-label="New folder" aria-haspopup="dialog" onClick={() => setDialog({ type: "new-folder" })}>
            <Icon name="add" size="md" />
          </Button>
        </div>
        <ul>{projects.map((p) => <FolderNode key={p.id} folder={p} depth={0} />)}</ul>
      </section>
    </nav>
  );
}
