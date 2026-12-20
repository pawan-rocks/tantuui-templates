"use client";
import { useState, type FormEvent } from "react";
import { Button, Dropdown, FormField, Input, Switch, Text, Textarea } from "@/shared/ui";
import { Icon } from "@/shared/components/Icon";
import { ResponsiveDrawer } from "@/shared/components/ResponsiveDrawer";
import { ConfirmDialog } from "@/shared/components/ConfirmDialog";
import { CsvImportDrawer } from "@/shared/components/CsvImportDrawer";
import { CheckboxGroup } from "@/shared/components/CheckboxGroup";
import { permissions, type Member, type MemberStatus, type PermissionId } from "../data";
import { useTeam } from "../TeamContext";
import { MemberProfileDrawer } from "./MemberProfileDrawer";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ME = "Aarav Joshi";

export function TeamDrawers() {
  const { drawer, closeDrawer, confirm, setConfirm, removeMember, revokeInvite } = useTeam();
  return (
    <>
      <MemberFormDrawer />
      <MemberProfileDrawer />
      <ImportDrawer isOpen={drawer?.type === "import"} onClose={closeDrawer} />
      <TeamFormDrawer isOpen={drawer?.type === "team"} onClose={closeDrawer} />
      <RoleDrawer />
      <ConfirmDialog
        isOpen={confirm?.type === "remove"}
        title="Remove member?"
        confirmLabel="Remove"
        onClose={() => setConfirm(null)}
        onConfirm={() => confirm?.type === "remove" && removeMember(confirm.member.id)}
      >
        <strong>{confirm?.type === "remove" ? confirm.member.name : ""}</strong> will lose access to the workspace and be unassigned from their projects.
      </ConfirmDialog>
      <ConfirmDialog
        isOpen={confirm?.type === "revoke"}
        title="Revoke invitation?"
        confirmLabel="Revoke"
        onClose={() => setConfirm(null)}
        onConfirm={() => confirm?.type === "revoke" && revokeInvite(confirm.invite.id)}
      >
        The invite link sent to <strong>{confirm?.type === "revoke" ? confirm.invite.email : ""}</strong> will stop working.
      </ConfirmDialog>
    </>
  );
}

/* ------------------------------------------------------------------ Add / edit member */

const FORM_ID = "member-form";

function MemberFormDrawer() {
  const { drawer, closeDrawer, members } = useTeam();
  const editing = drawer?.type === "edit" ? members.find((m) => m.id === drawer.id) : undefined;
  const isOpen = drawer?.type === "add" || !!editing;
  const [sendInvite, setSendInvite] = useState(true);
  return (
    <ResponsiveDrawer
      isOpen={isOpen}
      onClose={closeDrawer}
      title={editing ? "Edit member" : "Add member"}
      subtitle={editing ? editing.email : "Invite someone by email or add them directly"}
      width="560px"
      footer={
        <>
          <Button variant="outline" size="md" onClick={closeDrawer}>Cancel</Button>
          <Button intent="indigo" size="md" type="submit" form={FORM_ID} leadingIcon={!editing && sendInvite ? <Icon name="send" /> : undefined}>
            {editing ? "Save changes" : sendInvite ? "Send invitation" : "Add member"}
          </Button>
        </>
      }
    >
      {isOpen && <MemberForm key={editing?.id ?? "new"} member={editing} sendInvite={sendInvite} setSendInvite={setSendInvite} />}
    </ResponsiveDrawer>
  );
}

