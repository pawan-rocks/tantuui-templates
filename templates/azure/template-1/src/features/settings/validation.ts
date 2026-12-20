import type { Settings } from "./data";

/** Keyed "section.field", e.g. "general.workspaceName" */
export type FieldErrors = Record<string, string>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DOMAIN = /^(?!-)[a-z0-9-]{1,63}(?<!-)(\.(?!-)[a-z0-9-]{1,63}(?<!-))+$/i;
const IPV4 = /^((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\/(3[0-2]|[12]?\d))?$/;

const intIn = (v: string, min: number, max: number) => /^\d+$/.test(v) && Number(v) >= min && Number(v) <= max;

function isHttpUrl(v: string) {
  try {
    const u = new URL(v);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

export const DESCRIPTION_MAX = 250;

export function validate(s: Settings): FieldErrors {
  const e: FieldErrors = {};
  const g = s.general;
  if (!g.workspaceName.trim()) e["general.workspaceName"] = "Enter a workspace name";
  else if (g.workspaceName.trim().length > 50) e["general.workspaceName"] = "Use 50 characters or fewer";
  if (g.description.length > DESCRIPTION_MAX) e["general.description"] = `Use ${DESCRIPTION_MAX} characters or fewer`;

  const o = s.organization;
  if (!o.name.trim()) e["organization.name"] = "Enter the organization name";
  if (o.website && !isHttpUrl(o.website)) e["organization.website"] = "Enter a full URL, e.g. https://company.com";
  if (!EMAIL.test(o.billingEmail.trim())) e["organization.billingEmail"] = "Enter a valid email address";
  if (o.phone && !/^\+?[\d\s()-]{7,20}$/.test(o.phone)) e["organization.phone"] = "Enter a valid phone number";

  const domains = s.access.allowedDomains.split(",").map((d) => d.trim()).filter(Boolean);
  const bad = domains.filter((d) => !DOMAIN.test(d));
  if (bad.length) e["access.allowedDomains"] = `Not a valid domain: ${bad.join(", ")}`;

  const p = s.projects;
  if (!/^[A-Z]{2,5}$/.test(p.idPrefix)) e["projects.idPrefix"] = "Use 2–5 capital letters, e.g. PRJ";
  if (!intIn(p.hoursPerDay, 1, 24)) e["projects.hoursPerDay"] = "Enter a whole number from 1 to 24";
  if (!p.workingDays.length) e["projects.workingDays"] = "Choose at least one working day";

  const sec = s.security;
  if (!intIn(sec.passwordMinLength, 8, 64)) e["security.passwordMinLength"] = "Enter a whole number from 8 to 64";
  const ips = sec.ipAllowlist.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const badIps = ips.filter((ip) => !IPV4.test(ip));
  if (badIps.length) e["security.ipAllowlist"] = `Not a valid IPv4 address or range: ${badIps.slice(0, 3).join(", ")}${badIps.length > 3 ? "…" : ""}`;

  return e;
}
