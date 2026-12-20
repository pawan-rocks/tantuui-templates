"use client";
import { Button, Dropdown, ListGroup, ListItem, Text } from "@/shared/ui";
import { Header } from "@/shared/layout/Header";
import { Icon } from "@/shared/components/Icon";
import { sections, type Settings } from "./data";
import { SettingsProvider, useSettings } from "./SettingsContext";
import { AccessSection, GeneralSection, OrganizationSection, ProjectSection } from "./components/FormSections";
import { IntegrationsSection, NotificationsSection, SecuritySection } from "./components/ToggleSections";
import { AuditSection } from "./components/AuditSection";

function SectionNav() {
  const { section, setSection, dirtySections } = useSettings();
  return (
    <>
      {/* Phones and tablets: a dropdown keeps the form in view */}
      <div className="lg:tui-hidden">
        <Dropdown
          aria-label="Settings section"
          value={section}
          options={sections.map((s) => ({ value: s.id, label: s.label, titlePrefixIcon: <Icon name={s.icon} size="sm" /> }))}
          leadingIcon={<Icon name={sections.find((s) => s.id === section)?.icon ?? "settings"} size="sm" />}
          onChange={(v) => v && setSection(v as typeof section)}
        />
      </div>
      <nav aria-label="Settings sections" className="tui-hidden lg:tui-block">
        <ListGroup size="sm" bordered rounded radiusSize="xl" separators={false} className="tui-bg-white tui-p-2">
          {sections.map((s) => {
            const active = s.id === section;
            const changed = dirtySections.has(s.id as keyof Settings);
            return (
              <ListItem
                key={s.id}
                size="sm"
                divider={false}
                hoverable
                selected={active}
                intent="indigo"
                aria-current={active ? "page" : undefined}
                titlePrefixIcon={<Icon name={s.icon} size="md" className={active ? "tui-text-indigo-600" : "tui-text-coal-600"} />}
                title={<span className={active ? "tui-font-semibold tui-text-indigo-700" : undefined}>{s.label}</span>}
                rightSection={changed ? <span className="tui-w-2 tui-h-2 tui-rounded-full tui-bg-warning-500" title="Unsaved changes" aria-label="Unsaved changes" /> : undefined}
                onClick={() => setSection(s.id)}
              />
            );
          })}
        </ListGroup>
      </nav>
    </>
  );
}

function PanelHeader() {
  const { section, dirty, save, discard, status, errors } = useSettings();
  const meta = sections.find((s) => s.id === section)!;
  const readOnly = section === "audit";
  const errorCount = Object.keys(errors).length;
  return (
    <div
      className="tui-sticky tui-z-raised tui-flex tui-flex-col sm:tui-flex-row sm:tui-items-start tui-justify-between tui-gap-3 tui-p-4 tui-bg-white tui-border-b-1 tui-border-coal-200 tui-rounded-t-xl"
      // Stays under the app header while long sections scroll
      style={{ top: "var(--app-header-h)" }}
    >
      <div className="tui-min-w-0">
        <Text as="h2" size="lg" weight="semibold">{meta.label}{section === "general" ? " Settings" : ""}</Text>
        <Text as="p" size="xs" color="secondary">{meta.description}</Text>
      </div>
      {!readOnly && (
        <div className="tui-flex tui-items-center tui-gap-2 tui-shrink-0">
          <Text size="xs" className={status === "error" ? "tui-text-danger-700" : "tui-text-coal-700"} aria-live="polite">
            {status === "saved" && !dirty ? "All changes saved" : status === "error" ? `Fix ${errorCount} error${errorCount === 1 ? "" : "s"} to save` : dirty ? "Unsaved changes" : ""}
          </Text>
          <Button variant="outline" size="md" disabled={!dirty} onClick={discard}>Discard</Button>
          <Button intent="indigo" size="md" leadingIcon={<Icon name="save" />} disabled={!dirty} onClick={save}>Save changes</Button>
        </div>
      )}
    </div>
  );
}

function Panel() {
  const { section } = useSettings();
  return (
    <section aria-label="Settings" className="tui-min-w-0 tui-bg-white tui-border-1 tui-border-coal-200 tui-rounded-xl">
      <PanelHeader />
      <div className="tui-p-4">
        {section === "general" && <GeneralSection />}
        {section === "organization" && <OrganizationSection />}
        {section === "access" && <AccessSection />}
        {section === "projects" && <ProjectSection />}
        {section === "integrations" && <IntegrationsSection />}
        {section === "notifications" && <NotificationsSection />}
        {section === "security" && <SecuritySection />}
        {section === "audit" && <AuditSection />}
      </div>
    </section>
  );
}

export function SettingsPage() {
  return (
    <SettingsProvider>
      <Header title="Settings" subtitle="Manage your workspace, security and application preferences" searchPlaceholder="Search settings" />
      <main className="tui-flex tui-flex-col lg:tui-flex-row lg:tui-items-start tui-gap-4 tui-p-4 md:tui-px-6">
        <div className="lg:tui-w-60 lg:tui-shrink-0 lg:tui-sticky" style={{ top: "calc(var(--app-header-h) + var(--tui-spacing-4))" }}>
          <SectionNav />
        </div>
        <div className="tui-flex-1 tui-min-w-0">
          <Panel />
        </div>
      </main>
    </SettingsProvider>
  );
}
