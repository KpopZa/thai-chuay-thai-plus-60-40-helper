import { CAP_REASON_LABELS } from "@/lib/constants";
import type { CapReason } from "@/lib/types";

const TONE: Record<CapReason, string> = {
  full_60: "bg-emerald-100 text-emerald-800 border border-emerald-200",
  daily_cap: "bg-orange-100 text-orange-800 border border-orange-200",
  monthly_cap: "bg-orange-100 text-orange-800 border border-orange-200",
  campaign_cap: "bg-red-100 text-red-800 border border-red-200",
};

const ICON: Record<CapReason, string> = {
  full_60: "✓",
  daily_cap: "!",
  monthly_cap: "!",
  campaign_cap: "!",
};

export default function CapReasonBadge({
  reason,
}: {
  reason: CapReason;
}) {
  return (
    <span
      className={`badge ${TONE[reason]}`}
      aria-label={CAP_REASON_LABELS[reason]}
    >
      <span aria-hidden="true">{ICON[reason]}</span>
      {CAP_REASON_LABELS[reason]}
    </span>
  );
}
