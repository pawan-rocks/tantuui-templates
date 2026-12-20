"use client";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { useToday } from "@/shared/hooks/useToday";
import { addDays, diffDays } from "@/shared/utils/day";
import {
  initialRoles,
  isSeedInvite,
  isSeedMember,
  seedInvitations,
  seedMembers,
  teams as initialTeams,
  type Invitation,
  type Member,
  type PermissionId,
  type Role,
  type TeamInfo,
} from "./data";

export type TeamTab = "members" | "teams" | "roles" | "invitations";
export type SortState = { columnKey: string; order: "asc" | "desc" } | null;

export interface MemberFilters {
  query: string;
  team: string;
  role: string;
  status: string;
}
const noFilters: MemberFilters = { query: "", team: "all", role: "all", status: "all" };

export type TeamDrawer =
  | { type: "add" }
  | { type: "import" }
  | { type: "view"; id: string }
  | { type: "edit"; id: string }
  | { type: "team" }
  | { type: "role"; id: string }
  | null;

export type Confirm = { type: "remove"; member: Member } | { type: "revoke"; invite: Invitation } | null;

interface TeamState {
  today: string;
  members: Member[];
  filtered: Member[];
  invitations: Invitation[];
  teams: TeamInfo[];
  roles: Role[];

  addMember: (m: Omit<Member, "id">) => void;
  updateMember: (id: string, patch: Partial<Omit<Member, "id">>) => void;
  removeMember: (id: string) => void;
  importMembers: (rows: Omit<Member, "id">[]) => void;
  invite: (inv: Omit<Invitation, "id" | "sent">) => void;
  resendInvite: (id: string) => void;
  revokeInvite: (id: string) => void;
  addTeam: (t: Omit<TeamInfo, "id">) => void;
  setRolePermissions: (id: string, perms: PermissionId[]) => void;

  tab: TeamTab;
  setTab: (t: TeamTab) => void;
  filters: MemberFilters;
  setFilter: <K extends keyof MemberFilters>(k: K, v: MemberFilters[K]) => void;
  clearFilters: () => void;
  /** Jump to Members filtered by one team (from the Teams tab) */
  showTeam: (team: string) => void;
  hasFilters: boolean;
  sort: SortState;
  setSort: (s: SortState) => void;
  layout: "list" | "grid";
  setLayout: (l: "list" | "grid") => void;
  selected: string[];
  setSelected: (ids: string[]) => void;

  drawer: TeamDrawer;
  openDrawer: (d: Exclude<TeamDrawer, null>) => void;
  closeDrawer: () => void;
  confirm: Confirm;
  setConfirm: (c: Confirm) => void;
  /** Short message read out after an action, e.g. "Invitation sent" */
  notice: string;
}

const Ctx = createContext<TeamState | null>(null);

