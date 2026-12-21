import { useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { sideNav, type SideNode } from "../../data/navigation";
import { Icon } from "../common/Icon";

const isHere = (to: string | undefined, current: string) => !!to && to === current;
const hasActive = (n: SideNode, current: string): boolean => isHere(n.to, current) || !!n.children?.some((c) => hasActive(c, current));

function collectOpen(nodes: SideNode[], current: string, path = ""): Record<string, boolean> {
  const out: Record<string, boolean> = {};
  nodes.forEach((n, i) => {
    const key = `${path}/${i}`;
    if (n.children) {
      if (hasActive(n, current)) out[key] = true;
      Object.assign(out, collectOpen(n.children, current, key));
    }
  });
  return out;
}

interface ItemProps { node: SideNode; depth: number; id: string; open: Record<string, boolean>; toggle: (id: string) => void; current: string; onNavigate?: () => void }

function Item({ node, depth, id, open, toggle, current, onNavigate }: ItemProps) {
  const lead = node.icon ? <Icon name={node.icon} size={18} /> : node.emoji ? <span className="sidenav__emoji" aria-hidden="true">{node.emoji}</span> : null;

  if (node.children) {
    const isOpen = !!open[id];
    return (
      <li>
        <button type="button" className={`sidenav__row${hasActive(node, current) ? " has-active" : ""}`} data-depth={depth} aria-expanded={isOpen} aria-controls={`sn${id.replace(/\//g, "-")}`} onClick={() => toggle(id)}>
          {lead}
          <span className="sidenav__label">{node.label}</span>
          <Icon name="chevronDown" size={16} className={`sidenav__chev${isOpen ? " is-open" : ""}`} />
        </button>
        {isOpen && (
          <ul id={`sn${id.replace(/\//g, "-")}`} className="sidenav__sub">
            {node.children.map((c, i) => <Item key={c.label} node={c} depth={depth + 1} id={`${id}/${i}`} open={open} toggle={toggle} current={current} onNavigate={onNavigate} />)}
          </ul>
        )}
      </li>
    );
  }
  const active = isHere(node.to, current);
  return (
    <li>
      <Link to={node.to ?? "/"} className={`sidenav__row${active ? " is-active" : ""}`} data-depth={depth} aria-current={active ? "page" : undefined} onClick={onNavigate}>
        {lead}
        <span className="sidenav__label">{node.label}</span>
      </Link>
    </li>
  );
}

/** Multi-level accordion navigation. Used as the desktop sidebar and inside the mobile menu. */
export function SideNav({ onNavigate }: { onNavigate?: () => void }) {
  const loc = useLocation();
  const current = `${loc.pathname}${loc.search}`;
  const initial = useMemo(() => ({ "/1": true, ...collectOpen(sideNav, current) }), [current]);
  const [open, setOpen] = useState<Record<string, boolean>>(initial);
  const toggle = (id: string) => setOpen((o) => ({ ...o, [id]: !o[id] }));

  return (
    <nav className="sidenav" aria-label="Site navigation">
      <ul className="sidenav__list">
        {sideNav.map((n, i) => <Item key={n.label} node={n} depth={0} id={`/${i}`} open={open} toggle={toggle} current={current} onNavigate={onNavigate} />)}
      </ul>
    </nav>
  );
}
