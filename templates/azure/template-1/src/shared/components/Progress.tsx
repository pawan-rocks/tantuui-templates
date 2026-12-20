interface ProgressProps {
  value: number;
  label: string;
  /** tui-bg-* class for the filled bar. Defaults to indigo. */
  barClassName?: string;
  /** tui-bg-* class for the track. Defaults to indigo-100. */
  trackClassName?: string;
  /** tui-h-* class. Defaults to tui-h-1_5. */
  heightClassName?: string;
}
export function Progress({ value, label, barClassName = "tui-bg-indigo-600", trackClassName = "tui-bg-indigo-100", heightClassName = "tui-h-1_5" }: ProgressProps) {
  return (
    <span
      role="progressbar"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      className={`tui-block tui-w-full ${heightClassName} tui-rounded-full ${trackClassName} tui-overflow-hidden`}
    >
      <span className={`tui-block tui-h-full tui-rounded-full ${barClassName}`} style={{ width: `${value}%` }} />
    </span>
  );
}
