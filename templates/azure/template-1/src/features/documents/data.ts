import { addDays } from "@/shared/utils/day";

export const ME = "Aarav Joshi";

export type Access = "Viewer" | "Editor";

export interface DocItem {
  id: string;
  name: string;
  type: "folder" | "file";
  /** null = workspace root */
  parentId: string | null;
  /** Top-level project folders are listed under "Project Folders" in the sidebar */
  project?: boolean;
  owner: string;
  /** "yyyy-mm-dd" */
  day: string;
  /** "HH:mm" */
  time: string;
  bytes?: number;
  starred: boolean;
  /** Someone else shared it with me */
  sharedWithMe: boolean;
  trashed: boolean;
  sharedWith: { name: string; access: Access }[];
  /** Object URL for files uploaded this session */
  url?: string;
}

type Seed = [id: string, name: string, parent: string | null, owner: string, ago: number, time: string, bytes?: number, flags?: string];

// flags: s = starred, w = shared with me, p = project folder
const seeds: Seed[] = [
  ["design", "Design", null, "Aarav Joshi", 0, "10:15"],
  ["development", "Development", null, "Sneha Mehta", 0, "09:40"],
  ["documents", "Documents", null, "Manish Chauhan", 1, "16:20"],
  ["f1", "Product_Requirement_v2.pdf", null, "Esha Desai", 1, "11:10", 2_516_582, "s"],
  ["f2", "API_Specification.docx", null, "Aarav Joshi", 3, "15:30", 1_887_436],
  ["f3", "Project_Plan.xlsx", null, "Sneha Mehta", 4, "14:15", 978_944, "w"],
  ["f4", "Wireframes-v2.fig", null, "Manish Chauhan", 5, "17:40", 4_404_019],

  ["f5", "Brand_Guidelines_v3.pdf", "design", "Doglas Martini", 2, "14:30", 3_250_585, "s"],
  ["f6", "Logo_Final.png", "design", "Sneha Mehta", 6, "12:00", 845_000],
  ["f7", "Icon_Set.zip", "design", "Sneha Mehta", 1, "11:02", 8_912_000],
  ["f8", "Architecture.pptx", "development", "Dev Chopra", 8, "10:05", 5_420_000, "w"],
  ["f9", "Release_Notes_2.1.md", "development", "Dev Chopra", 1, "19:10", 18_400],
  ["f10", "Meeting_Notes_Q3.docx", "documents", "Elena Esbella", 9, "09:00", 210_000],

  ["p-management", "Management App", null, "Elena Esbella", 2, "10:00", undefined, "p"],
  ["p-clinic", "Clinic Management", null, "Manish Chauhan", 5, "13:20", undefined, "p"],
  ["p-education", "Educational App", null, "Esha Desai", 3, "15:45", undefined, "p"],
  ["p-brand", "Brand Strategy", null, "Sneha Mehta", 11, "11:30", undefined, "p"],
  ["p-mobile", "Mobile App", null, "Manish Chauhan", 7, "16:10", undefined, "p"],

  ["p-management-req", "Requirements", "p-management", "Elena Esbella", 4, "09:30"],
  ["p-management-design", "Design", "p-management", "Sneha Mehta", 2, "10:00"],
  ["f11", "Scope_v1.docx", "p-management-req", "Elena Esbella", 20, "10:00", 320_000],
  ["f12", "User_Stories.xlsx", "p-management-req", "Rohan Gupta", 4, "09:30", 640_000, "s"],
  ["f13", "Dashboard_Mockups.fig", "p-management-design", "Sneha Mehta", 2, "10:00", 6_100_000],
  ["f14", "Timeline.xlsx", "p-management", "Elena Esbella", 2, "10:00", 210_000],
  ["f15", "Patient_Flow.pdf", "p-clinic", "Manish Chauhan", 5, "13:20", 1_200_000],
  ["f16", "Course_Outline.docx", "p-education", "Esha Desai", 3, "15:45", 450_000],
  ["f17", "Campaign_Brief.pdf", "p-brand", "Sneha Mehta", 11, "11:30", 980_000],
  ["f18", "App_Store_Screens.png", "p-mobile", "Manish Chauhan", 7, "16:10", 2_300_000],
];

/** Seed items dated relative to `today`. */
export function seedItems(today: string): DocItem[] {
  return seeds.map(([id, name, parentId, owner, ago, time, bytes, flags = ""]) => ({
    id,
    name,
    type: bytes === undefined ? "folder" : "file",
    parentId,
    project: flags.includes("p"),
    owner,
    day: addDays(today, -ago),
    time,
    bytes,
    starred: flags.includes("s"),
    sharedWithMe: flags.includes("w"),
    trashed: false,
    sharedWith: owner === ME ? [{ name: "Sneha Mehta", access: "Editor" }] : [{ name: ME, access: "Editor" }],
  }));
}
export const seedIds = new Set(seeds.map((s) => s[0]));

export const people = ["Aarav Joshi", "Sneha Mehta", "Manish Chauhan", "Esha Desai", "Dev Chopra", "Elena Esbella", "Doglas Martini", "Rohan Gupta", "Priya Nair", "Kavya Iyer"];

export type ViewId = "all" | "recent" | "starred" | "shared" | "trash";
export const views: { id: ViewId; label: string; icon: string }[] = [
  { id: "all", label: "All Documents", icon: "folder_open" },
  { id: "recent", label: "Recent", icon: "schedule" },
  { id: "starred", label: "Starred", icon: "star" },
  { id: "shared", label: "Shared with me", icon: "group" },
  { id: "trash", label: "Trash", icon: "delete" },
];

/** Files changed within this many days show under Recent. */
export const RECENT_DAYS = 7;
