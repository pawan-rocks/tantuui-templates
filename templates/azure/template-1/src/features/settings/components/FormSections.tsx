"use client";
import { useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { Button, Dropdown, FormField, Input, Switch, Text, Textarea } from "@/shared/ui";
import { Icon } from "@/shared/components/Icon";
import { CheckboxGroup } from "@/shared/components/CheckboxGroup";
import { dateFormatOptions, options, weekdays, type Settings } from "../data";
import { useSettings } from "../SettingsContext";
import { DESCRIPTION_MAX } from "../validation";

/** Error text for "section.field" */
export function useFieldError() {
  const { errors } = useSettings();
  return (key: string) => errors[key];
}

export function Group({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="tui-flex tui-flex-col tui-gap-4 tui-pb-6 tui-mb-6 tui-border-b-1 tui-border-coal-100 last:tui-border-b-0 last:tui-pb-0 last:tui-mb-0">
      <div>
        <Text as="h3" size="sm" weight="semibold">{title}</Text>
        {description && <Text as="p" size="xs" color="secondary">{description}</Text>}
      </div>
      {children}
    </section>
  );
}

export function Grid({ children }: { children: ReactNode }) {
  return <div className="tui-grid tui-grid-cols-1 md:tui-grid-cols-2 tui-gap-4">{children}</div>;
}

/** Switch with a title and helper line, laid out as a settings row. */
export function SwitchRow({ title, description, checked, onChange, disabled }: { title: string; description: string; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <div className="tui-flex tui-items-start tui-justify-between tui-gap-4">
      <div className="tui-min-w-0">
        <Text as="div" size="sm" weight="medium">{title}</Text>
        <Text as="div" size="xs" color="secondary">{description}</Text>
      </div>
      <Switch checked={checked} onChange={onChange} intent="indigo" disabled={disabled} aria-label={title} />
    </div>
  );
}

/* ------------------------------------------------------------------ General */

const MAX_LOGO_BYTES = 500_000;
const LOGO_TYPES = ["image/png", "image/jpeg", "image/webp"];

const slug = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "workspace";

export function GeneralSection() {
  const { draft, update, today } = useSettings();
  const err = useFieldError();
  const g = draft.general;
  const set = (patch: Partial<Settings["general"]>) => update("general", patch);
  const fileRef = useRef<HTMLInputElement>(null);
  const [logoError, setLogoError] = useState<string>();
  const [copied, setCopied] = useState(false);
  const url = `https://${slug(g.workspaceName)}.company.com`;

  const onLogo = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    if (!LOGO_TYPES.includes(f.type)) return setLogoError("Use a PNG, JPG or WebP image");
    if (f.size > MAX_LOGO_BYTES) return setLogoError("Use an image of 500 KB or less");
    setLogoError(undefined);
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === "string" && set({ logo: reader.result });
    reader.readAsDataURL(f);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked (permissions, insecure context): leave the button as is
    }
  };

  return (
    <>
      <Group title="Workspace" description="How the workspace appears to members.">
        <div className="tui-flex tui-flex-col md:tui-flex-row tui-gap-4">
          <div className="tui-flex tui-flex-col tui-gap-2 tui-shrink-0">
            <div className="tui-w-20 tui-h-20 tui-rounded-xl tui-border-1 tui-border-coal-200 tui-bg-info-50 tui-flex tui-items-center tui-justify-center tui-overflow-hidden">
              {g.logo ? (
                // eslint-disable-next-line @next/next/no-img-element -- local data URL preview, nothing to optimize
                <img src={g.logo} alt="Workspace logo" className="tui-w-full tui-h-full" style={{ objectFit: "cover" }} />
              ) : (
                <Icon name="deployed_code" size="2xl" className="tui-text-info-600" />
              )}
            </div>
            <div className="tui-flex tui-gap-2">
              <Button variant="outline" size="sm" leadingIcon={<Icon name="upload" size="sm" />} onClick={() => fileRef.current?.click()}>
                Change logo
              </Button>
              <Button variant="plain" size="sm" intent="danger" disabled={!g.logo} onClick={() => set({ logo: null })}>Remove</Button>
            </div>
            <input ref={fileRef} type="file" accept={LOGO_TYPES.join(",")} className="tui-sr-only" aria-label="Upload workspace logo" onChange={onLogo} />
            <Text size="2xs" color={logoError ? undefined : "secondary"} className={logoError ? "tui-text-danger-700" : undefined} aria-live="polite">
              {logoError ?? "PNG, JPG or WebP, up to 500 KB"}
            </Text>
          </div>
          <div className="tui-flex-1 tui-min-w-0">
            <Grid>
              <FormField label="Workspace name" required htmlFor="ws-name" errorText={err("general.workspaceName")}>
                <Input id="ws-name" value={g.workspaceName} maxLength={50} onChange={(e) => set({ workspaceName: e.target.value })} isInvalid={!!err("general.workspaceName")} />
              </FormField>
              <FormField label="Workspace URL" htmlFor="ws-url" helperText="Based on the workspace name">
                <Input
                  id="ws-url"
                  value={url}
                  readOnly
                  suffix={
                    <button type="button" onClick={copy} aria-label={copied ? "Copied" : "Copy URL"} className="tui-inline-flex tui-items-center tui-p-0 tui-border-0 tui-bg-transparent tui-cursor-pointer tui-text-coal-600">
                      <Icon name={copied ? "check" : "content_copy"} size="sm" />
                    </button>
                  }
                />
              </FormField>
            </Grid>
          </div>
        </div>
        <FormField label="Description" htmlFor="ws-desc" errorText={err("general.description")}>
          <Textarea id="ws-desc" rows={3} value={g.description} maxLength={DESCRIPTION_MAX} onChange={(e) => set({ description: e.target.value })} isInvalid={!!err("general.description")} />
          <Text as="div" size="2xs" color="secondary" className="tui-text-right tui-mt-1" aria-live="polite">
            {g.description.length} / {DESCRIPTION_MAX}
          </Text>
        </FormField>
      </Group>
      <Group title="Regional" description="Defaults for every member. People can override them in their profile.">
        <Grid>
          <FormField label="Default timezone">
            <Dropdown aria-label="Default timezone" autocomplete value={g.timezone} options={options.timezone} onChange={(v) => v && set({ timezone: v })} />
          </FormField>
          <FormField label="Date format">
            <Dropdown aria-label="Date format" value={g.dateFormat} options={dateFormatOptions(today)} onChange={(v) => v && set({ dateFormat: v })} />
          </FormField>
          <FormField label="Language">
            <Dropdown aria-label="Language" value={g.language} options={options.language} onChange={(v) => v && set({ language: v })} />
          </FormField>
          <FormField label="Week starts on">
            <Dropdown aria-label="Week starts on" value={g.weekStart} options={options.weekStart} onChange={(v) => v && set({ weekStart: v as Settings["general"]["weekStart"] })} />
          </FormField>
        </Grid>
      </Group>
    </>
  );
}

