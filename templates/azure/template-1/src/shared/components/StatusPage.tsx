import type { ReactNode } from "react";
import Link from "next/link";
import { Icon } from "@/shared/components/Icon";
import { LinkText, Text } from "@/shared/ui";

interface StatusPageProps {
  icon: string;
  eyebrow: string;
  title: string;
  description: string;
  actions?: ReactNode;
}

/** Centered message page shared by the 404 and "coming soon" screens. */
export function StatusPage({ icon, eyebrow, title, description, actions }: StatusPageProps) {
  return (
    <main className="tui-flex-1 tui-flex tui-items-center tui-justify-center tui-p-6 tui-min-h-[70vh]">
      <div className="tui-flex tui-flex-col tui-items-center tui-gap-3 tui-text-center tui-max-w-md">
        <div className="tui-w-16 tui-h-16 tui-rounded-full tui-bg-indigo-100 tui-text-indigo-600 tui-flex tui-items-center tui-justify-center">
          <Icon name={icon} size="2xl" />
        </div>
        <Text as="div" size="xs" weight="semibold" className="tui-text-indigo-600 tui-uppercase tui-tracking-wide">
          {eyebrow}
        </Text>
        <Text as="h1" size="3xl" weight="bold">{title}</Text>
        <Text as="p" size="sm" color="secondary">{description}</Text>
        <div className="tui-flex tui-items-center tui-gap-4 tui-mt-2">
          {actions ?? (
            <Link href="/" className="tui-no-underline">
              <LinkText as="span" size="sm" weight="semibold">Back to Overview</LinkText>
            </Link>
          )}
        </div>
      </div>
    </main>
  );
}
