import { NavLink } from "react-router-dom";
import { accountNav } from "../../data/navigation";
import { Icon } from "../common/Icon";

/** Vertical list on desktop, horizontally scrolling chips on mobile (CSS). */
export function AccountSidebar() {
  return (
    <nav className="sidebar" aria-label="My account">
      <div className="sidebar__user">
        <span className="avatar avatar--sm" aria-hidden="true">PK</span>
        <div><strong>Pawan Kumar</strong><small>pawan@example.com</small></div>
      </div>
      <p className="sidebar__title">My Account</p>
      <ul>
        {accountNav.map((n) => (
          <li key={n.to}>
            <NavLink to={n.to} end={n.to === "/account/orders"} className="sidebar__link">
              <Icon name={n.icon} size={18} /><span>{n.label}</span>
            </NavLink>
          </li>
        ))}
        <li>
          <NavLink to="/login" className="sidebar__link"><Icon name="logout" size={18} /><span>Logout</span></NavLink>
        </li>
      </ul>
    </nav>
  );
}
