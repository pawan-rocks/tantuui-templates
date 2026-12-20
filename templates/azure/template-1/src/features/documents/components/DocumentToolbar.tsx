"use client";
import { Button, Dropdown, Input, Text } from "@/shared/ui";
import { Icon } from "@/shared/components/Icon";
import { FieldButton, LayoutToggle } from "@/shared/components/ViewControls";
import { downloadFile } from "@/shared/utils/download";
import { views } from "../data";
import { useDocuments, type TypeFilter } from "../DocumentsContext";

const typeOptions: { value: TypeFilter; label: string }[] = [
  { value: "all", label: "Type: All" },
  { value: "folder", label: "Folders" },
  { value: "pdf", label: "PDFs" },
  { value: "doc", label: "Documents" },
  { value: "sheet", label: "Spreadsheets" },
  { value: "slides", label: "Presentations" },
  { value: "image", label: "Images" },
  { value: "design", label: "Design files" },
  { value: "archive", label: "Archives" },
];

/** Breadcrumb, title and the search / filter / layout controls. */
export function DocumentToolbar() {
  const { view, path, openFolder, query, setQuery, typeFilter, setTypeFilter, layout, setLayout, visible, setDialog, items } = useDocuments();
  const title = query.trim() ? "Search results" : view === "all" ? path.at(-1)?.name ?? "All Documents" : views.find((v) => v.id === view)?.label;
  const trashCount = items.filter((i) => i.trashed).length;
  return (
    <div className="tui-flex tui-flex-col tui-gap-3">
      <nav aria-label="Breadcrumb">
        <ol className="tui-flex tui-flex-wrap tui-items-center tui-gap-1">
          <li>
            <button type="button" onClick={() => openFolder(null)} className="tui-border-0 tui-bg-transparent tui-p-0 tui-cursor-pointer">
              <Text as="span" size="xs" color="secondary" className="hover:tui-text-indigo-600">{view === "all" ? "All Documents" : views.find((v) => v.id === view)?.label}</Text>
            </button>
          </li>
          {view === "all" &&
            path.map((p, i) => (
              <li key={p.id} className="tui-inline-flex tui-items-center tui-gap-1">
                <Icon name="chevron_right" size="sm" className="tui-text-coal-400" />
                {i === path.length - 1 ? (
                  <Text as="span" size="xs" weight="medium" aria-current="page">{p.name}</Text>
                ) : (
                  <button type="button" onClick={() => openFolder(p.id)} className="tui-border-0 tui-bg-transparent tui-p-0 tui-cursor-pointer">
                    <Text as="span" size="xs" color="secondary" className="hover:tui-text-indigo-600">{p.name}</Text>
                  </button>
                )}
              </li>
            ))}
        </ol>
      </nav>
      <div className="tui-flex tui-flex-wrap tui-items-center tui-justify-between tui-gap-2">
        <div className="tui-flex tui-items-baseline tui-gap-2">
          <Text as="h2" size="lg" weight="semibold">{title}</Text>
          <Text as="span" size="xs" color="secondary">{visible.length} item{visible.length === 1 ? "" : "s"}</Text>
        </div>
        {view === "trash" && trashCount > 0 && (
          <Button variant="outline" size="sm" intent="danger" leadingIcon={<Icon name="delete_forever" size="sm" />} aria-haspopup="dialog" onClick={() => setDialog({ type: "empty-trash" })}>
            Empty trash
          </Button>
        )}
      </div>
      <div className="tui-flex tui-flex-col md:tui-flex-row md:tui-items-center md:tui-justify-between tui-gap-2">
        <div className="tui-grid tui-grid-cols-1 sm:tui-grid-cols-2 tui-gap-2 md:tui-flex md:tui-items-center">
          <div className="md:tui-w-72">
            <Input size="sm" aria-label="Search documents" placeholder="Search documents..." leadingIcon={<Icon name="search" size="sm" />} value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <div className="md:tui-w-44">
            <Dropdown aria-label="Type" size="sm" variant="outline" value={typeFilter} options={typeOptions} onChange={(v) => setTypeFilter((v ?? "all") as TypeFilter)} />
          </div>
        </div>
        <LayoutToggle value={layout} onChange={setLayout} className="tui-hidden md:tui-inline-flex" />
      </div>
    </div>
  );
}

/** Shown while rows are selected. */
export function SelectionBar() {
  const { selected, setSelected, items, view, toggleStar, trash, restore, setDialog } = useDocuments();
  if (!selected.length) return null;
  const chosen = items.filter((i) => selected.includes(i.id));
  const files = chosen.filter((i) => i.type === "file");
  const allStarred = chosen.every((i) => i.starred);
  return (
    <div role="region" aria-label="Selection actions" className="tui-flex tui-flex-wrap tui-items-center tui-gap-2 tui-px-3 tui-py-2 tui-rounded-lg tui-bg-indigo-50 tui-border-1 tui-border-indigo-100">
      <Text as="span" size="sm" weight="semibold" aria-live="polite">{selected.length} selected</Text>
      <span className="tui-flex-1" />
      {view === "trash" ? (
        <>
          <FieldButton leadingIcon={<Icon name="restore_from_trash" size="sm" />} onClick={() => restore(selected)}>Restore</FieldButton>
          <Button variant="outline" size="sm" intent="danger" leadingIcon={<Icon name="delete_forever" size="sm" />} onClick={() => setDialog({ type: "delete-forever", ids: selected })}>Delete forever</Button>
        </>
      ) : (
        <>
          <FieldButton leadingIcon={<Icon name="download" size="sm" />} disabled={!files.length} onClick={() => files.forEach((f) => downloadFile(f.name, f.url))}>
            Download{files.length && files.length !== chosen.length ? ` ${files.length} files` : ""}
          </FieldButton>
          <FieldButton leadingIcon={<Icon name={allStarred ? "star" : "star_outline"} size="sm" />} onClick={() => toggleStar(selected, !allStarred)}>
            {allStarred ? "Unstar" : "Star"}
          </FieldButton>
          <Button variant="outline" size="sm" intent="danger" leadingIcon={<Icon name="delete" size="sm" />} onClick={() => trash(selected)}>Move to trash</Button>
        </>
      )}
      <Button variant="plain" size="sm" intent="coal" aria-label="Clear selection" onClick={() => setSelected([])}>
        <Icon name="close" size="md" />
      </Button>
    </div>
  );
}
