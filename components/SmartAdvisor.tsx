import { formatBaht } from "@/lib/format";
import type { QuotaState } from "@/lib/types";

type SmartAdvisorProps = {
  targetDaily: number;
  remainingDays: number;
  canCatchUp: boolean;
  quota: QuotaState;
};

export default function SmartAdvisor({
  targetDaily,
  remainingDays,
  canCatchUp,
  quota,
}: SmartAdvisorProps) {
  const hasQuota = quota.remainingMonthlySubsidy > 0;

  return (
    <section
      className="card border-l-4 border-l-brand-500"
      aria-label="คำแนะนำการใช้สิทธิ"
    >
      <div className="flex items-center gap-2">
        <span className="text-base font-semibold text-slate-800">
          คำแนะนำการใช้สิทธิ
        </span>
        <span
          className={`badge ${
            canCatchUp && hasQuota
              ? "bg-emerald-100 text-emerald-800"
              : hasQuota
                ? "bg-orange-100 text-orange-800"
                : "bg-slate-100 text-slate-600"
          }`}
        >
          {hasQuota
            ? canCatchUp
              ? "ยังใช้สิทธิเดือนนี้ได้ทัน"
              : "อาจใช้สิทธิเดือนนี้ไม่ทัน"
            : "ใช้สิทธิเดือนนี้ครบแล้ว"}
        </span>
      </div>

      <p className="mt-3 text-sm leading-6 text-slate-700">
        {hasQuota ? (
          canCatchUp ? (
            <>
              หากต้องการใช้สิทธิเดือนนี้ให้ครบ ควรใช้สิทธิรัฐช่วยจ่ายเฉลี่ยประมาณ{" "}
              <strong className="text-brand-700">
                {formatBaht(targetDaily)}
              </strong>{" "}
              ต่อวัน ในอีก {remainingDays} วันที่เหลือ
            </>
          ) : (
            <>
              อาจใช้สิทธิเดือนนี้ไม่ทัน เพราะยอดที่ควรใช้ต่อวันสูงกว่าเพดาน 200
              บาทต่อวัน ควรใช้สิทธิให้เต็มวันละ 200 บาทในวันที่เหลือ
            </>
          )
        ) : (
          <>คุณใช้สิทธิรัฐช่วยจ่ายของเดือนนี้ครบแล้ว</>
        )}
      </p>
    </section>
  );
}
