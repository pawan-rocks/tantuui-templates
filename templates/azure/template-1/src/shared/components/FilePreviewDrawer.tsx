"use client";
import type { ReactNode } from "react";
import { Button, Text } from "@/shared/ui";
import { Icon } from "./Icon";
import { FileIcon } from "./FileIcon";
import { ResponsiveDrawer } from "./ResponsiveDrawer";
import { fileKind, fileStyle } from "@/shared/utils/files";

export interface PreviewFile {
  name: string;
  /** e.g. "4.2 MB" */
  size: string;
  /** Object URL for files uploaded in this session (images get an inline preview) */
  url?: string;
  /** Extra label/value rows, e.g. Owner, Last modified */
  details?: [string, ReactNode][];
}

interface FilePreviewDrawerProps {
  file: PreviewFile | null;
  onClose: () => void;
  onDownload: (file: PreviewFile) => void;
  /** Extra footer buttons, e.g. Share */
  actions?: ReactNode;
}

/** Shared by Messages attachments and Documents. */
export function FilePreviewDrawer({ file, onClose, onDownload, actions }: FilePreviewDrawerProps) {
  const kind = file ? fileKind(file.name) : "other";
  return (
    <ResponsiveDrawer
      isOpen={!!file}
      onClose={onClose}
      title={file?.name ?? "Preview"}
      subtitle={file ? `${fileStyle[kind].label} · ${file.size}` : undefined}
      width="640px"
      footer={
        file && (
          <>
            {actions}
            <Button intent="indigo" size="md" leadingIcon={<Icon name="download" />} onClick={() => onDownload(file)}>Download</Button>
          </>
        )
      }
    >
      {file && (
        <div className="tui-flex tui-flex-col tui-gap-5">
          <div className="tui-flex tui-items-center tui-justify-center tui-rounded-xl tui-border-1 tui-border-coal-200 tui-bg-coal-50 tui-overflow-hidden" style={{ minHeight: 280 }}>
            {file.url && kind === "image" ? (
              // eslint-disable-next-line @next/next/no-img-element -- local object URL, nothing to optimize
              <img src={file.url} alt={file.name} style={{ maxWidth: "100%", maxHeight: 420, objectFit: "contain" }} />
            ) : (
              <div className="tui-flex tui-flex-col tui-items-center tui-gap-3 tui-p-8 tui-text-center">
                <FileIcon kind={kind} size="xl" />
                <Text size="sm" weight="semibold">{file.name}</Text>
                <Text size="xs" color="secondary">No preview for this file type. Download it to open.</Text>
              </div>
            )}
          </div>
          {file.details && (
            <dl className="tui-flex tui-flex-col">
              {file.details.map(([label, value]) => (
                <div key={label} className="tui-flex tui-items-center tui-justify-between tui-gap-4 tui-py-3 tui-border-b-1 tui-border-coal-100 last:tui-border-b-0">
                  <dt><Text as="span" size="sm" color="secondary">{label}</Text></dt>
                  <dd className="tui-text-right tui-min-w-0"><Text as="span" size="sm" weight="medium">{value}</Text></dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      )}
    </ResponsiveDrawer>
  );
}
