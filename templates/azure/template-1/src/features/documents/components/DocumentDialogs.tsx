"use client";
import { useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from "react";
import { Button, Dropdown, FormField, Input, ListGroup, ListItem, Modal, ModalFooter, ModalHeader, Text } from "@/shared/ui";
import { Icon } from "@/shared/components/Icon";
import { Avatar } from "@/shared/components/Avatar";
import { FileIcon } from "@/shared/components/FileIcon";
import { ConfirmDialog } from "@/shared/components/ConfirmDialog";
import { ResponsiveDrawer } from "@/shared/components/ResponsiveDrawer";
import { FilePreviewDrawer } from "@/shared/components/FilePreviewDrawer";
import { FieldButton } from "@/shared/components/ViewControls";
import { initials } from "@/features/team/data";
import { formatClock, relativeDay } from "@/shared/utils/day";
import { formatBytes } from "@/shared/utils/files";
import { downloadFile } from "@/shared/utils/download";
import { ME, people, type Access } from "../data";
import { useDocuments } from "../DocumentsContext";

const MAX_BYTES = 25 * 1024 * 1024;
const MAX_FILES = 10;
/** Characters most file systems reject */
const BAD_NAME = /[\\/:*?"<>|]/;

export function DocumentDialogs() {
  const { dialog, setDialog, items, today, deleteForever, emptyTrash } = useDocuments();
  const close = () => setDialog(null);
  const previewItem = dialog?.type === "preview" ? items.find((i) => i.id === dialog.id) : undefined;
  const trashCount = items.filter((i) => i.trashed).length;
  return (
    <>
      <UploadModal isOpen={dialog?.type === "upload"} onClose={close} />
      <NameDialog />
      <ShareDrawer />
      <FilePreviewDrawer
        file={
          previewItem ? {
            name: previewItem.name,
            size: formatBytes(previewItem.bytes ?? 0),
            url: previewItem.url,
            details: [
              ["Owner", previewItem.owner],
              ["Last modified", `${relativeDay(previewItem.day, today)}, ${formatClock(previewItem.time)}`],
              ["Shared with", previewItem.sharedWith.length ? previewItem.sharedWith.map((s) => s.name).join(", ") : "Only you"],
            ],
          } : null
        }
        onClose={close}
        onDownload={() => previewItem && downloadFile(previewItem.name, previewItem.url)}
        actions={
          previewItem && (
            <Button variant="outline" size="md" leadingIcon={<Icon name="person_add" />} onClick={() => setDialog({ type: "share", id: previewItem.id })}>Share</Button>
          )
        }
      />
      <ConfirmDialog
        isOpen={dialog?.type === "delete-forever"}
        title="Delete forever?"
        confirmLabel="Delete forever"
        onClose={close}
        onConfirm={() => dialog?.type === "delete-forever" && deleteForever(dialog.ids)}
      >
        {dialog?.type === "delete-forever" && dialog.ids.length === 1
          ? <><strong>{items.find((i) => i.id === dialog.ids[0])?.name}</strong> and anything inside it will be removed. This can&apos;t be undone.</>
          : `${dialog?.type === "delete-forever" ? dialog.ids.length : 0} items will be removed. This can't be undone.`}
      </ConfirmDialog>
      <ConfirmDialog isOpen={dialog?.type === "empty-trash"} title="Empty trash?" confirmLabel="Empty trash" onClose={close} onConfirm={emptyTrash}>
        All {trashCount} item{trashCount === 1 ? "" : "s"} in Trash will be removed. This can&apos;t be undone.
      </ConfirmDialog>
    </>
  );
}

/* ------------------------------------------------------------------ Upload */

function folderOptions(items: ReturnType<typeof useDocuments>["items"], isTrashed: (i: (typeof items)[number]) => boolean) {
  const byId = new Map(items.map((i) => [i.id, i]));
  const label = (id: string): string => {
    const f = byId.get(id);
    return f ? (f.parentId ? `${label(f.parentId)} / ${f.name}` : f.name) : "";
  };
  return [
    { value: "root", label: "All Documents" },
    ...items.filter((i) => i.type === "folder" && !isTrashed(i)).map((f) => ({ value: f.id, label: label(f.id) })).sort((a, b) => a.label.localeCompare(b.label)),
  ];
}

function UploadModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  return isOpen ? <UploadModalBody onClose={onClose} /> : null;
}

function UploadModalBody({ onClose }: { onClose: () => void }) {
  const { items, folderId, view, upload, isTrashed } = useDocuments();
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [target, setTarget] = useState(view === "all" && folderId ? folderId : "root");
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const add = (list: File[]) => {
    const errs: string[] = [];
    const ok: File[] = [];
    for (const f of list) {
      if (f.size > MAX_BYTES) errs.push(`${f.name} is larger than 25 MB`);
      else if (files.length + ok.length >= MAX_FILES) errs.push(`Up to ${MAX_FILES} files at a time; ${f.name} was skipped`);
      else if (!files.some((x) => x.name === f.name && x.size === f.size)) ok.push(f);
    }
    setFiles([...files, ...ok]);
    setErrors(errs);
  };
  const onPick = (e: ChangeEvent<HTMLInputElement>) => {
    add(Array.from(e.target.files ?? []));
    e.target.value = "";
  };
  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    add(Array.from(e.dataTransfer.files));
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      width="560px"
      showCloseIcon
      header={<ModalHeader title="Upload files" subtitle="Up to 10 files, 25 MB each" />}
      footer={
        <ModalFooter>
          <Button variant="outline" size="md" onClick={onClose}>Cancel</Button>
          <Button intent="indigo" size="md" leadingIcon={<Icon name="upload" />} disabled={!files.length} onClick={() => { upload(files, target === "root" ? null : target); onClose(); }}>
            Upload {files.length ? files.length : ""}
          </Button>
        </ModalFooter>
      }
    >
      <div className="tui-flex tui-flex-col tui-gap-4">
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={`tui-flex tui-flex-col tui-items-center tui-gap-2 tui-p-6 tui-rounded-xl tui-border-2 tui-border-dashed tui-text-center ${dragging ? "tui-border-indigo-400 tui-bg-indigo-50" : "tui-border-coal-200 tui-bg-coal-50"}`}
        >
          <Icon name="cloud_upload" size="2xl" className="tui-text-indigo-600" />
          <Text size="sm" weight="semibold">Drag files here</Text>
          <Text size="xs" color="secondary">or</Text>
          <FieldButton leadingIcon={<Icon name="folder_open" size="sm" />} onClick={() => inputRef.current?.click()}>Browse files</FieldButton>
          <input ref={inputRef} type="file" multiple className="tui-sr-only" aria-label="Choose files" onChange={onPick} />
        </div>
        <FormField label="Upload to">
          <Dropdown aria-label="Upload to" autocomplete value={target} options={folderOptions(items, isTrashed)} onChange={(v) => v && setTarget(v)} />
        </FormField>
        {files.length > 0 && (
          <ul aria-label="Files to upload" className="tui-flex tui-flex-col tui-rounded-lg tui-border-1 tui-border-coal-200">
            {files.map((f) => (
              <li key={`${f.name}-${f.size}`} className="tui-flex tui-items-center tui-gap-3 tui-px-3 tui-py-2 tui-border-b-1 tui-border-coal-100 last:tui-border-b-0">
                <FileIcon name={f.name} size="sm" />
                <span className="tui-flex-1 tui-min-w-0">
                  <Text as="span" size="sm" weight="medium" className="tui-block tui-truncate">{f.name}</Text>
                  <Text as="span" size="2xs" color="secondary">{formatBytes(f.size)}</Text>
                </span>
                <Button variant="plain" size="xs" intent="coal" aria-label={`Remove ${f.name}`} onClick={() => setFiles(files.filter((x) => x !== f))}>
                  <Icon name="close" size="sm" />
                </Button>
              </li>
            ))}
          </ul>
        )}
        {errors.length > 0 && (
          <ul aria-live="polite" className="tui-flex tui-flex-col tui-gap-1 tui-p-3 tui-rounded-lg tui-bg-danger-50 tui-border-1 tui-border-danger-100">
            {errors.map((e) => <li key={e}><Text size="xs" className="tui-text-danger-700">{e}</Text></li>)}
          </ul>
        )}
      </div>
    </Modal>
  );
}

