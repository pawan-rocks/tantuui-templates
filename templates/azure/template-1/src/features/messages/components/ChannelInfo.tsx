"use client";
import { Button, ListGroup, ListItem, Switch, Text } from "@/shared/ui";
import { Icon } from "@/shared/components/Icon";
import { Avatar } from "@/shared/components/Avatar";
import { initials } from "@/features/team/data";
import { URL_RE, integrations } from "../data";
import { useMessages, type InfoList } from "../MessagesContext";

/** Counts shown in Channel Info and the Files & Links drawer. */
export function useConversationStats(convId: string | undefined) {
  const { messages } = useMessages();
  const inConv = messages.filter((m) => m.convId === convId);
  const files = inConv.flatMap((m) => m.attachments);
  const links = inConv.flatMap((m) => m.text.match(URL_RE) ?? []);
  return { pinned: inConv.filter((m) => m.pinned).length, files: files.length, links: links.length };
}

/** Content of the right column (xl) or the info drawer (smaller screens). */
export function ChannelInfo({ onClose }: { onClose: () => void }) {
  const { active, setDrawer, setConversation } = useMessages();
  const stats = useConversationStats(active?.id);
  if (!active) return null;
  const isChannel = active.kind === "channel";
  const row = (list: InfoList, icon: string, label: string) => (
    <ListItem
      key={list}
      size="sm"
      divider={false}
      hoverable
      aria-haspopup="dialog"
      titlePrefixIcon={<Icon name={icon} size="md" className="tui-text-coal-600" />}
      title={label}
      rightSection={<Icon name="chevron_right" size="md" className="tui-text-coal-400" />}
      onClick={() => setDrawer({ type: "info-list", list })}
    />
  );
  return (
    <div className="tui-flex tui-flex-col tui-gap-4">
      <div className="tui-flex tui-items-center tui-justify-between">
        <Text as="h2" size="md" weight="semibold">{isChannel ? "Channel Info" : "Conversation Info"}</Text>
        <Button variant="plain" size="sm" intent="coal" aria-label="Close info" onClick={onClose}>
          <Icon name="close" size="lg" />
        </Button>
      </div>
      <div className="tui-flex tui-flex-col tui-gap-2">
        <div className="tui-flex tui-items-center tui-gap-3">
          {active.kind === "dm" ? (
            <Avatar initials={initials(active.name)} label={active.name} size="lg" />
          ) : (
            <span className="tui-w-12 tui-h-12 tui-rounded-xl tui-bg-indigo-50 tui-text-indigo-600 tui-flex tui-items-center tui-justify-center" aria-hidden="true">
              <Icon name={isChannel ? (active.isPrivate ? "lock" : "tag") : "group"} size="2xl" />
            </span>
          )}
          <Text as="h3" size="lg" weight="semibold" className="tui-truncate">{active.name}</Text>
        </div>
        {active.description && <Text as="p" size="xs" color="secondary">{active.description}</Text>}
      </div>
      <ListGroup size="sm" bordered rounded radiusSize="lg" separators>
        {row("members", "group", `Members (${active.members.length})`)}
        {row("pinned", "keep", `Pinned Messages (${stats.pinned})`)}
        {row("files", "attach_file", `Files & Links (${stats.files + stats.links})`)}
        {isChannel && row("integrations", "extension", `Integrations (${integrations.length})`)}
      </ListGroup>
      <div className="tui-flex tui-flex-col tui-gap-3 tui-pt-2 tui-border-t-1 tui-border-coal-100">
        <div className="tui-flex tui-items-center tui-justify-between tui-gap-3">
          <span className="tui-inline-flex tui-items-center tui-gap-2">
            <Icon name="notifications" size="md" className="tui-text-coal-600" />
            <Text as="span" size="sm">Notifications</Text>
          </span>
          <Switch
            intent="indigo"
            aria-label="Notifications"
            checked={active.notifications && !active.muted}
            disabled={active.muted}
            onChange={(v) => setConversation(active.id, { notifications: v })}
          />
        </div>
        <div className="tui-flex tui-items-center tui-justify-between tui-gap-3">
          <span className="tui-inline-flex tui-items-center tui-gap-2">
            <Icon name="notifications_off" size="md" className="tui-text-coal-600" />
            <span>
              <Text as="span" size="sm" className="tui-block">Mute {isChannel ? "channel" : "conversation"}</Text>
              <Text as="span" size="2xs" color="secondary">No badges or alerts while muted</Text>
            </span>
          </span>
          <Switch intent="indigo" aria-label={`Mute ${isChannel ? "channel" : "conversation"}`} checked={active.muted} onChange={(v) => setConversation(active.id, { muted: v })} />
        </div>
      </div>
    </div>
  );
}
