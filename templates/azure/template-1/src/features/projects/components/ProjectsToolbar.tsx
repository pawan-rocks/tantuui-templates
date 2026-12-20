"use client";
import { Button, Text } from "@/shared/ui";
import { Icon } from "@/shared/components/Icon";
import { useProjects } from "../ProjectsContext";

/** Command bar: every action opens a drawer except Refresh. */
export function ProjectsToolbar() {
  const { openDrawer, refresh, refreshedAt } = useProjects();
  return (
    <div
      role="toolbar"
      aria-label="Project actions"
      className="tui-flex tui-flex-wrap tui-items-center tui-gap-2 tui-bg-white tui-border-1 tui-border-coal-200 tui-rounded-xl tui-p-2"
    >
      <Button intent="indigo" size="md" leadingIcon={<Icon name="add" />} aria-haspopup="dialog" onClick={() => openDrawer({ type: "create" })}>
        Create project
      </Button>
      <span className="tui-hidden sm:tui-block tui-w-px tui-h-6 tui-bg-coal-200 tui-mx-1" aria-hidden="true" />
      <Button variant="plain" size="md" leadingIcon={<Icon name="upload" />} aria-haspopup="dialog" onClick={() => openDrawer({ type: "import" })}>
        Import
      </Button>
      <Button variant="plain" size="md" leadingIcon={<Icon name="download" />} aria-haspopup="dialog" onClick={() => openDrawer({ type: "export" })}>
        Export
      </Button>
      <span className="tui-hidden sm:tui-block tui-w-px tui-h-6 tui-bg-coal-200 tui-mx-1" aria-hidden="true" />
      <Button variant="plain" size="md" leadingIcon={<Icon name="tune" />} aria-haspopup="dialog" onClick={() => openDrawer({ type: "views" })}>
        Manage views
      </Button>
      <Button variant="plain" size="md" leadingIcon={<Icon name="refresh" />} onClick={refresh}>
        Refresh
      </Button>
      {refreshedAt && (
        <Text size="xs" weight="medium" className="tui-hidden lg:tui-block tui-ml-auto tui-pr-2 tui-text-rose-700" aria-live="polite">
          Refreshed at {refreshedAt.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
        </Text>
      )}
    </div>
  );
}
