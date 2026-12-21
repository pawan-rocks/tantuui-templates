import { Link } from "react-router-dom";
import { Button } from "@tantuui/react";
import { useCountdown } from "./useCountdown";

export function MegaBanner() {
  const { h, m, s } = useCountdown(23 * 3600 + 59 * 60 + 59);
  return (
    <section className="mega-banner" aria-label="Mega sale">
      <div className="mega-banner__copy">
        <span className="mega-banner__tag">Mega Sale</span>
        <h2>Up to 70% OFF</h2>
        <p>On fashion, electronics, home and more. Extra 10% off with <strong>WELCOME10</strong>.</p>
        <div className="countdown countdown--light" role="timer" aria-label={`Sale ends in ${h} hours ${m} minutes ${s} seconds`}>
          <span className="countdown__label">Ends in</span>
          {[h, m, s].map((v, i) => <span key={i} className="countdown__box">{v}</span>)}
        </div>
        <Link to="/deals"><Button size="lg" intent="white">Shop the Sale</Button></Link>
      </div>
      <span className="mega-banner__art" aria-hidden="true">🎁</span>
    </section>
  );
}
