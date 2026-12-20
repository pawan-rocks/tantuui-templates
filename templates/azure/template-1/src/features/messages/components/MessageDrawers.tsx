"use client";
import { useState, type FormEvent } from "react";
import { Button, Dropdown, FormField, Input, LinkText, ListGroup, ListItem, Switch, Text, Textarea } from "@/shared/ui";
import { Icon } from "@/shared/components/Icon";
import { Avatar } from "@/shared/components/Avatar";
import { ResponsiveDrawer } from "@/shared/components/ResponsiveDrawer";
import { FilePreviewDrawer } from "@/shared/components/FilePreviewDrawer";
import { EmptyState } from "@/shared/components/ViewControls";
import { initials } from "@/features/team/data";
import { formatDayLong } from "@/shared/utils/day";
import { formatBytes } from "@/shared/utils/files";
import { downloadFile } from "@/shared/utils/download";
import { ME, URL_RE, formatTime, integrations, people } from "../data";
import { useMessages } from "../MessagesContext";
import { AttachmentCard, MessageItem, RichText } from "./MessageList";
import { MessageComposer } from "./MessageComposer";
import { MessageLink } from "./MessageViews";

const others = people.filter((p) => p.name !== ME).map((p) => ({ value: p.name, label: p.name, subtitle: p.role }));

export function MessageDrawers() {
  const { drawer, setDrawer, preview, setPreview } = useMessages();
  const close = () => setDrawer(null);
  return (
    <>
      <NewMessageDrawer isOpen={drawer?.type === "new-message"} onClose={close} />
      <NewChannelDrawer isOpen={drawer?.type === "new-channel"} onClose={close} />
      <InfoListDrawer />
      <ThreadDrawer />
      <FilePreviewDrawer
        file={
          preview && {
            name: preview.attachment.name,
            size: formatBytes(preview.attachment.bytes),
            url: preview.attachment.url,
            details: [["Shared by", preview.author], ["Shared on", formatDayLong(preview.day)]],
          }
        }
        onClose={() => setPreview(null)}
        onDownload={() => preview && downloadFile(preview.attachment.name, preview.attachment.url)}
      />
    </>
  );
}

/* ------------------------------------------------------------------ New message */

function NewMessageDrawer({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  return (
    <ResponsiveDrawer
      isOpen={isOpen}
      onClose={onClose}
      title="New message"
      subtitle="Message one person or start a group"
      width="520px"
      footer={
        <>
          <Button variant="outline" size="md" onClick={onClose}>Cancel</Button>
          <Button intent="indigo" size="md" type="submit" form="new-message-form" leadingIcon={<Icon name="send" />}>Send</Button>
        </>
      }
    >
      {isOpen && <NewMessageForm onDone={onClose} />}
    </ResponsiveDrawer>
  );
}

function NewMessageForm({ onDone }: { onDone: () => void }) {
  const { startConversation } = useMessages();
  const [to, setTo] = useState<string[]>([]);
  const [text, setText] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const error = !to.length ? "Choose at least one person" : undefined;
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (error) return;
    startConversation(to, text);
    onDone();
  };
  return (
    <form id="new-message-form" onSubmit={onSubmit} noValidate className="tui-flex tui-flex-col tui-gap-4">
      <FormField label="To" required errorText={submitted ? error : undefined}>
        <Dropdown aria-label="To" multiple autocomplete values={to} options={others} onValuesChange={setTo} placeholder="Search people" isInvalid={submitted && !!error} />
      </FormField>
      <FormField label="Message" htmlFor="new-message-text" helperText="Leave empty to just open the conversation">
        <Textarea id="new-message-text" rows={4} maxLength={4000} value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a message…" />
      </FormField>
    </form>
  );
}

/* ------------------------------------------------------------------ New channel */

