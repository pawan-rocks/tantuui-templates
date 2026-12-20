import { useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button, Input, Popover, Text } from "@tantuui/react";
import { Select } from "../common/Select";
import { Icon } from "../common/Icon";
import { ThemeMenu } from "../common/ThemeControls";
import { EmployeeAvatar } from "../common/People";
import { DetailDrawer, Dialog } from "../common/Overlays";
import { EmptyState } from "../common/States";
import { currentUser, navGroups, workspaces } from "../../data/data";
import { useDemoData } from "../../app/providers/DemoData";
import { formatDateTime, fullName } from "../../lib/format";
import { useDebounced } from "../../lib/hooks";

function GlobalSearch() {
  const { employees } = useDemoData();
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [focused, setFocused] = useState(false);
  const query = useDebounced(q.trim().toLowerCase(), 100);

  const results = useMemo(() => {
    if (!query) return { pages: [], people: [] };
    const pages = navGroups
      .flatMap((g) => g.items.flatMap((i) => [{ label: i.label, path: i.path }, ...(i.children ?? [])]))
      .filter((p, idx, all) => p.label.toLowerCase().includes(query) && all.findIndex((x) => x.path === p.path) === idx)
      .slice(0, 5);
    const people = employees
      .filter((e) => `${fullName(e)} ${e.id} ${e.designation}`.toLowerCase().includes(query))
      .slice(0, 5);
    return { pages, people };
  }, [query, employees]);

  const go = (path: string) => {
    setQ("");
    setFocused(false);
    navigate(path);
  };
  const empty = !!query && results.pages.length === 0 && results.people.length === 0;

  return (
    <div className="global-search" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false); }}>
      <Input intent="primary"
        type="search"
        value={q}
        onChange={(e) => { setQ(e.target.value); setFocused(true); }}
        onFocus={() => setFocused(true)}
        placeholder="Search people, pages..."
        aria-label="Search people and pages"
        leadingIcon={<Icon name="search" size={16} />}
        variant="soft"
        size="md"
      />
      {focused && query && (
        <div className="search-results" role="listbox" aria-label="Search results">
          {results.pages.length > 0 && <div className="search-results__group">Pages</div>}
          {results.pages.map((p) => (
            <button key={p.path} type="button" className="search-results__item" onClick={() => go(p.path)}>
              <Icon name="arrowRight" size={16} /> {p.label}
            </button>
          ))}
          {results.people.length > 0 && <div className="search-results__group">People</div>}
          {results.people.map((e) => (
            <button key={e.id} type="button" className="search-results__item" onClick={() => go(`/employees/${e.id}`)}>
              <EmployeeAvatar name={fullName(e)} size="sm" /> {fullName(e)}
              <Text as="span" size="xs" color="secondary">{e.designation}</Text>
            </button>
          ))}
          {empty && <EmptyState title="No matches" description={`Nothing found for "${q}".`} />}
        </div>
      )}
    </div>
  );
}

function UserMenu() {
  const ref = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  return (
    <>
      <button ref={ref} type="button" className="user-btn" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        <EmployeeAvatar name={currentUser.name} size="md" />
        <span className="user-btn__text person__text">
          <span className="person__name">{currentUser.name}</span>
          <span className="person__sub">{currentUser.role}</span>
        </span>
        <Icon name="chevronDown" size={16} />
      </button>
      <Popover triggerRef={ref} isOpen={open} onClose={() => setOpen(false)} placement="bottom-end">
        <div className="menu-panel" role="menu">
          <div className="menu-panel__head">
            <Text as="p" weight="semibold">{currentUser.name}</Text>
            <Text as="p" size="xs" color="secondary">{currentUser.email}</Text>
          </div>
          <Link to={`/employees/${currentUser.employeeId}`} className="menu-item" role="menuitem" onClick={() => setOpen(false)}>
            <Icon name="user" size={16} /> My profile
          </Link>
          <Link to="/settings/profile" className="menu-item" role="menuitem" onClick={() => setOpen(false)}>
            <Icon name="settings" size={16} /> Settings
          </Link>
          <button type="button" className="menu-item menu-item--danger" role="menuitem" onClick={() => setOpen(false)}>
            <Icon name="logout" size={16} /> Sign out (demo)
          </button>
        </div>
      </Popover>
    </>
  );
}

