"use client";
import { Button, Text } from "@/shared/ui";
import { Icon } from "@/shared/components/Icon";
import { Avatar } from "@/shared/components/Avatar";
import { ActionMenu } from "@/shared/components/ActionMenu";
import { initials } from "@/features/team/data";
import { people } from "../data";
import { useMessages } from "../MessagesContext";

function BackButton() {
  const { setMobilePane } = useMessages();
  return (
    <span className="md:tui-hidden">
      <Button variant="plain" size="sm" intent="coal" aria-label="Back to conversations" onClick={() => setMobilePane("list")}>
        <Icon name="arrow_back" size="lg" />
      </Button>
    </span>
  );
}

export function ChatHeader() {
  const { active, view, infoOpen, setInfoOpen, setConversation, setDrawer } = useMessages();

  if (view !== "conversation" || !active) {
    const title = view === "inbox" ? "Inbox" : "Starred";
    const hint = view === "inbox" ? "Unread messages across your conversations" : "Messages you starred to come back to";
    return (
      <header className="tui-flex tui-items-center tui-gap-2 tui-px-4 tui-py-3 tui-border-b-1 tui-border-coal-200">
        <BackButton />
        <Icon name={view === "inbox" ? "inbox" : "star"} size="xl" className="tui-text-indigo-600" />
        <div className="tui-min-w-0">
          <Text as="h2" size="md" weight="semibold">{title}</Text>
          <Text as="p" size="xs" color="secondary" className="tui-truncate">{hint}</Text>
        </div>
      </header>
    );
  }

  const isChannel = active.kind === "channel";
  const subtitle = isChannel
    ? `${active.members.length} members${active.description ? ` · ${active.description}` : ""}`
    : active.kind === "dm"
      ? people.find((p) => p.name === active.name)?.role ?? "Direct message"
      : `${active.members.length} people`;

  return (
    <header className="tui-flex tui-items-center tui-gap-2 tui-px-4 tui-py-3 tui-border-b-1 tui-border-coal-200">
      <BackButton />
      {active.kind === "dm" ? (
        <Avatar initials={initials(active.name)} label={active.name} size="md" />
      ) : (
        <Icon name={isChannel ? (active.isPrivate ? "lock" : "tag") : "group"} size="xl" className="tui-text-coal-700" />
      )}
      <div className="tui-flex-1 tui-min-w-0">
        <div className="tui-flex tui-items-center tui-gap-1">
          <Text as="h2" size="md" weight="semibold" className="tui-truncate">{active.name}</Text>
          {active.muted && <Icon name="notifications_off" size="sm" className="tui-text-coal-400" aria-label="Muted" />}
        </div>
        <Text as="p" size="xs" color="secondary" className="tui-truncate">{subtitle}</Text>
      </div>
      <Button
        variant={infoOpen ? "soft" : "plain"}
        intent={infoOpen ? "indigo" : "coal"}
        size="sm"
        aria-label={isChannel ? "Channel info" : "Conversation info"}
        aria-pressed={infoOpen}
        onClick={() => setInfoOpen(!infoOpen)}
      >
        <Icon name="info" size="lg" />
      </Button>
      <ActionMenu
        label="Conversation actions"
        items={[
          { id: "members", label: "View members", icon: "group", onSelect: () => setDrawer({ type: "info-list", list: "members" }) },
          { id: "pinned", label: "Pinned messages", icon: "keep", onSelect: () => setDrawer({ type: "info-list", list: "pinned" }) },
          { id: "files", label: "Files & links", icon: "attach_file", onSelect: () => setDrawer({ type: "info-list", list: "files" }) },
          {
            id: "mute",
            label: active.muted ? "Unmute" : "Mute",
            icon: active.muted ? "notifications" : "notifications_off",
            onSelect: () => setConversation(active.id, { muted: !active.muted }),
          },
        ]}
      />
    </header>
  );
}
