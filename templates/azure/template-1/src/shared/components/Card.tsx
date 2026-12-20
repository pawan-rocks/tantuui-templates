import type { ReactNode } from "react";
import { Box, Text } from "@/shared/ui";
import { InfoTip } from "./InfoTip";

interface CardProps {
  title?: string;
  /** Short explanation shown from an "i" button next to the title */
  info?: string;
  action?: ReactNode;
  /** Background color token (e.g. "white", "coal-50") or any CSS color. Defaults to white. */
  bg?: string;
  className?: string;
  children: ReactNode;
}

export function Card({ title, info, action, bg = "white", className = "", children }: CardProps) {
  return (
    <Box
      as="section"
      p="4"
      rounded="xl"
      bg={bg}
      className={`tui-border-1 tui-border-coal-200 ${className}`}
    >
      {title && (
        <div className="tui-flex tui-flex-wrap tui-items-center tui-justify-between tui-gap-x-3 tui-gap-y-2 tui-mb-3">
          <div className="tui-flex tui-items-center tui-gap-1">
            <Text as="h2" size="md" weight="semibold" className="tui-whitespace-nowrap tui-leading-tight">
              {title}
            </Text>
            {info && <InfoTip label={title} text={info} />}
          </div>
          {action}
        </div>
      )}
      {children}
    </Box>
  );
}
