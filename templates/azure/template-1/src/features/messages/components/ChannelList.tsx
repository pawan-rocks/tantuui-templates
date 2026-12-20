"use client";
import { useState, type ReactNode } from "react";
import { Button, ListGroup, ListItem, Pill, Text } from "@/shared/ui";
import { Icon } from "@/shared/components/Icon";
import { Avatar } from "@/shared/components/Avatar";
import { initials } from "@/features/team/data";
import type { Conversation } from "../data";
import { useMessages } from "../MessagesContext";

function Count({ n, muted }: { n: number; muted?: boolean }) {
  if (!n) return muted ? <Icon name="notifications_off" size="sm" className="tui-text-coal-400" aria-label="Muted" /> : null;
  return <Pill label={String(n)} intent={muted ? "coal" : "indigo"} size="xs" aria-label={`${n} unread`} />;
}

function ConvIcon({ c }: { c: Conversation }) {
  if (c.kind === "dm") return <Avatar initials={initials(c.name)} label={c.name} />;
  if (c.kind === "group") return <Icon name="group" size="md" className="tui-text-coal-600" />;
  return <Icon name={c.isPrivate ? "lock" : "tag"} size="md" className="tui-text-coal-600" />;
}

function Section({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section aria-label={title} className="tui-flex tui-flex-col tui-gap-1">
      <div className="tui-flex tui-items-center tui-justify-between tui-px-2">
        <Text as="h3" size="2xs" weight="semibold" color="secondary" className="tui-uppercase">{title}</Text>
        {action}
      </div>
      {children}
    </section>
  );
}

/** Left column: New Message, Inbox/Starred, channels, direct messages and groups. */
export function ChannelList() {
  const { conversations, activeId, view, open, showView, unread, messages, setDrawer } = useMessages();
  const [dmOpen, setDmOpen] = useState(true);
  const [groupsOpen, setGroupsOpen] = useState(true);
  const starred = messages.filter((m) => m.starred).length;

  const convItem = (c: Conversation) => {
    const active = view === "conversation" && c.id === activeId;
    const n = unread(c.id);
    return (
      <ListItem
        key={c.id}
        size="sm"
        divider={false}
        hoverable
        selected={active}
        intent="indigo"
        aria-current={active ? "page" : undefined}
        titlePrefixIcon={<ConvIcon c={c} />}
        title={<span className={active ? "tui-font-semibold tui-text-indigo-700" : n ? "tui-font-semibold" : c.muted ? "tui-text-coal-500" : undefined}>{c.name}</span>}
        rightSection={<Count n={n} muted={c.muted} />}
        onClick={() => open(c.id)}
      />
    );
  };

  const navItem = (id: "inbox" | "starred", label: string, icon: string, n: number) => {
    const active = view === id;
    return (
      <ListItem
        key={id}
        size="sm"
        divider={false}
        hoverable
        selected={active}
        intent="indigo"
        aria-current={active ? "page" : undefined}
        titlePrefixIcon={<Icon name={icon} size="md" className={active ? "tui-text-indigo-600" : "tui-text-coal-600"} />}
        title={<span className={active ? "tui-font-semibold tui-text-indigo-700" : undefined}>{label}</span>}
        rightSection={n ? <Pill label={String(n)} intent="indigo" size="xs" /> : undefined}
        onClick={() => showView(id)}
      />
    );
  };

  const toggle = (label: string, expanded: boolean, onClick: () => void) => (
    <Button variant="plain" size="xs" intent="coal" aria-expanded={expanded} aria-label={`${expanded ? "Collapse" : "Expand"} ${label}`} onClick={onClick}>
      <Icon name={expanded ? "expand_less" : "expand_more"} size="md" />
    </Button>
  );

  const channels = conversations.filter((c) => c.kind === "channel");
  const dms = conversations.filter((c) => c.kind === "dm");
  const groups = conversations.filter((c) => c.kind === "group");

  return (
    <nav aria-label="Conversations" className="tui-flex tui-flex-col tui-gap-4 tui-h-full tui-overflow-y-auto tui-p-3 tui-bg-white tui-rounded-xl tui-border-1 tui-border-coal-200">
      <Button intent="indigo" size="md" leadingIcon={<Icon name="edit_square" />} aria-haspopup="dialog" onClick={() => setDrawer({ type: "new-message" })}>
        New Message
      </Button>
      <ListGroup size="sm" bordered={false} rounded={false} separators={false}>
        {navItem("inbox", "Inbox", "inbox", unread())}
        {navItem("starred", "Starred", "star", starred)}
      </ListGroup>
      <Section
        title="Channels"
        action={
          <Button variant="plain" size="xs" intent="coal" aria-label="Create channel" aria-haspopup="dialog" onClick={() => setDrawer({ type: "new-channel" })}>
            <Icon name="add" size="md" />
          </Button>
        }
      >
        <ListGroup size="sm" bordered={false} rounded={false} separators={false}>{channels.map(convItem)}</ListGroup>
      </Section>
      <Section title="Direct Messages" action={toggle("direct messages", dmOpen, () => setDmOpen(!dmOpen))}>
        {dmOpen && <ListGroup size="sm" bordered={false} rounded={false} separators={false}>{dms.map(convItem)}</ListGroup>}
      </Section>
      <Section title="Groups" action={toggle("groups", groupsOpen, () => setGroupsOpen(!groupsOpen))}>
        {groupsOpen && <ListGroup size="sm" bordered={false} rounded={false} separators={false}>{groups.map(convItem)}</ListGroup>}
      </Section>
    </nav>
  );
}