/* ------------------------------------------------------------------ New folder / rename */

function NameDialog() {
  const { dialog, items } = useDocuments();
  const renaming = dialog?.type === "rename" ? items.find((i) => i.id === dialog.id) : undefined;
  if (dialog?.type !== "new-folder" && !renaming) return null;
  return <NameDialogBody key={renaming?.id ?? "new"} itemId={renaming?.id} initial={renaming?.name ?? ""} />;
}

function NameDialogBody({ itemId, initial }: { itemId?: string; initial: string }) {
  const { items, folderId, view, setDialog, rename, createFolder } = useDocuments();
  const item = items.find((i) => i.id === itemId);
  const parentId = item ? item.parentId : view === "all" ? folderId : null;
  const [name, setName] = useState(initial);
  const [submitted, setSubmitted] = useState(false);
  const n = name.trim();
  const error = !n
    ? "Enter a name"
    : BAD_NAME.test(n)
      ? 'Names can\'t contain \\ / : * ? " < > |'
      : items.some((i) => i.id !== itemId && i.parentId === parentId && !i.trashed && i.name.toLowerCase() === n.toLowerCase())
        ? "Something with this name is already here"
        : undefined;
  const close = () => setDialog(null);
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (error) return;
    if (itemId) rename(itemId, n);
    else createFolder(n, parentId);
    close();
  };
  // Select the base name (not the extension) so typing replaces just that part
  const onFocus = (el: HTMLInputElement) => {
    const dot = item?.type === "file" ? initial.lastIndexOf(".") : -1;
    el.setSelectionRange(0, dot > 0 ? dot : initial.length);
  };
  return (
    <Modal
      isOpen
      onClose={close}
      width="440px"
      showCloseIcon
      header={<ModalHeader title={itemId ? "Rename" : "New folder"} subtitle={itemId ? initial : parentId ? `In ${items.find((i) => i.id === parentId)?.name}` : "In All Documents"} />}
      footer={
        <ModalFooter>
          <Button variant="outline" size="md" onClick={close}>Cancel</Button>
          <Button intent="indigo" size="md" type="submit" form="name-form">{itemId ? "Rename" : "Create folder"}</Button>
        </ModalFooter>
      }
    >
      <form id="name-form" onSubmit={onSubmit} noValidate>
        <FormField label="Name" required htmlFor="doc-name" errorText={submitted ? error : undefined}>
          <Input id="doc-name" value={name} maxLength={120} autoFocus onFocus={(e) => onFocus(e.currentTarget)} onChange={(e) => setName(e.target.value)} isInvalid={submitted && !!error} />
        </FormField>
      </form>
    </Modal>
  );
}

