"use client";
import { useRef, useState, type ChangeEvent, type KeyboardEvent } from "react";
import { Button, Text, Textarea } from "@/shared/ui";
import { Icon } from "@/shared/components/Icon";
import { FileIcon } from "@/shared/components/FileIcon";
import { EmojiPicker } from "@/shared/components/EmojiPicker";
import { formatBytes } from "@/shared/utils/files";
import type { Attachment } from "../data";

const MAX_BYTES = 10 * 1024 * 1024;
const MAX_FILES = 5;

interface MessageComposerProps {
  placeholder: string;
  onSend: (text: string, attachments: Attachment[]) => void;
  /** Thread replies are text only */
  allowAttachments?: boolean;
  autoFocus?: boolean;
}

/** Enter sends, Shift+Enter adds a line. Files up to 10 MB, 5 per message. */
export function MessageComposer({ placeholder, onSend, allowAttachments = true, autoFocus }: MessageComposerProps) {
  const [text, setText] = useState("");
  const [files, setFiles] = useState<Attachment[]>([]);
  const [error, setError] = useState<string>();
  const fileRef = useRef<HTMLInputElement>(null);
  const areaRef = useRef<HTMLTextAreaElement>(null);

  const canSend = !!text.trim() || files.length > 0;
  const submit = () => {
    if (!canSend) return;
    onSend(text.trim(), files);
    setText("");
    setFiles([]);
    setError(undefined);
    areaRef.current?.focus();
  };
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  };
  const insert = (s: string) => {
    const el = areaRef.current;
    const start = el?.selectionStart ?? text.length;
    const end = el?.selectionEnd ?? text.length;
    setText(text.slice(0, start) + s + text.slice(end));
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(start + s.length, start + s.length);
    });
  };
  const onFiles = (e: ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []);
    e.target.value = "";
    const tooBig = picked.filter((f) => f.size > MAX_BYTES);
    const ok = picked.filter((f) => f.size <= MAX_BYTES).slice(0, MAX_FILES - files.length);
    setError(tooBig.length ? `${tooBig.map((f) => f.name).join(", ")} is larger than 10 MB` : picked.length > ok.length ? `Up to ${MAX_FILES} files per message` : undefined);
    setFiles([...files, ...ok.map((f) => ({ id: `${f.name}-${f.size}-${f.lastModified}`, name: f.name, bytes: f.size, url: URL.createObjectURL(f) }))]);
  };
  const removeFile = (id: string) => {
    const f = files.find((x) => x.id === id);
    if (f?.url) URL.revokeObjectURL(f.url);
    setFiles(files.filter((x) => x.id !== id));
  };

  return (
    <div className="tui-flex tui-flex-col tui-gap-2 tui-rounded-xl tui-border-1 tui-bg-white tui-p-2" style={{ borderColor: "var(--tui-color-brand-default-300)" }}>
      {files.length > 0 && (
        <ul className="tui-flex tui-flex-wrap tui-gap-2" aria-label="Attachments">
          {files.map((f) => (
            <li key={f.id} className="tui-flex tui-items-center tui-gap-2 tui-pl-2 tui-pr-1 tui-py-1 tui-rounded-lg tui-border-1 tui-border-coal-200 tui-bg-coal-50 tui-max-w-full">
              <FileIcon name={f.name} size="sm" />
              <span className="tui-min-w-0">
                <Text as="span" size="xs" weight="medium" className="tui-block tui-truncate" style={{ maxWidth: 180 }}>{f.name}</Text>
                <Text as="span" size="2xs" color="secondary">{formatBytes(f.bytes)}</Text>
              </span>
              <Button variant="plain" size="xs" intent="coal" aria-label={`Remove ${f.name}`} onClick={() => removeFile(f.id)}>
                <Icon name="close" size="sm" />
              </Button>
            </li>
          ))}
        </ul>
      )}
      <div className="tui-flex tui-items-end tui-gap-1">
        {allowAttachments && (
          <>
            <Button variant="plain" size="sm" intent="coal" aria-label="Attach files" onClick={() => fileRef.current?.click()}>
              <Icon name="attach_file" size="lg" />
            </Button>
            <input ref={fileRef} type="file" multiple className="tui-sr-only" aria-label="Attach files" onChange={onFiles} />
          </>
        )}
        <div className="tui-flex-1 tui-min-w-0">
          <Textarea
            ref={areaRef}
            aria-label={placeholder}
            placeholder={placeholder}
            variant="plain"
            rows={1}
            autoResize
            maxRows={6}
            maxLength={4000}
            value={text}
            autoFocus={autoFocus}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={onKeyDown}
          />
        </div>
        <EmojiPicker label="Insert emoji" onPick={insert}>
          <Icon name="sentiment_satisfied" size="lg" />
        </EmojiPicker>
        <Button variant="plain" size="sm" intent="coal" aria-label="Mention someone" onClick={() => insert("@")}>
          <Icon name="alternate_email" size="lg" />
        </Button>
        <Button intent="indigo" size="sm" aria-label="Send" disabled={!canSend} onClick={submit}>
          <Icon name="send" size="md" />
        </Button>
      </div>
      {error && <Text size="2xs" className="tui-text-danger-700 tui-px-1" aria-live="polite">{error}</Text>}
    </div>
  );
}
