import { Tag, type Intent } from "@/shared/ui";
import { Icon } from "./Icon";

/** Rounded status pill with a small leading icon (dot by default). */
export function StatusTag({ label, intent, icon = "circle" }: { label: string; intent: Intent; icon?: string }) {
  return <Tag label={label} intent={intent} size="sm" borderRadius="full" leadingIcon={<Icon name={icon} size="2xs" />} />;
}
