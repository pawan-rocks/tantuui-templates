"use client";
import { Fragment, useEffect, useRef, type ReactNode } from "react";
import { Button, LinkText, Text } from "@/shared/ui";
import { Icon } from "@/shared/components/Icon";
import { Avatar } from "@/shared/components/Avatar";
import { FileIcon } from "@/shared/components/FileIcon";
import { ActionMenu } from "@/shared/components/ActionMenu";
import { EmojiPicker } from "@/shared/components/EmojiPicker";
import { EmptyState } from "@/shared/components/ViewControls";
import { initials } from "@/features/team/data";
import { relativeDay } from "@/shared/utils/day";
import { formatBytes } from "@/shared/utils/files";
import { downloadFile } from "@/shared/utils/download";
import { ME, formatTime, people, type Attachment, type Message } from "../data";
import { useMessages } from "../MessagesContext";

/** Non-global, so matching has no shared lastIndex state */
const FIRST_URL = /https?:\/\/[^\s]+/;
const names = people.map((p) => p.name).sort((a, b) => b.length - a.length);

/** Plain text with clickable links and highlighted @mentions. No HTML is injected. */
export function RichText({ text }: { text: string }) {
  const out: ReactNode[] = [];
  let rest = text;
  let key = 0;
  while (rest) {
    const url = rest.match(FIRST_URL);
    const at = rest.indexOf("@");
    const mention = at >= 0 ? names.find((n) => rest.startsWith(n, at + 1)) : undefined;
    const nextUrl = url?.index ?? Infinity;
    const nextMention = mention ? at : Infinity;
    if (nextUrl === Infinity && nextMention === Infinity) {
      out.push(rest);
      break;
    }
    if (nextMention < nextUrl && mention) {
      out.push(rest.slice(0, at));
      out.push(<span key={key++} className="tui-rounded-sm tui-px-0_5 tui-bg-indigo-50 tui-text-indigo-700 tui-font-medium">@{mention}</span>);
      rest = rest.slice(at + 1 + mention.length);
    } else if (url && url.index !== undefined) {
      out.push(rest.slice(0, url.index));
      out.push(
        <LinkText key={key++} href={url[0]} target="_blank" rel="noopener noreferrer">{url[0]}</LinkText>,
      );
      rest = rest.slice(url.index + url[0].length);
    }
  }
  return <>{out}</>;
}

export function AttachmentCard({ a, author, day }: { a: Attachment; author: string; day: string }) {
  const { setPreview } = useMessages();
  return (
    <div className="tui-flex tui-items-center tui-gap-3 tui-p-2 tui-pr-1 tui-rounded-lg tui-border-1 tui-border-coal-200 tui-bg-white tui-max-w-sm">
      <FileIcon name={a.name} />
      <div className="tui-flex-1 tui-min-w-0">
        <Text as="div" size="sm" weight="medium" className="tui-truncate">{a.name}</Text>
        <Text as="div" size="2xs" color="secondary">{formatBytes(a.bytes)}</Text>
      </div>
      <Button variant="plain" size="xs" intent="coal" aria-label={`Preview ${a.name}`} aria-haspopup="dialog" onClick={() => setPreview({ attachment: a, author, day })}>
        <Icon name="visibility" size="md" />
      </Button>
      <Button variant="plain" size="xs" intent="coal" aria-label={`Download ${a.name}`} onClick={() => downloadFile(a.name, a.url)}>
        <Icon name="download" size="md" />
      </Button>
    </div>
  );
}

function Reactions({ m }: { m: Message }) {
  const { react } = useMessages();
  if (!m.reactions.length) return null;
  return (
    <div className="tui-flex tui-flex-wrap tui-items-center tui-gap-1">
      {m.reactions.map((r) => {
        const mine = r.users.includes(ME);
        return (
          <button
            key={r.emoji}
            type="button"
            aria-pressed={mine}
            aria-label={`${r.emoji} ${r.users.length}, ${mine ? "remove your reaction" : "react"}`}
            title={r.users.join(", ")}
            onClick={() => react(m.id, r.emoji)}
            className={`tui-inline-flex tui-items-center tui-gap-1 tui-px-2 tui-py-0_5 tui-rounded-full tui-border-1 tui-cursor-pointer tui-text-xs ${
              mine ? "tui-bg-indigo-50 tui-border-indigo-200 tui-text-indigo-700" : "tui-bg-white tui-border-coal-200 tui-text-coal-700"
            }`}
          >
            <span aria-hidden="true">{r.emoji}</span>
            <span className="tui-font-semibold">{r.users.length}</span>
          </button>
        );
      })}
      <EmojiPicker label="Add reaction" size="xs" onPick={(e) => react(m.id, e)}>
        <Icon name="add_reaction" size="md" />
      </EmojiPicker>
    </div>
  );
}

