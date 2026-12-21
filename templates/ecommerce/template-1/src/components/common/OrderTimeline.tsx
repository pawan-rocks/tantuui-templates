import type { TimelineStep } from "../../types";
import { Icon } from "./Icon";

/** Vertical timeline. Steps up to and including `current` are done. */
export function OrderTimeline({ steps, current }: { steps: TimelineStep[]; current: number }) {
  return (
    <ol className="timeline">
      {steps.map((s, i) => {
        const state = i < current ? "done" : i === current ? "current" : "todo";
        return (
          <li key={s.label} className={`timeline__step is-${state}`} aria-current={state === "current" ? "step" : undefined}>
            <span className="timeline__dot">{state !== "todo" && <Icon name="check" size={14} />}</span>
            <div>
              <p className="timeline__label">{s.label}</p>
              <p className="timeline__meta">{s.at ?? s.note}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
