import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { Text } from "@tantuui/react";
import { Icon } from "../common/Icon";
import { navGroups } from "../../data/data";
import type { NavItem } from "../../types";

function SidebarItem({ item, collapsed, onNavigate }: { item: NavItem; collapsed: boolean; onNavigate?: () => void }) {
  const { pathname } = useLocation();
  const inSection = pathname === item.path || pathname.startsWith(`${item.path}/`);
  const [open, setOpen] = useState(inSection);

  if (!item.children || collapsed) {
    return (
      <NavLink
        to={item.path}
        title={collapsed ? item.label : undefined}
        aria-label={collapsed ? item.label : undefined}
        onClick={onNavigate}
        className={({ isActive }) => `nav-link ${isActive || inSection ? "nav-link--active" : ""}`}
      >
        <Icon name={item.icon} />
        <span className="nav-link__label">{item.label}</span>
      </NavLink>
    );
  }

  const expanded = open || inSection;
  return (
    <div className="nav-item">
      <button
        type="button"
        className={`nav-link ${inSection ? "nav-link--active" : ""}`}
        aria-expanded={expanded}
        onClick={() => setOpen(!expanded)}
      >
        <Icon name={item.icon} />
        <span className="nav-link__label">{item.label}</span>
        <span className={`nav-link__chev ${expanded ? "nav-link__chev--open" : ""}`}><Icon name="chevronRight" size={16} /></span>
      </button>
      {expanded && (
        <div className="nav-sub">
          {item.children.map((c) => (
            <NavLink
              key={c.path}
              to={c.path}
              end
              onClick={onNavigate}
              className={({ isActive }) => `nav-link ${isActive ? "nav-link--active" : ""}`}
            >
              <span className="nav-link__label">{c.label}</span>
            </NavLink>
          ))}
        </div>
      )}
    </div>
  );
}

export function AppSidebar({
  collapsed = false, drawer = false, onNavigate,
}: {
  collapsed?: boolean;
  drawer?: boolean;
  onNavigate?: () => void;
}) {
  return (
    <aside className={`sidebar ${drawer ? "sidebar--drawer" : ""}`} aria-label="Primary">
      <nav className="tui-flex tui-flex-col" aria-label="Main navigation">
        {navGroups.map((group) => (
          <div key={group.title}>
            <div className="nav-group__title">{group.title}</div>
            {group.items.map((item) => (
              <SidebarItem key={item.path} item={item} collapsed={collapsed} onNavigate={onNavigate} />
            ))}
          </div>
        ))}
      </nav>
      <div className="sidebar__footer sidebar__footer-label">
        <Text as="p" size="xs" color="secondary">Demo template. Sample data is local and resets on refresh.</Text>
      </div>
    </aside>
  );
}
