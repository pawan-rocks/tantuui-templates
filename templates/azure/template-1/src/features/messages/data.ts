import { addDays } from "@/shared/utils/day";

export const ME = "Aarav Joshi";

export const people = [
  { name: "Aarav Joshi", role: "Admin" },
  { name: "Sneha Mehta", role: "UI/UX Designer" },
  { name: "Manish Chauhan", role: "Backend Developer" },
  { name: "Esha Desai", role: "Frontend Developer" },
  { name: "Dev Chopra", role: "Backend Developer" },
  { name: "Elena Esbella", role: "Project Manager" },
  { name: "Priya Nair", role: "QA Engineer" },
  { name: "Kavya Iyer", role: "Project Manager" },
  { name: "Doglas Martini", role: "UI/UX Designer" },
  { name: "Brand Villalobos", role: "Frontend Developer" },
  { name: "Mohammad Ali", role: "Backend Developer" },
  { name: "Rohan Gupta", role: "Project Manager" },
];

export type ConversationKind = "channel" | "dm" | "group";

export interface Conversation {
  id: string;
  kind: ConversationKind;
  /** Channel name without "#", or a display name for DMs/groups */
  name: string;
  description?: string;
  members: string[];
  isPrivate?: boolean;
  muted: boolean;
  notifications: boolean;
}

export interface Attachment {
  id: string;
  name: string;
  bytes: number;
  /** Object URL when uploaded in this session */
  url?: string;
}

export interface Reaction {
  emoji: string;
  users: string[];
}

export interface Reply {
  id: string;
  author: string;
  day: string;
  time: string;
  text: string;
}

export interface Message {
  id: string;
  convId: string;
  author: string;
  /** "yyyy-mm-dd" */
  day: string;
  /** "HH:mm" 24h */
  time: string;
  text: string;
  attachments: Attachment[];
  reactions: Reaction[];
  replies: Reply[];
  starred: boolean;
  pinned: boolean;
  read: boolean;
}

const all = people.map((p) => p.name);

export const initialConversations: Conversation[] = [
  { id: "c-product", kind: "channel", name: "product", description: "Project updates, planning and discussions for the product team.", members: all, muted: false, notifications: true },
  { id: "c-frontend", kind: "channel", name: "frontend", description: "UI implementation, components and reviews.", members: ["Aarav Joshi", "Esha Desai", "Brand Villalobos", "Sneha Mehta", "Priya Nair"], muted: false, notifications: true },
  { id: "c-design", kind: "channel", name: "design", description: "Design critiques, assets and the design system.", members: ["Aarav Joshi", "Sneha Mehta", "Doglas Martini", "Kavya Iyer"], muted: false, notifications: true },
  { id: "c-engineering", kind: "channel", name: "engineering", description: "Backend, infrastructure and incidents.", members: ["Aarav Joshi", "Manish Chauhan", "Dev Chopra", "Mohammad Ali", "Esha Desai", "Priya Nair"], muted: false, notifications: true },
  { id: "c-releases", kind: "channel", name: "releases", description: "Release notes and deploy announcements.", members: all, muted: true, notifications: false },
  { id: "d-sneha", kind: "dm", name: "Sneha Mehta", members: ["Aarav Joshi", "Sneha Mehta"], muted: false, notifications: true },
  { id: "d-manish", kind: "dm", name: "Manish Chauhan", members: ["Aarav Joshi", "Manish Chauhan"], muted: false, notifications: true },
  { id: "d-esha", kind: "dm", name: "Esha Desai", members: ["Aarav Joshi", "Esha Desai"], muted: false, notifications: true },
  { id: "g-launch", kind: "group", name: "Sneha, Manish, Esha", members: ["Aarav Joshi", "Sneha Mehta", "Manish Chauhan", "Esha Desai"], muted: false, notifications: true },
];

type Seed = Omit<Message, "id" | "day" | "replies"> & { ago: number; replies?: (Omit<Reply, "id" | "day"> & { ago: number })[] };

const m = (convId: string, author: string, ago: number, time: string, text: string, extra: Partial<Seed> = {}): Seed => ({
  convId, author, ago, time, text, attachments: [], reactions: [], starred: false, pinned: false, read: true, ...extra,
});

