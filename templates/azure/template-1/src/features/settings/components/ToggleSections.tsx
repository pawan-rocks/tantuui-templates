"use client";
import { Checkbox, Dropdown, FormField, Input, Switch, Tag, Text, Textarea } from "@/shared/ui";
import { Icon } from "@/shared/components/Icon";
import { ResponsiveTable } from "@/shared/components/ResponsiveTable";
import { CheckboxGroup } from "@/shared/components/CheckboxGroup";
import { channels, integrations, notificationEvents, options, type ChannelId, type EventId, type Settings } from "../data";
import { useSettings } from "../SettingsContext";
import { Grid, Group, SwitchRow, useFieldError } from "./FormSections";

/* ------------------------------------------------------------------ Integrations */

export function IntegrationsSection() {
  const { draft, update } = useSettings();
  const connected = integrations.filter((i) => draft.integrations[i.id]).length;
  return (
    <Group title={`${connected} of ${integrations.length} connected`} description="Changes take effect when you save.">
      <ul className="tui-grid tui-grid-cols-1 md:tui-grid-cols-2 tui-gap-3">
        {integrations.map((i) => {
          const on = draft.integrations[i.id];
          return (
            <li key={i.id} className="tui-flex tui-items-center tui-gap-3 tui-p-4 tui-rounded-xl tui-border-1 tui-border-coal-200">
              <span className="tui-w-10 tui-h-10 tui-shrink-0 tui-rounded-lg tui-bg-indigo-50 tui-text-indigo-600 tui-flex tui-items-center tui-justify-center" aria-hidden="true">
                <Icon name={i.icon} size="xl" />
              </span>
              <div className="tui-flex-1 tui-min-w-0">
                <div className="tui-flex tui-items-center tui-gap-2">
                  <Text as="span" size="sm" weight="semibold">{i.name}</Text>
                  {on && <Tag label="Connected" intent="success" size="xs" />}
                </div>
                <Text as="div" size="xs" color="secondary">{i.description}</Text>
              </div>
              <Switch checked={on} onChange={(v) => update("integrations", { [i.id]: v })} intent="indigo" aria-label={`${on ? "Disconnect" : "Connect"} ${i.name}`} />
            </li>
          );
        })}
      </ul>
    </Group>
  );
}

/* ------------------------------------------------------------------ Notifications */

type EventRow = { id: EventId; label: string };
const eventRows: EventRow[] = notificationEvents.map((e) => ({ ...e }));

export function NotificationsSection() {
  const { draft, update } = useSettings();
  const n = draft.notifications;
  const toggle = (ev: EventId, ch: ChannelId, on: boolean) =>
    update("notifications", {
      matrix: { ...n.matrix, [ev]: channels.map((c) => c.id).filter((c) => (c === ch ? on : n.matrix[ev].includes(c))) },
    });
  return (
    <>
      <Group title="Events" description="Workspace defaults. Members can turn channels off for themselves.">
        <ResponsiveTable
          columns={[
            { key: "label", title: "Event", minWidth: "200px", render: (_, ev: EventRow) => <Text size="sm">{ev.label}</Text> },
            ...channels.map((c) => ({
              key: c.id,
              title: c.label,
              align: "center" as const,
              render: (_: unknown, ev: EventRow) => (
                <div className="tui-flex tui-justify-center">
                  <Checkbox aria-label={`${ev.label} by ${c.label}`} checked={n.matrix[ev.id].includes(c.id)} onChange={(e) => toggle(ev.id, c.id, e.target.checked)} />
                </div>
              ),
            })),
          ]}
          dataSource={eventRows}
          rowKey="id"
          size="sm"
          noun="events"
          renderCard={(ev) => (
            <CheckboxGroup
              label={ev.label}
              layout="inline"
              options={channels.map((c) => ({ value: c.id, label: c.label }))}
              values={n.matrix[ev.id]}
              onChange={(chs) => update("notifications", { matrix: { ...n.matrix, [ev.id]: chs } })}
            />
          )}
        />
      </Group>
      <Group title="Delivery">
        <Grid>
          <FormField label="Email digest" helperText="Bundles email notifications into one message">
            <Dropdown aria-label="Email digest" value={n.digest} options={options.digest} onChange={(v) => v && update("notifications", { digest: v as Settings["notifications"]["digest"] })} />
          </FormField>
        </Grid>
        <SwitchRow title="Quiet weekends" description="Hold push and email notifications from Saturday to Monday morning." checked={n.weekendQuiet} onChange={(v) => update("notifications", { weekendQuiet: v })} />
      </Group>
    </>
  );
}

/* ------------------------------------------------------------------ Security */

export function SecuritySection() {
  const { draft, update } = useSettings();
  const err = useFieldError();
  const s = draft.security;
  const set = (patch: Partial<Settings["security"]>) => update("security", patch);
  return (
    <>
      <Group title="Sign-in">
        <SwitchRow title="Require two-step verification" description="Everyone must set up an authenticator app or security key." checked={s.require2fa} onChange={(v) => set({ require2fa: v })} />
        <SwitchRow title="Single sign-on (SSO)" description="Members sign in with your identity provider." checked={s.sso} onChange={(v) => set({ sso: v })} />
        {s.sso && (
          <Grid>
            <FormField label="Identity provider">
              <Dropdown aria-label="Identity provider" value={s.ssoProvider} options={options.ssoProvider} onChange={(v) => v && set({ ssoProvider: v })} />
            </FormField>
          </Grid>
        )}
      </Group>
      <Group title="Passwords and sessions">
        <Grid>
          <FormField label="Minimum password length" htmlFor="pw-len" errorText={err("security.passwordMinLength")} helperText="8 to 64 characters">
            <Input id="pw-len" type="number" min={8} max={64} step={1} value={s.passwordMinLength} onChange={(e) => set({ passwordMinLength: e.target.value })} isInvalid={!!err("security.passwordMinLength")} />
          </FormField>
          <FormField label="Password expiry">
            <Dropdown aria-label="Password expiry" value={s.passwordExpiry} options={options.passwordExpiry} onChange={(v) => v && set({ passwordExpiry: v })} />
          </FormField>
          <FormField label="Sign out idle sessions after">
            <Dropdown aria-label="Sign out idle sessions after" value={s.sessionTimeout} options={options.sessionTimeout} onChange={(v) => v && set({ sessionTimeout: v })} />
          </FormField>
        </Grid>
      </Group>
      <Group title="Network">
        <FormField label="IP allowlist" htmlFor="ips" errorText={err("security.ipAllowlist")} helperText="One IPv4 address or CIDR range per line, e.g. 103.21.58.0/24. Leave empty to allow any network.">
          <Textarea id="ips" rows={4} value={s.ipAllowlist} onChange={(e) => set({ ipAllowlist: e.target.value })} isInvalid={!!err("security.ipAllowlist")} placeholder={"103.21.58.0/24\n49.37.112.9"} />
        </FormField>
      </Group>
    </>
  );
}