function MemberForm({ member, sendInvite, setSendInvite }: { member?: Member; sendInvite: boolean; setSendInvite: (v: boolean) => void }) {
  const { teams, roles, members, invitations, addMember, updateMember, invite, closeDrawer, today } = useTeam();
  const [name, setName] = useState(member?.name ?? "");
  const [email, setEmail] = useState(member?.email ?? "");
  const [role, setRole] = useState(member?.role ?? "Viewer");
  const [team, setTeam] = useState(member?.team ?? teams[0]?.name ?? "");
  const [status, setStatus] = useState<MemberStatus>(member?.status ?? "Active");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const inviteOnly = !member && sendInvite;
  const taken = (e: string) =>
    members.some((m) => m.id !== member?.id && m.email.toLowerCase() === e) || invitations.some((i) => i.email.toLowerCase() === e);
  const normEmail = email.trim().toLowerCase();
  const errors = {
    // An invitee picks their own name when accepting
    name: !inviteOnly && !name.trim() ? "Enter a name" : undefined,
    email: !EMAIL.test(normEmail) ? "Enter a valid email address" : taken(normEmail) ? "This email is already a member or invited" : undefined,
  };
  const shown = (k: keyof typeof errors) => (submitted ? errors[k] : undefined);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (errors.name || errors.email) return;
    if (member) updateMember(member.id, { name: name.trim(), email: normEmail, role, team, status });
    else if (inviteOnly) invite({ email: normEmail, role, team, invitedBy: ME });
    else addMember({ name: name.trim(), email: normEmail, role, team, status: "Active", projects: 0, joined: today });
    closeDrawer();
  };

  return (
    <form id={FORM_ID} onSubmit={onSubmit} noValidate className="tui-flex tui-flex-col tui-gap-4">
      {!member && (
        <div className="tui-p-3 tui-rounded-lg tui-bg-coal-50 tui-border-1 tui-border-coal-200">
          <Switch
            checked={sendInvite}
            onChange={setSendInvite}
            intent="indigo"
            label={
              <span>
                <Text as="span" size="sm" weight="medium" className="tui-block">Send invitation email</Text>
                <Text as="span" size="xs" color="secondary">They join when they accept. Turn off to add an active member now.</Text>
              </span>
            }
          />
        </div>
      )}
      <FormField label="Email" required htmlFor="member-email" errorText={shown("email")}>
        <Input id="member-email" type="email" autoComplete="off" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@company.com" isInvalid={!!shown("email")} autoFocus maxLength={120} />
      </FormField>
      {!inviteOnly && (
        <FormField label="Full name" required htmlFor="member-name" errorText={shown("name")}>
          <Input id="member-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Elena Esbella" isInvalid={!!shown("name")} maxLength={80} />
        </FormField>
      )}
      <div className="tui-grid tui-grid-cols-1 sm:tui-grid-cols-2 tui-gap-3">
        <FormField label="Role">
          <Dropdown aria-label="Role" value={role} options={roles.map((r) => ({ value: r.name, label: r.name, subtitle: r.description }))} onChange={(v) => v && setRole(v)} />
        </FormField>
        <FormField label="Team">
          <Dropdown aria-label="Team" value={team} options={teams.map((t) => ({ value: t.name, label: t.name }))} onChange={(v) => v && setTeam(v)} />
        </FormField>
      </div>
      {member && (
        <FormField label="Status">
          <Dropdown aria-label="Status" value={status} options={[{ value: "Active", label: "Active" }, { value: "Inactive", label: "Inactive (no access)" }]} onChange={(v) => v && setStatus(v as MemberStatus)} />
        </FormField>
      )}
      {inviteOnly && (
        <FormField label="Personal message" htmlFor="invite-message" helperText="Optional, included in the email">
          <Textarea id="invite-message" rows={3} maxLength={300} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Welcome to the team!" />
        </FormField>
      )}
    </form>
  );
}

/* ------------------------------------------------------------------ Import */

type Row = Omit<Member, "id">;
const template = () => "name,email,role,team\nFarah Khan,farah.khan@company.com,UI/UX Designer,Design\n";

