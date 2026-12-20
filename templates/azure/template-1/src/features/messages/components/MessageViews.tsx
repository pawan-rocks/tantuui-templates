"use client";
import { ListGroup, ListItem, Text } from "@/shared/ui";
import { Icon } from "@/shared/components/Icon";
import { Avatar } from "@/shared/components/Avatar";
import { EmptyState } from "@/shared/components/ViewControls";
import { initials } from "@/features/team/data";
import { relativeDay } from "@/shared/utils/day";
import { formatTime, type Message } from "../data";
import { useMessages } from "../MessagesContext";

/** A message summary that opens its conversation. Used by Inbox, Starred and Pinned. */
export function MessageLink({ m, onOpen }: { m: Message; onOpen?: () => void }) {
  const { conversations, open, today } = useMessages();
  const c = conversations.find((x) => x.id === m.convId);
  const where = c ? (c.kind === "channel" ? `#${c.name}` : c.name) : "";
  return (
    <ListItem
      size="sm"
      hoverable
      titlePrefixIcon={<Avatar initials={initials(m.author)} label={m.author} size="md" />}
      title={
        <span className="tui-flex tui-items-baseline tui-gap-2">
          <span className={m.read ? undefined : "tui-font-semibold"}>{m.author}</span>
          <Text as="span" size="2xs" color="secondary">in {where}</Text>
        </span>
      }
      subtitle={<span className="tui-block tui-truncate">{m.text || `${m.attachments.length} attachment(s)`}</span>}
      rightSection={<Text as="span" size="2xs" color="secondary" className="tui-whitespace-nowrap">{relativeDay(m.day, today)}, {formatTime(m.time)}</Text>}
      onClick={() => {
        onOpen?.();
        open(m.convId);
      }}
    />
  );
}

export function InboxView() {
  const { messages } = useMessages();
  const list = messages.filter((m) => !m.read).sort((a, b) => (b.day + b.time).localeCompare(a.day + a.time));
  if (!list.length) return <EmptyState icon="mark_chat_read" title="You're all caught up" hint="New messages show up here until you open them." />;
  return (
    <div className="tui-p-4">
      <ListGroup size="sm" bordered rounded radiusSize="lg">{list.map((m) => <MessageLink key={m.id} m={m} />)}</ListGroup>
    </div>
  );
}

export function StarredView() {
  const { messages } = useMessages();
  const list = messages.filter((m) => m.starred).sort((a, b) => (b.day + b.time).localeCompare(a.day + a.time));
  if (!list.length) {
    return <EmptyState icon="star" title="No starred messages" hint={<>Hover a message and select <Icon name="star_outline" size="xs" /> to save it here.</>} />;
  }
  return (
    <div className="tui-p-4">
      <ListGroup size="sm" bordered rounded radiusSize="lg">{list.map((m) => <MessageLink key={m.id} m={m} />)}</ListGroup>
    </div>
  );
}