/* ------------------------------------------------------------------ Share */

function ShareDrawer() {
  const { dialog, items } = useDocuments();
  const item = dialog?.type === "share" ? items.find((i) => i.id === dialog.id) : undefined;
  return item ? <ShareDrawerBody key={item.id} itemId={item.id} /> : null;
}

function ShareDrawerBody({ itemId }: { itemId: string }) {
  const { items, setDialog, share } = useDocuments();
  const item = items.find((i) => i.id === itemId)!;
  const [list, setList] = useState(item.sharedWith);
  const [adding, setAdding] = useState<string[]>([]);
  const [access, setAccess] = useState<Access>("Viewer");
  const [copied, setCopied] = useState(false);
  const close = () => setDialog(null);
  const link = `https://workspace.company.com/d/${encodeURIComponent(item.id)}`;
  const candidates = people.filter((p) => p !== item.owner && !list.some((s) => s.name === p));

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: the link is visible to copy by hand
    }
  };

  return (
    <ResponsiveDrawer
      isOpen
      onClose={close}
      title={`Share "${item.name}"`}
      subtitle={item.type === "folder" ? "Everything inside the folder is shared too" : undefined}
      width="520px"
      footer={
        <>
          <Button variant="outline" size="md" onClick={close}>Cancel</Button>
          <Button intent="indigo" size="md" onClick={() => { share(item.id, list); close(); }}>Save</Button>
        </>
      }
    >
      <div className="tui-flex tui-flex-col tui-gap-5">
        <div className="tui-flex tui-flex-col sm:tui-flex-row sm:tui-items-end tui-gap-2">
          <div className="tui-flex-1 tui-min-w-0">
            <FormField label="Add people">
              <Dropdown aria-label="Add people" multiple autocomplete values={adding} options={candidates.map((p) => ({ value: p, label: p }))} onValuesChange={setAdding} placeholder="Search people" />
            </FormField>
          </div>
          <div className="sm:tui-w-32">
            <Dropdown aria-label="Access for new people" value={access} options={[{ value: "Viewer", label: "Viewer" }, { value: "Editor", label: "Editor" }]} onChange={(v) => v && setAccess(v as Access)} />
          </div>
          <Button intent="indigo" size="md" disabled={!adding.length} onClick={() => { setList([...list, ...adding.map((name) => ({ name, access }))]); setAdding([]); }}>Add</Button>
        </div>

        <section aria-label="People with access" className="tui-flex tui-flex-col tui-gap-2">
          <Text as="h3" size="sm" weight="semibold">People with access</Text>
          <ListGroup size="sm" bordered rounded radiusSize="lg">
            <ListItem
              size="sm"
              titlePrefixIcon={<Avatar initials={initials(item.owner)} label={item.owner} size="md" />}
              title={item.owner === ME ? `${item.owner} (you)` : item.owner}
              rightSection={<Text as="span" size="xs" color="secondary">Owner</Text>}
            />
            {list.map((s) => (
              <ListItem
                key={s.name}
                size="sm"
                titlePrefixIcon={<Avatar initials={initials(s.name)} label={s.name} size="md" />}
                title={s.name === ME ? `${s.name} (you)` : s.name}
                rightSection={
                  <span className="tui-flex tui-items-center tui-gap-1">
                    <span className="tui-w-28">
                      <Dropdown
                        aria-label={`Access for ${s.name}`}
                        size="sm"
                        variant="outline"
                        value={s.access}
                        options={[{ value: "Viewer", label: "Viewer" }, { value: "Editor", label: "Editor" }]}
                        onChange={(v) => v && setList(list.map((x) => (x.name === s.name ? { ...x, access: v as Access } : x)))}
                      />
                    </span>
                    <Button variant="plain" size="xs" intent="danger" aria-label={`Remove ${s.name}`} onClick={() => setList(list.filter((x) => x.name !== s.name))}>
                      <Icon name="close" size="sm" />
                    </Button>
                  </span>
                }
              />
            ))}
          </ListGroup>
        </section>

        <section aria-label="Link" className="tui-flex tui-flex-col tui-gap-2">
          <Text as="h3" size="sm" weight="semibold">Link</Text>
          <div className="tui-flex tui-items-center tui-gap-2">
            <div className="tui-flex-1 tui-min-w-0"><Input aria-label="Share link" value={link} readOnly size="sm" /></div>
            <FieldButton leadingIcon={<Icon name={copied ? "check" : "link"} size="sm" />} onClick={copy}>{copied ? "Copied" : "Copy link"}</FieldButton>
          </div>
          <Text size="2xs" color="secondary">Only people with access can open the link.</Text>
        </section>
      </div>
    </ResponsiveDrawer>
  );
}
