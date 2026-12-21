import { useState } from "react";
import { Link } from "react-router-dom";
import { Icon } from "../common/Icon";

export function AnnouncementBar() {
  const [open, setOpen] = useState(true);
  if (!open) return null;
  return (
    <div className="announce" role="region" aria-label="Announcement">
      <p>
        <Icon name="truck" size={16} /> Free delivery above ₹999 <span className="announce__dot" aria-hidden="true">•</span>
        <span className="announce__extra"> Use code <strong>WELCOME10</strong> for 10% off your first order. </span>
        <Link to="/offers">Shop offers</Link>
      </p>
      <button type="button" className="announce__close" aria-label="Dismiss announcement" onClick={() => setOpen(false)}><Icon name="close" size={16} /></button>
    </div>
  );
}
