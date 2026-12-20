type IconSize = "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl";

interface IconProps {
  /** Material Symbols ligature name, e.g. "home". See fonts.google.com/icons */
  name: string;
  /**
   * Font-size token to match the text beside the icon.
   * Omit to inherit the parent's font size (e.g. inside a Button or nav link).
   */
  size?: IconSize;
  className?: string;
}

export function Icon({ name, size, className = "" }: IconProps) {
  return (
    <span
      className={`material-symbols-outlined ${className}`}
      // Material Symbols hard-codes 24px; override so icons follow the text scale.
      style={{ fontSize: size ? `var(--tui-font-size-${size})` : "" }}
      aria-hidden="true"
    >
      {name}
    </span>
  );
}