export function TeamProvider({ children }: { children: ReactNode }) {
  const today = useToday();
  const [members, setMembers] = useState<Member[]>(() => seedMembers(today));
  const [invitations, setInvitations] = useState<Invitation[]>(() => seedInvitations(today));
  // Seed dates are relative to today: shift them when the day changes (build day -> real date, midnight)
  const [seedDay, setSeedDay] = useState(today);
  if (seedDay !== today) {
    const shift = diffDays(seedDay, today);
    setSeedDay(today);
    setMembers((all) => all.map((m) => (isSeedMember(m.id) ? { ...m, joined: addDays(m.joined, shift) } : m)));
    setInvitations((all) => all.map((i) => (isSeedInvite(i.id) ? { ...i, sent: addDays(i.sent, shift) } : i)));
  }

  const [teams, setTeams] = useState<TeamInfo[]>(initialTeams);
  const [roles, setRoles] = useState<Role[]>(initialRoles);
  const [tab, setTab] = useState<TeamTab>("members");
  const [filters, setFilters] = useState<MemberFilters>(noFilters);
  const [sort, setSort] = useState<SortState>(null);
  const [layout, setLayout] = useState<"list" | "grid">("list");
  const [selected, setSelected] = useState<string[]>([]);
  const [drawer, setDrawer] = useState<TeamDrawer>(null);
  const [confirm, setConfirm] = useState<Confirm>(null);
  const [notice, setNotice] = useState("");

  const filtered = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    return members.filter(
      (m) =>
        (filters.team === "all" || m.team === filters.team) &&
        (filters.role === "all" || m.role === filters.role) &&
        (filters.status === "all" || m.status === filters.status) &&
        (!q || `${m.name} ${m.email} ${m.role}`.toLowerCase().includes(q)),
    );
  }, [members, filters]);

  const stamp = () => Date.now().toString(36);
  const addMember = useCallback((m: Omit<Member, "id">) => {
    setMembers((all) => [{ ...m, id: `new-${stamp()}` }, ...all]);
    setNotice(`${m.name} added`);
  }, []);
  const updateMember = useCallback((id: string, patch: Partial<Omit<Member, "id">>) => {
    setMembers((all) => all.map((m) => (m.id === id ? { ...m, ...patch } : m)));
    setNotice("Member updated");
  }, []);
  const removeMember = useCallback((id: string) => {
    setMembers((all) => all.filter((m) => m.id !== id));
    setSelected((s) => s.filter((x) => x !== id));
    setNotice("Member removed");
  }, []);
  const importMembers = useCallback((rows: Omit<Member, "id">[]) => {
    const s = stamp();
    setMembers((all) => [...rows.map((r, i) => ({ ...r, id: `imp-${s}-${i}` })), ...all]);
    setNotice(`${rows.length} member${rows.length === 1 ? "" : "s"} imported`);
  }, []);
  const invite = useCallback((inv: Omit<Invitation, "id" | "sent">) => {
    setInvitations((all) => [{ ...inv, id: `inv-${stamp()}`, sent: today }, ...all]);
    setNotice(`Invitation sent to ${inv.email}`);
  }, [today]);
  const resendInvite = useCallback((id: string) => {
    setInvitations((all) => all.map((i) => (i.id === id ? { ...i, sent: today } : i)));
    setNotice("Invitation resent");
  }, [today]);
  const revokeInvite = useCallback((id: string) => {
    setInvitations((all) => all.filter((i) => i.id !== id));
    setNotice("Invitation revoked");
  }, []);
  const addTeam = useCallback((t: Omit<TeamInfo, "id">) => {
    setTeams((all) => [...all, { ...t, id: `team-${stamp()}` }]);
    setNotice(`Team ${t.name} created`);
  }, []);
  const setRolePermissions = useCallback((id: string, perms: PermissionId[]) => {
    setRoles((all) => all.map((r) => (r.id === id ? { ...r, permissions: perms } : r)));
    setNotice("Permissions updated");
  }, []);

  const setFilter = useCallback(<K extends keyof MemberFilters>(k: K, v: MemberFilters[K]) => setFilters((f) => ({ ...f, [k]: v })), []);
  const clearFilters = useCallback(() => setFilters(noFilters), []);
  const showTeam = useCallback((team: string) => {
    setFilters({ ...noFilters, team });
    setTab("members");
  }, []);
  const hasFilters = !!filters.query || filters.team !== "all" || filters.role !== "all" || filters.status !== "all";
  const openDrawer = useCallback((d: Exclude<TeamDrawer, null>) => setDrawer(d), []);
  const closeDrawer = useCallback(() => setDrawer(null), []);

  const value: TeamState = {
    today, members, filtered, invitations, teams, roles,
    addMember, updateMember, removeMember, importMembers, invite, resendInvite, revokeInvite, addTeam, setRolePermissions,
    tab, setTab, filters, setFilter, clearFilters, showTeam, hasFilters, sort, setSort, layout, setLayout, selected, setSelected,
    drawer, openDrawer, closeDrawer, confirm, setConfirm, notice,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useTeam() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useTeam must be used inside <TeamProvider>");
  return ctx;
}
