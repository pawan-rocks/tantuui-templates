import type { ReactNode } from "react";
import { Text } from "@/shared/ui";
import { Icon } from "@/shared/components/Icon";

export type TimelineTone = "default" | "info" | "success" | "warning" | "danger" | "indigo";

export interface TimelineStepperItem {
  /** Stable key */
  id: string;
  /** Material Symbols name shown in the step circle */
  icon: string;
  /** Circle color */
  tone?: TimelineTone;
  /** Short label left of the rail, e.g. "09:20" */
  time?: ReactNode;
  /** Element before the content, e.g. an avatar */
  prefix?: ReactNode;
  /** Main text */
  content: ReactNode;
  /** Right-aligned meta, e.g. "2m ago" */
  meta?: ReactNode;
}

interface TimelineStepperProps {
  items: TimelineStepperItem[];
  /** Accessible name for the list */
  "aria-label"?: string;
}

const toneClass: Record<TimelineTone, string> = {
  default: "tui-bg-coal-200 tui-text-coal-600",
  info: "tui-bg-info-200 tui-text-info-600",
  success: "tui-bg-success-200 tui-text-success-600",
  warning: "tui-bg-warning-200 tui-text-warning-600",
  danger: "tui-bg-danger-200 tui-text-danger-600",
  indigo: "tui-bg-indigo-200 tui-text-indigo-600",
};

/**
 * Vertical activity timeline: icon circles joined by a rail.
 * Read-only (no step state or click handling), rendered as an ordered list.
 */
export function TimelineStepper({ items, "aria-label": ariaLabel }: TimelineStepperProps) {
  return (
    <ol aria-label={ariaLabel} className="tui-flex tui-flex-col tui-m-0 tui-p-0 tui-list-none">
      {items.map((item, i) => {
        const last = i === items.length - 1;
        return (
          <li key={item.id} className="tui-flex tui-items-stretch tui-gap-3">
            {/* Every column's first line sits in a 24px (tui-h-6) box so time, circle, avatar and text share one center line */}
            {item.time !== undefined && (
              <div className="tui-h-5 tui-w-10 tui-shrink-0 tui-flex tui-items-center">
                <Text size="xs" color="secondary" weight="semibold">{item.time}</Text>
              </div>
            )}
            {/* Rail: circle plus connector line down to the next step */}
            <div className="tui-flex tui-flex-col tui-items-center tui-shrink-0">
              <div className="tui-h-5 tui-flex tui-items-center tui-justify-center tui-shrink-0">
                <span
                  className={`tui-w-5 tui-h-5 tui-rounded-full tui-flex tui-items-center tui-justify-center ${toneClass[item.tone ?? "default"]}`}
                >
                  <Icon name={item.icon} size="sm" />
                </span>
              </div>
              {!last && <span aria-hidden="true" className="tui-flex-1 tui-w-0_5 tui-bg-indigo-400" />}
            </div>
            <div className={`tui-flex tui-flex-1 tui-min-w-0 tui-items-start tui-gap-2 ${last ? "" : "tui-pb-4"}`}>
              {item.prefix !== undefined && (
                <div className="tui-h-5 tui-flex tui-items-center tui-shrink-0">{item.prefix}</div>
              )}
              {/* Text xs has a 16px line height; 4px top padding centers its first line in the 24px box. Wrapped lines follow below. */}
              <Text as="div" size="xs" className="tui-flex-1 tui-min-w-0 tui-leading-[20px]">
                {item.content}
              </Text>
              {item.meta !== undefined && (
                <div className="tui-h-5 tui-flex tui-items-center tui-shrink-0">
                  <Text size="2xs" color="secondary" className="tui-whitespace-nowrap">{item.meta}</Text>
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
