"use client";
import { Text } from "@/shared/ui";
import { Icon } from "@/shared/components/Icon";
import { FileIcon } from "@/shared/components/FileIcon";
import { ActionMenu } from "@/shared/components/ActionMenu";
import { fileKind } from "@/shared/utils/files";
import type { DocItem } from "../data";
import { useDocuments } from "../DocumentsContext";
import { Modified, SizeCell, useItemActions } from "./FileTable";

/** Grid card: big type tile (or image thumbnail), name, owner and date. */
export function FileCard({ i }: { i: DocItem }) {
  const { selected, setSelected, view } = useDocuments();
  const { openItem, items } = useItemActions();
  const isSelected = selected.includes(i.id);
  const kind = i.type === "folder" ? "folder" : fileKind(i.name);
  return (
    <div className="tui-flex tui-flex-col tui-gap-3">
      <div className="tui-relative">
        <button
          type="button"
          disabled={view === "trash"}
          onClick={() => openItem(i)}
          aria-label={`${i.type === "folder" ? "Open" : "Preview"} ${i.name}`}
          className="tui-flex tui-items-center tui-justify-center tui-w-full tui-h-28 tui-rounded-lg tui-border-1 tui-border-coal-100 tui-bg-coal-50 tui-cursor-pointer tui-overflow-hidden tui-p-0"
        >
          {i.url && kind === "image" ? (
            // eslint-disable-next-line @next/next/no-img-element -- local object URL thumbnail
            <img src={i.url} alt="" className="tui-w-full tui-h-full" style={{ objectFit: "cover" }} />
          ) : (
            <FileIcon kind={kind} size="lg" />
          )}
        </button>
        <span className="tui-absolute" style={{ top: 6, left: 6 }}>
          <input
            type="checkbox"
            aria-label={`Select ${i.name}`}
            checked={isSelected}
            onChange={(e) => setSelected(e.target.checked ? [...selected, i.id] : selected.filter((x) => x !== i.id))}
            className="tui-cursor-pointer"
            style={{ width: 16, height: 16, accentColor: "var(--tui-color-indigo-600)" }}
          />
        </span>
      </div>
      <div className="tui-flex tui-items-start tui-justify-between tui-gap-2">
        <div className="tui-min-w-0">
          <span className="tui-flex tui-items-center tui-gap-1 tui-min-w-0">
            <Text as="span" size="sm" weight="semibold" className="tui-truncate">{i.name}</Text>
            {i.starred && <Icon name="star" size="sm" className="tui-text-warning-500 tui-shrink-0" aria-label="Starred" />}
          </span>
          <Text as="span" size="2xs" color="secondary" className="tui-block tui-truncate">{i.owner} · <Modified i={i} /></Text>
          <Text as="span" size="2xs" color="secondary"><SizeCell i={i} /></Text>
        </div>
        <ActionMenu label={`Actions for ${i.name}`} items={items(i)} />
      </div>
    </div>
  );
}

