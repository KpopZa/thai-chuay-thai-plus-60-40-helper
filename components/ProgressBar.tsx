type ProgressBarProps = {
  used: number;
  total: number;
  label: string;
  usedLabel?: string;
  remainingLabel?: string;
  tone?: "brand" | "green" | "orange";
};

const TONE_TRACK: Record<NonNullable<ProgressBarProps["tone"]>, string> = {
  brand: "bg-brand-500",
  green: "bg-emerald-500",
  orange: "bg-orange-500",
};

export default function ProgressBar({
  used,
  total,
  label,
  tone = "brand",
}: ProgressBarProps) {
  const safeTotal = total > 0 ? total : 1;
  const ratio = Math.max(0, Math.min(1, used / safeTotal));
  const pct = Math.round(ratio * 100);

  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <span className="text-sm font-medium text-slate-700">{label}</span>
        <span className="text-sm tabular-nums text-slate-500">
          {pct}%
        </span>
      </div>
      <div
        className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ${TONE_TRACK[tone]}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500">
        <span className="tabular-nums">
          ใช้แล้ว {used.toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })} ฿
        </span>
        <span className="tabular-nums">
          เต็ม {total.toLocaleString("en-US", {
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
          })} ฿
        </span>
      </div>
    </div>
  );
}
