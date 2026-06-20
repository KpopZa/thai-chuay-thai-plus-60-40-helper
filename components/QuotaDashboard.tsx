import {
  CAMPAIGN_SUBSIDY_CAP,
  DAILY_SUBSIDY_CAP,
  MONTHLY_SUBSIDY_CAP,
} from "@/lib/constants";
import { formatBaht } from "@/lib/format";
import type { CalcResult, MaxPurchaseEligible, QuotaState } from "@/lib/types";
import ProgressBar from "./ProgressBar";
import StatCard from "./StatCard";

type QuotaDashboardProps = {
  quota: QuotaState;
  liveCalc: CalcResult;
  maxEligible: MaxPurchaseEligible;
};

export default function QuotaDashboard({
  quota,
  liveCalc,
  maxEligible,
}: QuotaDashboardProps) {
  return (
    <section className="space-y-5" aria-label="สรุปโควต้าสิทธิ">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="รัฐช่วยจ่าย (รายการนี้)"
          value={formatBaht(liveCalc.actualGovernmentSubsidy)}
          tone="green"
          testId="card-gov-current"
        />
        <StatCard
          label="คุณจ่ายเอง (รายการนี้)"
          value={formatBaht(liveCalc.userPayment)}
          tone="orange"
          testId="card-user-current"
        />
        <StatCard
          label="สิทธิฯ คงเหลือวันนี้"
          value={formatBaht(quota.remainingDailySubsidy)}
          hint={`ใช้แล้ว ${formatBaht(quota.subsidyUsedToday)}`}
          tone="brand"
          testId="card-daily-remaining"
        />
        <StatCard
          label="ซื้อครั้งต่อไปได้ไม่เกิน"
          value={
            maxEligible.usable ? formatBaht(maxEligible.amount) : "฿0.00"
          }
          hint={
            maxEligible.usable
              ? "เพื่อรับส่วนลดเต็ม 60%"
              : "ไม่สามารถรับส่วนลดเต็มได้ในขณะนี้"
          }
          tone="neutral"
          testId="card-max-eligible"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="ใช้สิทธิฯ วันนี้แล้ว"
          value={formatBaht(quota.subsidyUsedToday)}
          hint={`คงเหลือ ${formatBaht(quota.remainingDailySubsidy)}`}
          testId="card-daily-used"
        />
        <StatCard
          label="ใช้สิทธิฯ เดือนนี้แล้ว"
          value={formatBaht(quota.subsidyUsedThisMonth)}
          hint={`คงเหลือ ${formatBaht(quota.remainingMonthlySubsidy)}`}
          testId="card-monthly-used"
        />
        <StatCard
          label="ใช้สิทธิฯ ตลอดโครงการแล้ว"
          value={formatBaht(quota.subsidyUsedThisCampaign)}
          hint={`คงเหลือ ${formatBaht(quota.remainingCampaignSubsidy)}`}
          testId="card-campaign-used"
        />
      </div>

      <div className="card space-y-4">
        <ProgressBar
          used={quota.subsidyUsedToday}
          total={DAILY_SUBSIDY_CAP}
          label="สัดส่วนสิทธิฯ รายวัน (200 บาท/วัน)"
          tone="brand"
        />
        <ProgressBar
          used={quota.subsidyUsedThisMonth}
          total={MONTHLY_SUBSIDY_CAP}
          label="สัดส่วนสิทธิฯ รายเดือน (1,000 บาท/เดือน)"
          tone="green"
        />
        <ProgressBar
          used={quota.subsidyUsedThisCampaign}
          total={CAMPAIGN_SUBSIDY_CAP}
          label="สัดส่วนสิทธิฯ ตลอดโครงการ (4,000 บาท)"
          tone="orange"
        />
      </div>
    </section>
  );
}