/** One message. `compact` hides the thread link and toolbar (used inside the thread drawer). */
export function MessageItem({ m, compact = false }: { m: Message; compact?: boolean }) {
  const { react, toggleStar, togglePin, remove, setThreadId } = useMessages();
  const last = m.replies.at(-1);
  const moreItems = [
    { id: "pin", label: m.pinned ? "Unpin" : "Pin to channel", icon: "keep", onSelect: () => togglePin(m.id) },
    { id: "copy", label: "Copy text", icon: "content_copy", onSelect: () => void navigator.clipboard?.writeText(m.text).catch(() => undefined) },
    ...(m.author === ME ? [{ id: "delete", label: "Delete message", icon: "delete", danger: true, onSelect: () => remove(m.id) }] : []),
  ];
  const menuItems = [
    { id: "like", label: "React with 👍", icon: "thumb_up", onSelect: () => react(m.id, "👍") },
    { id: "reply", label: "Reply in thread", icon: "forum", onSelect: () => setThreadId(m.id) },
    { id: "star", label: m.starred ? "Unstar" : "Star", icon: m.starred ? "star" : "star_outline", onSelect: () => toggleStar(m.id) },
    ...moreItems,
  ];
  return (
    <li className="group tui-relative tui-flex tui-gap-3 tui-px-4 tui-py-2 hover:tui-bg-coal-50">
      <Avatar initials={initials(m.author)} label={m.author} size="md" />
      <div className="tui-flex-1 tui-min-w-0 tui-flex tui-flex-col tui-gap-1">
        <div className="tui-flex tui-items-baseline tui-gap-2">
          <Text as="span" size="sm" weight="semibold">{m.author}</Text>
          <Text as="span" size="2xs" color="secondary"><time dateTime={`${m.day}T${m.time}`}>{formatTime(m.time)}</time></Text>
          {m.pinned && <Icon name="keep" size="sm" className="tui-text-warning-600" aria-label="Pinned" />}
          {m.starred && <Icon name="star" size="sm" className="tui-text-warning-500" aria-label="Starred" />}
          {!compact && (
            // Phones have no hover: the same actions in a menu
            <span className="tui-ml-auto md:tui-hidden">
              <ActionMenu label="Message actions" items={menuItems} />
            </span>
          )}
        </div>
        {m.text && <Text as="p" size="sm" className="tui-whitespace-pre-wrap" style={{ overflowWrap: "anywhere" }}><RichText text={m.text} /></Text>}
        {m.attachments.map((a) => <AttachmentCard key={a.id} a={a} author={m.author} day={m.day} />)}
        <Reactions m={m} />
        {!compact && m.replies.length > 0 && (
          <div>
            <Button variant="plain" size="xs" intent="indigo" leadingIcon={<Icon name="forum" size="sm" />} aria-haspopup="dialog" onClick={() => setThreadId(m.id)}>
              {m.replies.length} {m.replies.length === 1 ? "reply" : "replies"}
            </Button>
            {last && <Text as="span" size="2xs" color="secondary"> · last reply {formatTime(last.time)}</Text>}
          </div>
        )}
      </div>
      {!compact && (
        // md and up: shown on hover and while anything inside has keyboard focus
        <div className="tui-absolute tui-hidden md:tui-flex tui-items-center tui-gap-0_5 tui-p-0_5 tui-rounded-lg tui-border-1 tui-border-coal-200 tui-bg-white tui-shadow-sm tui-opacity-0 group-hover:tui-opacity-100 focus-within:tui-opacity-100" style={{ top: -12, right: 16 }}>
          <EmojiPicker label="Add reaction" size="xs" onPick={(e) => react(m.id, e)}>
            <Icon name="add_reaction" size="md" />
          </EmojiPicker>
          <Button variant="plain" size="xs" intent="coal" aria-label="Reply in thread" aria-haspopup="dialog" onClick={() => setThreadId(m.id)}>
            <Icon name="forum" size="md" />
          </Button>
          <Button variant="plain" size="xs" intent="coal" aria-label={m.starred ? "Unstar" : "Star"} aria-pressed={m.starred} onClick={() => toggleStar(m.id)}>
            <Icon name={m.starred ? "star" : "star_outline"} size="md" />
          </Button>
          <ActionMenu label="More message actions" items={moreItems} />
        </div>
      )}
    </li>
  );
}

export function MessageList() {
  const { messages, activeId, today, active } = useMessages();
  const list = messages.filter((m) => m.convId === activeId).sort((a, b) => (a.day + a.time).localeCompare(b.day + b.time));
  const endRef = useRef<HTMLDivElement>(null);
  // Keep the newest message in view when switching conversations or when one arrives
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [activeId, list.length]);

  if (!list.length) {
    return <EmptyState icon="chat" title="No messages yet" hint={`Say hello to ${active?.kind === "channel" ? `#${active.name}` : active?.name ?? "them"}.`} />;
  }
  return (
    <ol aria-label="Messages" className="tui-flex tui-flex-col tui-py-2">
      {list.map((m, i) => {
        const newDay = i === 0 || list[i - 1].day !== m.day;
        return (
          <Fragment key={m.id}>
            {newDay && (
              <li role="separator" aria-label={relativeDay(m.day, today)} className="tui-flex tui-items-center tui-gap-3 tui-px-4 tui-my-3">
                <span className="tui-flex-1 tui-h-px tui-bg-coal-200" />
                <span className="tui-px-3 tui-py-0_5 tui-rounded-full tui-border-1 tui-border-coal-200 tui-bg-white">
                  <Text as="span" size="2xs" weight="semibold">{relativeDay(m.day, today)}</Text>
                </span>
                <span className="tui-flex-1 tui-h-px tui-bg-coal-200" />
              </li>
            )}
            <MessageItem m={m} />
          </Fragment>
        );
      })}
      <div ref={endRef} />
    </ol>
  );
}
