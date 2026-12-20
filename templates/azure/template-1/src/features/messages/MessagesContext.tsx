"use client";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { useToday } from "@/shared/hooks/useToday";
import { addDays, diffDays } from "@/shared/utils/day";
import { ME, initialConversations, isSeedMessage, seedMessages, type Attachment, type Conversation, type Message } from "./data";

export type View = "conversation" | "inbox" | "starred";
export type InfoList = "members" | "pinned" | "files" | "integrations";
export type Drawer = { type: "new-message" } | { type: "new-channel" } | { type: "info-list"; list: InfoList } | null;
export interface PreviewTarget {
  attachment: Attachment;
  author: string;
  day: string;
}

interface State {
  today: string;
  conversations: Conversation[];
  messages: Message[];
  active: Conversation | undefined;
  activeId: string;
  view: View;
  open: (id: string) => void;
  showView: (v: Exclude<View, "conversation">) => void;
  /** Phones show either the sidebar or the chat */
  mobilePane: "list" | "chat";
  setMobilePane: (p: "list" | "chat") => void;
  unread: (convId?: string) => number;

  send: (convId: string, text: string, attachments: Attachment[]) => void;
  reply: (msgId: string, text: string) => void;
  react: (msgId: string, emoji: string) => void;
  toggleStar: (msgId: string) => void;
  togglePin: (msgId: string) => void;
  remove: (msgId: string) => void;
  createChannel: (c: { name: string; description: string; isPrivate: boolean; members: string[] }) => void;
  startConversation: (members: string[], text: string) => void;
  setConversation: (id: string, patch: Partial<Pick<Conversation, "muted" | "notifications">>) => void;

  infoOpen: boolean;
  setInfoOpen: (v: boolean) => void;
  threadId: string | null;
  setThreadId: (id: string | null) => void;
  drawer: Drawer;
  setDrawer: (d: Drawer) => void;
  preview: PreviewTarget | null;
  setPreview: (p: PreviewTarget | null) => void;
  notice: string;
}

const Ctx = createContext<State | null>(null);

