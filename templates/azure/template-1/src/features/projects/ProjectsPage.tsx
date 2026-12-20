import { Header } from "@/shared/layout/Header";
import { ProjectsProvider } from "./ProjectsContext";
import { ProjectsToolbar } from "./components/ProjectsToolbar";
import { ProjectKpis } from "./components/ProjectKpis";
import { ProjectFilterBar, ProjectTabs } from "./components/ProjectFilters";
import { ProjectList } from "./components/ProjectList";
import { ProjectDrawers } from "./components/ProjectDrawers";
import { ProjectsUrlSync } from "./components/UrlSync";

export function ProjectsPage() {
  return (
    <ProjectsProvider>
      <Header title="Projects" subtitle="Track progress across your projects" searchPlaceholder="Search projects" />
      <main className="tui-flex tui-flex-col tui-gap-4 tui-p-4 md:tui-px-6">
        <ProjectsToolbar />
        <ProjectKpis />
        <section aria-label="Project list" className="tui-flex tui-flex-col tui-gap-4 tui-bg-white tui-border-1 tui-border-coal-200 tui-rounded-xl tui-px-4 tui-pb-4">
          <ProjectTabs />
          <div id="projects-panel" role="tabpanel" aria-label="Filtered projects" className="tui-flex tui-flex-col tui-gap-4">
            <ProjectFilterBar />
            <ProjectList />
          </div>
        </section>
      </main>
      <ProjectDrawers />
      <ProjectsUrlSync />
    </ProjectsProvider>
  );
}