const seeds: Seed[] = [
  m("c-product", "Elena Esbella", 1, "17:05", "Sprint planning moved to Monday 10:00. Agenda: https://workspace.company.com/docs/sprint-24", { pinned: true }),
  m("c-product", "Rohan Gupta", 1, "17:40", "Customer Portal kickoff is confirmed with the client for next week."),
  m("c-product", "Sneha Mehta", 0, "10:15", "Wireframes are ready for review. Please check the latest version.", {
    attachments: [{ id: "f1", name: "Wireframes-v2.fig", bytes: 4_404_019 }],
    reactions: [{ emoji: "👀", users: ["Esha Desai", "Manish Chauhan"] }],
    pinned: true,
    replies: [
      { author: "Esha Desai", ago: 0, time: "10:21", text: "The onboarding flow looks much cleaner now." },
      { author: "Sneha Mehta", ago: 0, time: "10:24", text: "Thanks! I'll share the mobile version this afternoon." },
    ],
  }),
  m("c-product", "Aarav Joshi", 0, "10:32", "Looks great! I have added a few comments. Let's discuss in the sync."),
  m("c-product", "Manish Chauhan", 0, "11:05", "Can we move the API call to Thursday?", { read: false }),
  m("c-product", "Esha Desai", 0, "11:20", "Updated the priority on the logo task.", {
    read: false,
    reactions: [{ emoji: "👍", users: ["Aarav Joshi", "Sneha Mehta", "Manish Chauhan"] }, { emoji: "🎉", users: ["Kavya Iyer"] }],
  }),
  m("c-frontend", "Brand Villalobos", 1, "15:12", "PR for the new Table pagination is up for review.", { attachments: [{ id: "f2", name: "pagination-demo.png", bytes: 312_400 }] }),
  m("c-frontend", "Esha Desai", 0, "09:48", "Merged. Dark mode tokens are next on my list.", { read: false }),
  m("c-design", "Doglas Martini", 2, "14:30", "Brand guidelines v3 are final.", { attachments: [{ id: "f3", name: "Brand_Guidelines_v3.pdf", bytes: 3_250_585 }], pinned: true }),
  m("c-design", "Sneha Mehta", 1, "11:02", "Icon set exported for web and mobile.", { attachments: [{ id: "f4", name: "icons-export.zip", bytes: 8_912_000 }] }),
  m("c-engineering", "Dev Chopra", 1, "19:10", "Staging deploy finished. Release notes: https://workspace.company.com/releases/2-1"),
  m("c-engineering", "Mohammad Ali", 0, "08:55", "Reporting API p95 is down to 180 ms after the index change. 🚀", { reactions: [{ emoji: "🔥", users: ["Aarav Joshi", "Manish Chauhan"] }] }),
  m("c-releases", "Dev Chopra", 3, "18:00", "v2.0.4 released to production."),
  m("d-sneha", "Sneha Mehta", 0, "09:30", "Do you have 10 minutes before the review?", { read: false }),
  m("d-manish", "Manish Chauhan", 1, "16:45", "Sent you the API spec.", { attachments: [{ id: "f5", name: "API_Specification.docx", bytes: 1_887_436 }] }),
  m("d-manish", "Aarav Joshi", 1, "16:50", "Got it, thanks!"),
  m("d-esha", "Esha Desai", 2, "12:10", "Can you approve my leave for Friday?"),
  m("g-launch", "Manish Chauhan", 1, "13:00", "Launch checklist is in the project plan.", { attachments: [{ id: "f6", name: "Project_Plan.xlsx", bytes: 978_944 }] }),
];

/** Seed messages dated relative to `today`. Seed ids are m1…; new ones use other prefixes. */
export function seedMessages(today: string): Message[] {
  return seeds.map(({ ago, replies = [], ...s }, i) => ({
    ...s,
    id: `m${i + 1}`,
    day: addDays(today, -ago),
    replies: replies.map(({ ago: rAgo, ...r }, j) => ({ ...r, id: `m${i + 1}-r${j + 1}`, day: addDays(today, -rAgo) })),
  }));
}
export const isSeedMessage = (id: string) => /^m\d+$/.test(id);

export const integrations = [
  { name: "GitHub", icon: "code", detail: "Posts pull requests and deploys" },
  { name: "Jira", icon: "bug_report", detail: "Posts issue updates" },
];

export { formatClock as formatTime } from "@/shared/utils/day";

export const URL_RE = /https?:\/\/[^\s]+/g;
