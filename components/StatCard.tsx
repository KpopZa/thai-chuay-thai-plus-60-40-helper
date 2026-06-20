type StatCardProps = {
  label: string;
  value: string;
  hint?: string;
  tone?: "neutral" | "green" | "orange" | "brand";
  testId?: string;
};

const TONE: Record<NonNullable<StatCardProps["tone"]>, string> = {
  neutral: "border-slate-200 bg-white",
  green: "border-emerald-200 bg-emerald-50",
  orange: "border-orange-200 bg-orange-50",
  brand: "border-brand-200 bg-brand-50",
};

const VALUE_TONE: Record<NonNullable<StatCardProps["tone"]>, string> = {
  neutral: "text-slate-900",
  green: "text-emerald-700",
  orange: "text-orange-700",
  brand: "text-brand-700",
};

export default function StatCard({
  label,
  value,
  hint,
  tone = "neutral",
  testId,
}: StatCardProps) {
  return (
    <div
      className={`rounded-2xl border p-4 ${TONE[tone]}`}
      data-testid={testId}
    >
      <div className="text-sm font-medium text-slate-600">{label}</div>
      <div
        className={`mt-1 text-2xl font-bold tabular-nums ${VALUE_TONE[tone]}`}
      >
        {value}
      </div>
      {hint ? (
        <div className="mt-0.5 text-xs text-slate-500">{hint}</div>
      ) : null}
    </div>
  );
}