function ImportDrawer({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { importMembers, roles, teams, members, today } = useTeam();
  const validate = (rows: string[][]) => {
    const [header, ...body] = rows;
    const cols = (header ?? []).map((h) => h.trim().toLowerCase());
    const missing = ["name", "email"].filter((k) => !cols.includes(k));
    if (missing.length) return { valid: [], errors: [`Missing column(s): ${missing.join(", ")}`] };
    const seen = new Set(members.map((m) => m.email.toLowerCase()));
    const valid: Row[] = [];
    const errors: string[] = [];
    body.forEach((r, i) => {
      const get = (k: string) => (cols.indexOf(k) >= 0 ? (r[cols.indexOf(k)] ?? "").trim() : "");
      const email = get("email").toLowerCase();
      const role = get("role") || "Viewer";
      const team = get("team") || teams[0]?.name || "";
      const problems = [
        !get("name") && "name is empty",
        !EMAIL.test(email) && "email is not valid",
        seen.has(email) && "email already exists",
        !roles.some((x) => x.name === role) && `unknown role "${role}"`,
        !teams.some((x) => x.name === team) && `unknown team "${team}"`,
      ].filter(Boolean);
      if (problems.length) return void errors.push(`Row ${i + 2}: ${problems.join("; ")}`);
      seen.add(email);
      valid.push({ name: get("name").slice(0, 80), email, role, team, projects: 0, status: "Active", joined: today });
    });
    return { valid, errors };
  };
  return (
    <CsvImportDrawer
      isOpen={isOpen}
      onClose={onClose}
      title="Import members"
      noun="members"
      hint="Columns: name, email, role, team. Role and team must match existing ones."
      templateName="members-template.csv"
      template={template}
      validate={validate}
      onImport={importMembers}
    />
  );
}

/* ------------------------------------------------------------------ Create team */

const teamIcons = ["groups", "code", "palette", "campaign", "support_agent", "cloud", "science", "insights"];

function TeamFormDrawer({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  return (
    <ResponsiveDrawer
      isOpen={isOpen}
      onClose={onClose}
      title="Create team"
      subtitle="Group members to filter and assign work"
      width="520px"
      footer={
        <>
          <Button variant="outline" size="md" onClick={onClose}>Cancel</Button>
          <Button intent="indigo" size="md" type="submit" form="team-form">Create team</Button>
        </>
      }
    >
      {isOpen && <TeamForm onDone={onClose} />}
    </ResponsiveDrawer>
  );
}

function TeamForm({ onDone }: { onDone: () => void }) {
  const { addTeam, teams, members } = useTeam();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState(teamIcons[0]);
  const [lead, setLead] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const n = name.trim();
  const error = !n ? "Enter a team name" : teams.some((t) => t.name.toLowerCase() === n.toLowerCase()) ? "A team with this name already exists" : undefined;
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (error) return;
    addTeam({ name: n, description: description.trim(), icon, lead });
    onDone();
  };
  return (
    <form id="team-form" onSubmit={onSubmit} noValidate className="tui-flex tui-flex-col tui-gap-4">
      <div className="tui-grid tui-grid-cols-1 sm:tui-grid-cols-3 tui-gap-3">
        <div className="sm:tui-col-span-2">
          <FormField label="Team name" required htmlFor="team-name" errorText={submitted ? error : undefined}>
            <Input id="team-name" value={name} onChange={(e) => setName(e.target.value)} isInvalid={submitted && !!error} autoFocus maxLength={40} placeholder="e.g. Data" />
          </FormField>
        </div>
        <FormField label="Icon">
          <Dropdown aria-label="Icon" value={icon} leadingIcon={<Icon name={icon} size="sm" />} options={teamIcons.map((i) => ({ value: i, label: i.replace(/_/g, " "), titlePrefixIcon: <Icon name={i} size="sm" /> }))} onChange={(v) => v && setIcon(v)} />
        </FormField>
      </div>
      <FormField label="Description" htmlFor="team-desc">
        <Input id="team-desc" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={100} placeholder="What does this team do?" />
      </FormField>
      <FormField label="Team lead">
        <Dropdown aria-label="Team lead" autocomplete placeholder="Choose a member" value={lead || null} options={members.filter((m) => m.status === "Active").map((m) => ({ value: m.name, label: m.name, subtitle: m.role }))} onChange={(v) => setLead(v ?? "")} clearable />
      </FormField>
    </form>
  );
}

/* ------------------------------------------------------------------ Edit role */

function RoleDrawer() {
  const { drawer, closeDrawer, roles } = useTeam();
  const role = drawer?.type === "role" ? roles.find((r) => r.id === drawer.id) : undefined;
  return (
    <ResponsiveDrawer
      isOpen={!!role}
      onClose={closeDrawer}
      title={role ? `Edit ${role.name}` : "Edit role"}
      subtitle={role?.description}
      width="520px"
      footer={
        <>
          <Button variant="outline" size="md" onClick={closeDrawer}>Cancel</Button>
          <Button intent="indigo" size="md" type="submit" form="role-form" disabled={role?.id === "admin"}>Save permissions</Button>
        </>
      }
    >
      {role && <RoleForm key={role.id} roleId={role.id} initial={role.permissions} />}
    </ResponsiveDrawer>
  );
}

function RoleForm({ roleId, initial }: { roleId: string; initial: PermissionId[] }) {
  const { setRolePermissions, closeDrawer } = useTeam();
  const [perms, setPerms] = useState<PermissionId[]>(initial);
  const locked = roleId === "admin";
  const groups = [...new Set(permissions.map((p) => p.group))];
  return (
    <form
      id="role-form"
      onSubmit={(e) => { e.preventDefault(); if (!locked) setRolePermissions(roleId, perms); closeDrawer(); }}
      className="tui-flex tui-flex-col tui-gap-5"
    >
      {locked && (
        <div className="tui-flex tui-items-start tui-gap-2 tui-p-3 tui-rounded-lg tui-bg-info-50 tui-border-1 tui-border-info-100">
          <Icon name="lock" size="md" className="tui-text-info-600" />
          <Text size="xs">Admins always have every permission so the workspace can&apos;t be locked out.</Text>
        </div>
      )}
      {groups.map((g) => {
        const inGroup = permissions.filter((p) => p.group === g);
        return (
          <CheckboxGroup
            key={g}
            label={g}
            disabled={locked}
            options={inGroup.map((p) => ({ value: p.id, label: p.label }))}
            values={perms.filter((id) => inGroup.some((p) => p.id === id))}
            // Replace this group's permissions, keep the others
            onChange={(next) => setPerms([...perms.filter((id) => !inGroup.some((p) => p.id === id)), ...next])}
          />
        );
      })}
    </form>
  );
}
