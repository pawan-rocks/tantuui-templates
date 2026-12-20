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
    name: "TantuUI-HRMS",
    description: "HR admin workspace with sidebar, header, dashboards and employee management",
    port: 5201,
    stack: ["React 19", "TypeScript", "Vite", "React Router", "TantuUI", "TantuUI Calendar"],
  },
  {
    category: "azure",
    categoryName: "Azure",
    id: "template-1",
    name: "Task Dashboard",
    description: "Task management workspace with kanban, calendar, analytics, documents and team pages",
    port: 5202,
    framework: "next",
    stack: ["Next.js 16", "React 19", "TypeScript", "TantuUI", "TantuUI Calendar", "Highcharts"],
  },
];

export const templatePath = (t: TemplateEntry) => `/${t.category}/${t.id}/`;
export const templateDir = (t: TemplateEntry) => `templates/${t.category}/${t.id}`;
export const downloadName = (t: TemplateEntry) => `${t.category}-${t.id}.zip`;