/** Icon link back to the master catalog, with a hover/focus tip on the TantuUI Popover. Only shown under the master app (/<category>/<id>/). */
function BackToCatalog() {
  const ref = useRef<HTMLAnchorElement>(null);
  const [tip, setTip] = useState(false);
  const category = import.meta.env.BASE_URL.split("/").filter(Boolean)[0];
  if (!category) return null;
  return (
    <>
      {/* Plain anchor: the master is a different app, so this is a full page load. */}
      <a
        ref={ref}
        href={`/${category}`}
        className="icon-btn"
        aria-label="Back to templates"
        onMouseEnter={() => setTip(true)}
        onMouseLeave={() => setTip(false)}
        onFocus={() => setTip(true)}
        onBlur={() => setTip(false)}
      >
        <Icon name="chevronLeft" />
      </a>
      <Popover triggerRef={ref} isOpen={tip} placement="bottom-start" offset={6} closeOnOutsideClick={false} closeOnEscape={false}>
        <Text as="span" size="xs" weight="medium" color="white" className="tip-popover">Back to templates</Text>
      </Popover>
    </>
  );
}

export function AppHeader({
  showMenuButton, onMenu, onToggleSidebar, canCollapse,
}: {
  showMenuButton: boolean;
  onMenu: () => void;
  onToggleSidebar: () => void;
  canCollapse: boolean;
}) {
  const { notifications, markAllNotificationsRead } = useDemoData();
  const navigate = useNavigate();
  const [workspace, setWorkspace] = useState(workspaces[0].id);
  const [helpOpen, setHelpOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <header className="app-header">
      <BackToCatalog />
      {showMenuButton ? (
        <button type="button" className="icon-btn" aria-label="Open navigation" onClick={onMenu}><Icon name="menu" /></button>
      ) : canCollapse ? (
        <button type="button" className="icon-btn" aria-label="Toggle sidebar" onClick={onToggleSidebar}><Icon name="panel" /></button>
      ) : null}
      <Link to="/dashboard" className="brand" aria-label="TantuUI-HRMS home">
        <span className="brand__mark"><Icon name="people" size={18} /></span>
        <span className="brand__text">TantuUI-HRMS</span>
      </Link>
      <div className="app-header__ws">
        <Select value={workspace} onChange={(e) => setWorkspace(e.target.value)} aria-label="Workspace" size="md" variant="soft">
          {workspaces.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
        </Select>
      </div>
      <GlobalSearch />
      <div className="app-header__spacer" />
      <div className="app-header__actions">
        <ThemeMenu />
        <button type="button" className="icon-btn" aria-label="Help" onClick={() => setHelpOpen(true)}><Icon name="help" /></button>
        <button type="button" className="icon-btn" aria-label={`Notifications, ${unread} unread`} onClick={() => setNotifOpen(true)}>
          <Icon name="bell" />
          {unread > 0 && <span className="icon-btn__dot">{unread}</span>}
        </button>
        <UserMenu />
      </div>

      <DetailDrawer
        isOpen={notifOpen}
        onClose={() => setNotifOpen(false)}
        title="Notifications"
        subtitle={`${unread} unread`}
        footer={<Button variant="outline" intent="default" onClick={markAllNotificationsRead} disabled={unread === 0}>Mark all as read</Button>}
      >
        {notifications.length === 0 ? (
          <EmptyState title="You're all caught up" icon="bell" />
        ) : (
          <div className="list list--bare">
            {notifications.map((n) => (
              <button
                key={n.id}
                type="button"
                className="list__item list__item--link"
                onClick={() => { setNotifOpen(false); if (n.to) navigate(n.to); }}
              >
                <div className="list__main">
                  <Text as="span" weight={n.read ? "normal" : "semibold"}>{n.title}</Text>
                  <Text as="span" size="sm" color="secondary">{n.body}</Text>
                  <Text as="span" size="xs" color="secondary">{formatDateTime(n.time)}</Text>
                </div>
                {!n.read && <span className="sr-only">Unread</span>}
              </button>
            ))}
          </div>
        )}
      </DetailDrawer>

      <Dialog isOpen={helpOpen} onClose={() => setHelpOpen(false)} title="Help" size="sm" footer={<Button onClick={() => setHelpOpen(false)}>Close</Button>}>
        <Text as="p" size="sm">TantuUI-HRMS is a frontend-only HRMS template. Everything you change is kept in memory and resets when you refresh the page.</Text>
        <Text as="p" size="sm" color="secondary">Use the search box to jump to people and pages.</Text>
      </Dialog>
    </header>
  );
}