function nowTime() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}
const uid = (p: string) => `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

export function MessagesProvider({ children }: { children: ReactNode }) {
  const today = useToday();
  const [messages, setMessages] = useState<Message[]>(() => seedMessages(today));
  const [seedDay, setSeedDay] = useState(today);
  if (seedDay !== today) {
    // Seed dates are relative to today; shift them when the day changes (build day -> real date)
    const shift = diffDays(seedDay, today);
    setSeedDay(today);
    setMessages((all) =>
      all.map((msg) =>
        isSeedMessage(msg.id) ? { ...msg, day: addDays(msg.day, shift), replies: msg.replies.map((r) => ({ ...r, day: addDays(r.day, shift) })) } : msg,
      ),
    );
  }

  const [conversations, setConversations] = useState<Conversation[]>(initialConversations);
  const [activeId, setActiveId] = useState("c-product");
  const [view, setView] = useState<View>("conversation");
  const [mobilePane, setMobilePane] = useState<"list" | "chat">("list");
  const [infoOpen, setInfoOpen] = useState(true);
  const [threadId, setThreadId] = useState<string | null>(null);
  const [drawer, setDrawer] = useState<Drawer>(null);
  const [preview, setPreview] = useState<PreviewTarget | null>(null);
  const [notice, setNotice] = useState("");

  const markRead = (id: string) => setMessages((all) => (all.some((x) => x.convId === id && !x.read) ? all.map((x) => (x.convId === id ? { ...x, read: true } : x)) : all));

  const open = useCallback((id: string) => {
    setActiveId(id);
    setView("conversation");
    setThreadId(null);
    setMobilePane("chat");
    markRead(id);
  }, []);
  const showView = useCallback((v: Exclude<View, "conversation">) => {
    setView(v);
    setThreadId(null);
    setMobilePane("chat");
  }, []);

  const unread = useCallback((convId?: string) => messages.filter((x) => !x.read && (!convId || x.convId === convId)).length, [messages]);

  const patchMessage = (id: string, fn: (m: Message) => Message) => setMessages((all) => all.map((x) => (x.id === id ? fn(x) : x)));

  const send = useCallback((convId: string, text: string, attachments: Attachment[]) => {
    setMessages((all) => [
      ...all,
      { id: uid("msg"), convId, author: ME, day: today, time: nowTime(), text, attachments, reactions: [], replies: [], starred: false, pinned: false, read: true },
    ]);
    setNotice("Message sent");
  }, [today]);
  const reply = useCallback((msgId: string, text: string) => {
    patchMessage(msgId, (x) => ({ ...x, replies: [...x.replies, { id: uid("r"), author: ME, day: today, time: nowTime(), text }] }));
    setNotice("Reply sent");
  }, [today]);
  const react = useCallback((msgId: string, emoji: string) => {
    patchMessage(msgId, (x) => {
      const existing = x.reactions.find((r) => r.emoji === emoji);
      const reactions = existing
        ? x.reactions
            .map((r) => (r.emoji === emoji ? { ...r, users: r.users.includes(ME) ? r.users.filter((u) => u !== ME) : [...r.users, ME] } : r))
            .filter((r) => r.users.length)
        : [...x.reactions, { emoji, users: [ME] }];
      return { ...x, reactions };
    });
  }, []);
  const toggleStar = useCallback((msgId: string) => patchMessage(msgId, (x) => ({ ...x, starred: !x.starred })), []);
  const togglePin = useCallback((msgId: string) => {
    patchMessage(msgId, (x) => ({ ...x, pinned: !x.pinned }));
    setNotice("Pinned messages updated");
  }, []);
  const remove = useCallback((msgId: string) => {
    setMessages((all) => all.filter((x) => x.id !== msgId));
    setThreadId((t) => (t === msgId ? null : t));
    setNotice("Message deleted");
  }, []);

  const createChannel = useCallback((c: { name: string; description: string; isPrivate: boolean; members: string[] }) => {
    const id = uid("c");
    setConversations((all) => [...all, { id, kind: "channel", name: c.name, description: c.description, isPrivate: c.isPrivate, members: [...new Set([ME, ...c.members])], muted: false, notifications: true }]);
    open(id);
    setNotice(`Channel #${c.name} created`);
  }, [open]);

  const startConversation = useCallback((others: string[], text: string) => {
    const members = [...new Set([ME, ...others])].sort();
    const found = conversations.find((c) => c.kind !== "channel" && [...c.members].sort().join("|") === members.join("|"));
    const id = found?.id ?? uid(others.length === 1 ? "d" : "g");
    if (!found) {
      const name = others.length === 1 ? others[0] : others.map((n) => n.split(" ")[0]).join(", ");
      setConversations((all) => [...all, { id, kind: others.length === 1 ? "dm" : "group", name, members, muted: false, notifications: true }]);
    }
    if (text.trim()) send(id, text.trim(), []);
    open(id);
  }, [conversations, open, send]);

  const setConversation = useCallback((id: string, patch: Partial<Pick<Conversation, "muted" | "notifications">>) => {
    setConversations((all) => all.map((c) => (c.id === id ? { ...c, ...patch } : c)));
    if (patch.muted !== undefined) setNotice(patch.muted ? "Conversation muted" : "Conversation unmuted");
  }, []);

  const active = useMemo(() => conversations.find((c) => c.id === activeId), [conversations, activeId]);

  const value: State = {
    today, conversations, messages, active, activeId, view, open, showView, mobilePane, setMobilePane, unread,
    send, reply, react, toggleStar, togglePin, remove, createChannel, startConversation, setConversation,
    infoOpen, setInfoOpen, threadId, setThreadId, drawer, setDrawer, preview, setPreview, notice,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useMessages() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useMessages must be used inside <MessagesProvider>");
  return ctx;
}