function NewChannelDrawer({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  return (
    <ResponsiveDrawer
      isOpen={isOpen}
      onClose={onClose}
      title="Create channel"
      subtitle="Channels are where your team talks about a topic"
      width="520px"
      footer={
        <>
          <Button variant="outline" size="md" onClick={onClose}>Cancel</Button>
          <Button intent="indigo" size="md" type="submit" form="new-channel-form">Create channel</Button>
        </>
      }
    >
      {isOpen && <NewChannelForm onDone={onClose} />}
    </ResponsiveDrawer>
  );
}

function NewChannelForm({ onDone }: { onDone: () => void }) {
  const { conversations, createChannel } = useMessages();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isPrivate, setIsPrivate] = useState(false);
  const [members, setMembers] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const n = name.trim();
  const error = !n
    ? "Enter a channel name"
    : !/^[a-z0-9][a-z0-9-]{0,39}$/.test(n)
      ? "Use lowercase letters, numbers and dashes (max 40)"
      : conversations.some((c) => c.kind === "channel" && c.name === n)
        ? "A channel with this name already exists"
        : undefined;
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (error) return;
    createChannel({ name: n, description: description.trim(), isPrivate, members: isPrivate ? members : people.map((p) => p.name) });
    onDone();
  };
  return (
    <form id="new-channel-form" onSubmit={onSubmit} noValidate className="tui-flex tui-flex-col tui-gap-4">
      <FormField label="Name" required htmlFor="channel-name" errorText={submitted ? error : undefined} helperText="e.g. marketing or q4-launch">
        <Input
          id="channel-name"
          value={name}
          maxLength={40}
          // Slack-style names: spaces become dashes, everything lowercase
          onChange={(e) => setName(e.target.value.toLowerCase().replace(/\s+/g, "-"))}
          leadingIcon={<Icon name={isPrivate ? "lock" : "tag"} size="sm" />}
          isInvalid={submitted && !!error}
          autoFocus
        />
      </FormField>
      <FormField label="Description" htmlFor="channel-desc">
        <Input id="channel-desc" value={description} maxLength={120} onChange={(e) => setDescription(e.target.value)} placeholder="What is this channel about?" />
      </FormField>
      <div className="tui-flex tui-items-start tui-justify-between tui-gap-4 tui-p-3 tui-rounded-lg tui-bg-coal-50 tui-border-1 tui-border-coal-200">
        <div>
          <Text as="div" size="sm" weight="medium">Make private</Text>
          <Text as="div" size="xs" color="secondary">Only invited people can see and join it.</Text>
        </div>
        <Switch intent="indigo" aria-label="Make private" checked={isPrivate} onChange={setIsPrivate} />
      </div>
      {isPrivate && (
        <FormField label="Members">
          <Dropdown aria-label="Members" multiple autocomplete values={members} options={others} onValuesChange={setMembers} placeholder="Add people" />
        </FormField>
      )}
    </form>
  );
}

/* ------------------------------------------------------------------ Members / pinned / files / integrations */

const listTitle = { members: "Members", pinned: "Pinned messages", files: "Files & links", integrations: "Integrations" } as const;

