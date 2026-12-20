import { ModePicker, PalettePicker } from "../../components/common/ThemeControls";
import { useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { Button, FormField, Input, Switch, Text } from "@tantuui/react";
import { Select } from "../../components/common/Select";
import { PageHeader } from "../../components/common/PageHeader";
import { RouteTabs } from "../../components/common/Tabs";
import { EmployeeAvatar } from "../../components/common/People";
import { currentUser } from "../../data/data";
import { useDemoData } from "../../app/providers/DemoData";

export function SettingsLayout() {
  return (
    <div className="tui-flex tui-flex-col tui-gap-5 tui-w-full">
      <PageHeader title="Settings" description="Preferences are kept in this browser session only." />
      <RouteTabs
        label="Settings sections"
        items={[
          { to: "/settings/general", label: "General" },
          { to: "/settings/profile", label: "Profile" },
          { to: "/settings/appearance", label: "Appearance" },
          { to: "/settings/notifications", label: "Notifications" },
        ]}
      />
      <Outlet />
    </div>
  );
}

export const SettingsIndex = () => <Navigate to="/settings/general" replace />;

function SaveBar({ onSave, saved }: { onSave: () => void; saved: boolean }) {
  return (
    <div className="settings-actions">
      <Button intent="primary" onClick={onSave}>Save changes</Button>
      {saved && <span className="save-note" role="status">Saved (demo)</span>}
    </div>
  );
}

export function GeneralSettingsPage() {
  const { settings, setSettings } = useDemoData();
  const [draft, setDraft] = useState(settings);
  const [saved, setSaved] = useState(false);
  const change = (patch: Partial<typeof draft>) => { setDraft({ ...draft, ...patch }); setSaved(false); };
  return (
    <section className="card">
      <div className="tui-p-5">
        <div className="tui-grid tui-grid-cols-1 md:tui-grid-cols-2 tui-gap-4">
          <FormField label="Workspace name" htmlFor="s-ws"><Input intent="primary" id="s-ws" value={draft.workspaceName} onChange={(e) => change({ workspaceName: e.target.value })} /></FormField>
          <FormField label="Language" htmlFor="s-loc">
            <Select id="s-loc" value={draft.locale} onChange={(e) => change({ locale: e.target.value })}>
              {["English (India)", "Hindi", "Marathi", "Tamil"].map((l) => <option key={l}>{l}</option>)}
            </Select>
          </FormField>
          <FormField label="Time zone" htmlFor="s-tz">
            <Select id="s-tz" value={draft.timezone} onChange={(e) => change({ timezone: e.target.value })}>
              {["Asia/Kolkata", "Asia/Dubai", "Asia/Singapore"].map((l) => <option key={l}>{l}</option>)}
            </Select>
          </FormField>
          <FormField label="Date format" htmlFor="s-df">
            <Select id="s-df" value={draft.dateFormat} onChange={(e) => change({ dateFormat: e.target.value })}>
              {["DD MMM YYYY", "MM/DD/YYYY", "YYYY-MM-DD"].map((l) => <option key={l}>{l}</option>)}
            </Select>
          </FormField>
        </div>
      </div>
      <SaveBar saved={saved} onSave={() => { setSettings(draft); setSaved(true); }} />
    </section>
  );
}

export function ProfileSettingsPage() {
  const [name, setName] = useState(currentUser.name);
  const [email, setEmail] = useState(currentUser.email);
  const [saved, setSaved] = useState(false);
  return (
    <section className="card">
      <div className="tui-p-5 tui-flex tui-flex-col">
        <div className="person"><EmployeeAvatar name={name} size="xl" /><div className="person__text"><span className="person__name">{name}</span><span className="person__sub">{currentUser.role}</span></div></div>
        <div className="tui-grid tui-grid-cols-1 md:tui-grid-cols-2 tui-gap-4">
          <FormField label="Full name" htmlFor="p-name"><Input intent="primary" id="p-name" value={name} onChange={(e) => { setName(e.target.value); setSaved(false); }} /></FormField>
          <FormField label="Email" htmlFor="p-email"><Input intent="primary" id="p-email" type="email" value={email} onChange={(e) => { setEmail(e.target.value); setSaved(false); }} /></FormField>
          <FormField label="Role" htmlFor="p-role"><Input intent="primary" id="p-role" value={currentUser.role} disabled /></FormField>
          <FormField label="Employee ID" htmlFor="p-eid"><Input intent="primary" id="p-eid" value={currentUser.employeeId} disabled /></FormField>
        </div>
      </div>
      <SaveBar saved={saved} onSave={() => setSaved(true)} />
    </section>
  );
}

export function AppearanceSettingsPage() {
  const { settings, setSettings } = useDemoData();
  return (
    <section className="card">
      <div className="settings-row">
        <div className="tui-flex tui-flex-col">
          <Text as="span" weight="medium">Density</Text>
          <Text as="span" size="sm" color="secondary">Compact tables fit more rows on screen.</Text>
        </div>
        <Select aria-label="Density" value={settings.density} onChange={(e) => setSettings({ ...settings, density: e.target.value as typeof settings.density })}>
          <option>Comfortable</option>
          <option>Compact</option>
        </Select>
      </div>
      <div className="settings-row">
        <div className="tui-flex tui-flex-col">
          <Text as="span" weight="medium">Theme</Text>
          <Text as="span" size="sm" color="secondary">Light, dark, or follow your device setting.</Text>
        </div>
        <ModePicker />
      </div>
      <div className="settings-row">
        <div className="tui-flex tui-flex-col">
          <Text as="span" weight="medium">Colour theme</Text>
          <Text as="span" size="sm" color="secondary">Four TantuUI colours used for actions, navigation, inputs, tables and charts. Status colours stay the same.</Text>
        </div>
        <PalettePicker />
      </div>
    </section>
  );
}

export function NotificationSettingsPage() {
  const { settings, setSettings } = useDemoData();
  const [saved, setSaved] = useState(false);
  const toggle = (id: string, enabled: boolean) => {
    setSettings({ ...settings, notifications: settings.notifications.map((n) => (n.id === id ? { ...n, enabled } : n)) });
    setSaved(true);
  };
  return (
    <section className="card">
      {settings.notifications.map((n) => (
        <div key={n.id} className="settings-row">
          <div className="tui-flex tui-flex-col">
            <Text as="span" weight="medium">{n.label}</Text>
            <Text as="span" size="sm" color="secondary">{n.description}</Text>
          </div>
          <Switch checked={n.enabled} onChange={(v) => toggle(n.id, v)} aria-label={n.label} intent="primary" />
        </div>
      ))}
      {saved && <div className="settings-actions"><span className="save-note" role="status">Preferences updated (demo)</span></div>}
    </section>
  );
}
