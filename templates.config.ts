/**
 * Registry of every template module.
 * Each template is a self-contained package at templates/<category>/<id>/,
 * served by the master app at /<category>/<id>/ and downloadable as a zip.
 * To add a template: create the folder (copy an existing one) and add an entry here.
 */
export interface TemplateEntry {
  category: string;
  categoryName: string;
  /** URL segment and folder name, e.g. "template-1" */
  id: string;
  name: string;
  description: string;
  /** dev server port (dev only) */
  port: number;
  /** Default "vite". A "next" template is a static-export Next.js app that reads NEXT_BASE_PATH. */
  framework?: "vite" | "next";
  /** Main libraries used by the template, shown as tags on the catalog card. */
  stack: string[];
}

export const MASTER_PORT = 5180;

export const TEMPLATES: TemplateEntry[] = [
  {
    category: "hrms",
    categoryName: "HRMS",
    id: "template-1",
    name: "HR Admin Workspace",
    description: "A complete HR admin workspace with a collapsible sidebar and header, light and dark themes, and an overview dashboard with stats and charts. It covers employees, departments, attendance, time, leave, payroll, recruitment, performance, documents, reports, a shared calendar and settings, with searchable, filterable and paginated tables.",
    port: 5201,
    stack: ["React 19", "TypeScript", "Vite", "React Router", "TantuUI Token (Design System)", "TantuUI React", "TantuUI Calendar", "Responsive Design"],
  },
  {
    category: "azure",
    categoryName: "Azure",
    id: "template-1",
    name: "Task Management Dashboard",
    description: "A task and project management workspace built on Next.js. It includes an overview dashboard, tasks with board and calendar views and task detail pages, projects, analytics charts, messages, documents, team and settings pages, with a responsive sidebar layout.",
    port: 5202,
    framework: "next",
    stack: ["Next.js 16", "React 19", "TypeScript","TantuUI Token (Design System)", "TantuUI React", "TantuUI Calendar", "Highcharts", "Responsive Design"],
  }
];

export const templatePath = (t: TemplateEntry) => `/${t.category}/${t.id}/`;
export const templateDir = (t: TemplateEntry) => `templates/${t.category}/${t.id}`;
export const downloadName = (t: TemplateEntry) => `${t.category}-${t.id}.zip`;