function InfoListDrawer() {
  const { drawer, setDrawer, active, messages } = useMessages();
  const list = drawer?.type === "info-list" ? drawer.list : null;
  const inConv = messages.filter((m) => m.convId === active?.id);
  const close = () => setDrawer(null);

  const body = () => {
    if (!active || !list) return null;
    if (list === "members") {
      return (
        <ListGroup size="sm" bordered rounded radiusSize="lg">
          {active.members.map((name) => (
            <ListItem
              key={name}
              size="sm"
              titlePrefixIcon={<Avatar initials={initials(name)} label={name} size="md" />}
              title={name === ME ? `${name} (you)` : name}
              subtitle={people.find((p) => p.name === name)?.role}
            />
          ))}
        </ListGroup>
      );
    }
    if (list === "pinned") {
      const pinned = inConv.filter((m) => m.pinned);
      if (!pinned.length) return <EmptyState icon="keep" title="Nothing pinned yet" hint="Use Pin to channel in a message's menu." />;
      return <ListGroup size="sm" bordered rounded radiusSize="lg">{pinned.map((m) => <MessageLink key={m.id} m={m} onOpen={close} />)}</ListGroup>;
    }
    if (list === "files") {
      const files = inConv.flatMap((m) => m.attachments.map((a) => ({ a, m })));
      const links = inConv.flatMap((m) => (m.text.match(URL_RE) ?? []).map((url) => ({ url, m })));
      if (!files.length && !links.length) return <EmptyState icon="attach_file" title="No files or links yet" />;
      return (
        <div className="tui-flex tui-flex-col tui-gap-5">
          {files.length > 0 && (
            <section className="tui-flex tui-flex-col tui-gap-2" aria-label="Files">
              <Text as="h3" size="2xs" weight="semibold" color="secondary" className="tui-uppercase">Files ({files.length})</Text>
              {files.map(({ a, m }) => <AttachmentCard key={a.id} a={a} author={m.author} day={m.day} />)}
            </section>
          )}
          {links.length > 0 && (
            <section className="tui-flex tui-flex-col tui-gap-2" aria-label="Links">
              <Text as="h3" size="2xs" weight="semibold" color="secondary" className="tui-uppercase">Links ({links.length})</Text>
              <ul className="tui-flex tui-flex-col tui-gap-2">
                {links.map(({ url, m }, i) => (
                  <li key={`${url}-${i}`} className="tui-flex tui-items-center tui-gap-3 tui-p-2 tui-rounded-lg tui-border-1 tui-border-coal-200">
                    <Icon name="link" size="lg" className="tui-text-indigo-600" />
                    <div className="tui-min-w-0">
                      <LinkText href={url} target="_blank" rel="noopener noreferrer" className="tui-block tui-truncate">{url}</LinkText>
                      <Text as="span" size="2xs" color="secondary">{m.author} · {formatDayLong(m.day)}</Text>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      );
    }
    return (
      <ListGroup size="sm" bordered rounded radiusSize="lg">
        {integrations.map((i) => (
          <ListItem key={i.name} size="sm" titlePrefixIcon={<Icon name={i.icon} size="lg" className="tui-text-indigo-600" />} title={i.name} subtitle={i.detail} />
        ))}
      </ListGroup>
    );
  };

  return (
    <ResponsiveDrawer isOpen={!!list} onClose={close} title={list ? listTitle[list] : ""} subtitle={active ? (active.kind === "channel" ? `#${active.name}` : active.name) : undefined} width="520px">
      {body()}
    </ResponsiveDrawer>
  );
}

/* ------------------------------------------------------------------ Thread */

function ThreadDrawer() {
  const { threadId, setThreadId, messages, reply, conversations } = useMessages();
  const parent = messages.find((m) => m.id === threadId);
  const conv = conversations.find((c) => c.id === parent?.convId);
  return (
    <ResponsiveDrawer
      isOpen={!!parent}
      onClose={() => setThreadId(null)}
      title="Thread"
      subtitle={conv ? (conv.kind === "channel" ? `#${conv.name}` : conv.name) : undefined}
      width="520px"
      footer={parent && <div className="tui-w-full"><MessageComposer placeholder="Reply in thread…" allowAttachments={false} onSend={(t) => t && reply(parent.id, t)} autoFocus /></div>}
    >
      {parent && (
        <div className="tui-flex tui-flex-col tui-gap-3">
          <ol aria-label="Original message"><MessageItem m={parent} compact /></ol>
          <div className="tui-flex tui-items-center tui-gap-3 tui-px-4">
            <Text as="span" size="2xs" weight="semibold" color="secondary">{parent.replies.length} {parent.replies.length === 1 ? "reply" : "replies"}</Text>
            <span className="tui-flex-1 tui-h-px tui-bg-coal-200" />
          </div>
          <ol aria-label="Replies" className="tui-flex tui-flex-col">
            {parent.replies.map((r) => (
              <li key={r.id} className="tui-flex tui-gap-3 tui-px-4 tui-py-2">
                <Avatar initials={initials(r.author)} label={r.author} size="md" />
                <div className="tui-min-w-0">
                  <div className="tui-flex tui-items-baseline tui-gap-2">
                    <Text as="span" size="sm" weight="semibold">{r.author}</Text>
                    <Text as="span" size="2xs" color="secondary">{formatTime(r.time)}</Text>
                  </div>
                  <Text as="p" size="sm" className="tui-whitespace-pre-wrap" style={{ overflowWrap: "anywhere" }}><RichText text={r.text} /></Text>
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
    </ResponsiveDrawer>
  );
}