/* ------------------------------------------------------------------ Organization */

export function OrganizationSection() {
  const { draft, update } = useSettings();
  const err = useFieldError();
  const o = draft.organization;
  const set = (patch: Partial<Settings["organization"]>) => update("organization", patch);
  const text = (key: keyof Settings["organization"], label: string, props: { required?: boolean; type?: string; placeholder?: string; helper?: string } = {}) => (
    <FormField label={label} required={props.required} htmlFor={`org-${key}`} errorText={err(`organization.${key}`)} helperText={props.helper}>
      <Input id={`org-${key}`} type={props.type ?? "text"} value={o[key]} placeholder={props.placeholder} maxLength={120} onChange={(e) => set({ [key]: e.target.value })} isInvalid={!!err(`organization.${key}`)} />
    </FormField>
  );
  return (
    <>
      <Group title="Company" description="Shown on invoices and in emails sent to members.">
        <Grid>
          {text("name", "Organization name", { required: true })}
          {text("legalName", "Legal name")}
          <FormField label="Industry">
            <Dropdown aria-label="Industry" value={o.industry} options={options.industry} onChange={(v) => v && set({ industry: v })} />
          </FormField>
          <FormField label="Company size">
            <Dropdown aria-label="Company size" value={o.size} options={options.size} onChange={(v) => v && set({ size: v })} />
          </FormField>
          {text("website", "Website", { type: "url", placeholder: "https://company.com" })}
          {text("taxId", "Tax ID / GSTIN", { placeholder: "Optional" })}
        </Grid>
      </Group>
      <Group title="Contact and billing">
        <Grid>
          {text("billingEmail", "Billing email", { required: true, type: "email", helper: "Invoices and payment receipts go here" })}
          {text("phone", "Phone", { type: "tel" })}
          {text("address", "Address")}
          {text("city", "City")}
          <FormField label="Country">
            <Dropdown aria-label="Country" autocomplete value={o.country} options={options.country} onChange={(v) => v && set({ country: v })} />
          </FormField>
        </Grid>
      </Group>
    </>
  );
}

