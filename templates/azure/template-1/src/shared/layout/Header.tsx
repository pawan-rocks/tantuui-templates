"use client";

import type { ReactNode } from "react";
import { Input, Text } from "@/shared/ui";
import { Icon } from "@/shared/components/Icon";
import { Avatar } from "@/shared/components/Avatar";
import { MenuButton } from "./MenuButton";

interface HeaderProps {
  title: string;
  subtitle: ReactNode;
  searchPlaceholder?: string;
  /** Page-specific buttons, rendered before the notification icon. */
  actions?: ReactNode;
}

export function Header({ title, subtitle, searchPlaceholder = "Search", actions }: HeaderProps) {
  return (
    <header
      className="tui-sticky tui-top-0 tui-z-sticky tui-flex tui-items-center tui-justify-between tui-gap-3 md:tui-gap-4 tui-px-4 md:tui-px-6 tui-bg-white tui-border-b-1 tui-border-coal-200"
      // Fixed height so sticky panels below can offset by --app-header-h.
      style={{ height: "var(--app-header-h)" }}
    >
      <div className="tui-flex tui-items-center tui-gap-2 tui-min-w-0">
        <MenuButton />
        <div className="tui-min-w-0">
          <Text as="h1" size="xl" weight="bold" className="tui-truncate">{title}</Text>
          <Text as="p" size="xs" color="secondary" className="tui-hidden sm:tui-block tui-truncate">
            {subtitle}
          </Text>
        </div>
      </div>
      <div className="tui-flex tui-items-center tui-gap-3 tui-shrink-0">
        <div className="tui-hidden md:tui-block tui-w-[280px]">
          <Input
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            leadingIcon={<Icon name="search" size="sm" />}
          />
        </div>
        {actions}
        <Icon name="notifications" size="xl" className="tui-text-coal-600" />
        <Avatar initials="AJ" label="Aarav Joshi" size="md" />
      </div>
    </header>
  );
}
