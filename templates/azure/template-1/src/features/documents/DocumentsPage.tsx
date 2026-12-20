"use client";
import { Button } from "@/shared/ui";
import { Header } from "@/shared/layout/Header";
import { Icon } from "@/shared/components/Icon";
import { DocumentsProvider, useDocuments } from "./DocumentsContext";
import { FolderSidebar } from "./components/FolderSidebar";
import { DocumentToolbar, SelectionBar } from "./components/DocumentToolbar";
import { FileTable } from "./components/FileTable";
import { DocumentDialogs } from "./components/DocumentDialogs";

function HeaderActions() {
  const { setDialog, view } = useDocuments();
  return (
    <>
      <span className="tui-hidden sm:tui-inline-flex">
        <Button variant="outline" size="md" leadingIcon={<Icon name="create_new_folder" />} aria-haspopup="dialog" disabled={view === "trash"} onClick={() => setDialog({ type: "new-folder" })}>
          New folder
        </Button>
      </span>
      <Button intent="indigo" size="md" leadingIcon={<Icon name="upload" />} aria-label="Upload" aria-haspopup="dialog" onClick={() => setDialog({ type: "upload" })}>
        <span className="tui-hidden sm:tui-inline">Upload</span>
      </Button>
    </>
  );
}

function Layout() {
  const { notice } = useDocuments();
  return (
    <>
      <main className="tui-flex tui-flex-col md:tui-flex-row md:tui-items-start tui-gap-4 tui-p-4 md:tui-px-6">
        <div className="md:tui-w-64 md:tui-shrink-0 md:tui-sticky" style={{ top: "calc(var(--app-header-h) + var(--tui-spacing-4))" }}>
          <FolderSidebar />
        </div>
        <section aria-label="Files" className="tui-flex-1 tui-min-w-0 tui-flex tui-flex-col tui-gap-4 tui-p-4 tui-bg-white tui-rounded-xl tui-border-1 tui-border-coal-200">
          <DocumentToolbar />
          <SelectionBar />
          <FileTable />
        </section>
      </main>
      <DocumentDialogs />
      <p className="tui-sr-only" aria-live="polite">{notice}</p>
    </>
  );
}

export function DocumentsPage() {
  return (
    <DocumentsProvider>
      <Header title="Documents" subtitle="Store, manage and share project files with your team" searchPlaceholder="Search documents" actions={<HeaderActions />} />
      <Layout />
    </DocumentsProvider>
  );
}