/* ------------------------------------------------------------------ Users & access */

export function AccessSection() {
  const { draft, update } = useSettings();
  const err = useFieldError();
  const a = draft.access;
  const set = (patch: Partial<Settings["access"]>) => update("access", patch);
  return (
    <>
      <Group title="Joining the workspace">
        <Grid>
          <FormField label="Who can invite members">
            <Dropdown aria-label="Who can invite members" value={a.whoCanInvite} options={options.whoCanInvite} onChange={(v) => v && set({ whoCanInvite: v as Settings["access"]["whoCanInvite"] })} />
          </FormField>
          <FormField label="Default role for new members">
            <Dropdown aria-label="Default role for new members" value={a.defaultRole} options={options.role} onChange={(v) => v && set({ defaultRole: v })} />
          </FormField>
          <FormField label="Invitations expire after">
            <Dropdown aria-label="Invitations expire after" value={a.inviteExpiryDays} options={options.inviteExpiry} onChange={(v) => v && set({ inviteExpiryDays: v })} />
          </FormField>
          <FormField label="Allowed email domains" htmlFor="domains" errorText={err("access.allowedDomains")} helperText="Comma-separated. Leave empty to allow any domain.">
            <Input id="domains" value={a.allowedDomains} placeholder="company.com, partner.com" onChange={(e) => set({ allowedDomains: e.target.value })} isInvalid={!!err("access.allowedDomains")} />
          </FormField>
        </Grid>
      </Group>
      <Group title="Approval and guests">
        <SwitchRow title="Require admin approval" description="New members wait for an admin before they get access." checked={a.requireApproval} onChange={(v) => set({ requireApproval: v })} />
        <SwitchRow title="Allow guest access" description="Guests from outside the allowed domains can view projects they're invited to." checked={a.guestAccess} onChange={(v) => set({ guestAccess: v })} />
      </Group>
    </>
  );
}

/* ------------------------------------------------------------------ Projects */

export function ProjectSection() {
  const { draft, update } = useSettings();
  const err = useFieldError();
  const p = draft.projects;
  const set = (patch: Partial<Settings["projects"]>) => update("projects", patch);
  return (
    <>
      <Group title="New projects">
        <Grid>
          <FormField label="Default status">
            <Dropdown aria-label="Default status" value={p.defaultStatus} options={options.projectStatus} onChange={(v) => v && set({ defaultStatus: v })} />
          </FormField>
          <FormField label="Default priority">
            <Dropdown aria-label="Default priority" value={p.defaultPriority} options={options.priority} onChange={(v) => v && set({ defaultPriority: v })} />
          </FormField>
          <FormField label="Project ID prefix" htmlFor="prefix" errorText={err("projects.idPrefix")} helperText={`New projects are numbered ${p.idPrefix || "PRJ"}-101, ${p.idPrefix || "PRJ"}-102…`}>
            <Input id="prefix" value={p.idPrefix} maxLength={5} onChange={(e) => set({ idPrefix: e.target.value.toUpperCase() })} isInvalid={!!err("projects.idPrefix")} />
          </FormField>
          <FormField label="Archive completed projects">
            <Dropdown aria-label="Archive completed projects" value={p.autoArchive} options={options.autoArchive} onChange={(v) => v && set({ autoArchive: v })} />
          </FormField>
        </Grid>
        <SwitchRow title="Require a deadline" description="Projects can't be created without a deadline." checked={p.requireDeadline} onChange={(v) => set({ requireDeadline: v })} />
      </Group>
      <Group title="Work time" description="Used for capacity and utilization in Analytics.">
        <CheckboxGroup
          label="Working days"
          layout="inline"
          required
          options={weekdays.map((d) => ({ value: d, label: d }))}
          values={p.workingDays}
          onChange={(days) => set({ workingDays: days })}
          errorText={err("projects.workingDays")}
        />
        <Grid>
          <FormField label="Working hours per day" htmlFor="hours" errorText={err("projects.hoursPerDay")} helperText={`${p.workingDays.length * (Number(p.hoursPerDay) || 0)} hours a week per person`}>
            <Input id="hours" type="number" min={1} max={24} step={1} value={p.hoursPerDay} onChange={(e) => set({ hoursPerDay: e.target.value })} isInvalid={!!err("projects.hoursPerDay")} />
          </FormField>
        </Grid>
        <SwitchRow title="Allow over-allocation" description="Let people be booked for more hours than their weekly capacity." checked={p.allowOverallocation} onChange={(v) => set({ allowOverallocation: v })} />
      </Group>
    </>
  );
}
