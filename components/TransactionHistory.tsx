"use client";

import {
  CAP_REASON_LABELS,
  CATEGORY_LABELS,
  CHANNEL_LABELS,
} from "@/lib/constants";
import { formatBaht, formatThaiDateTime } from "@/lib/format";
import type { Transaction } from "@/lib/types";
import CapReasonBadge from "./CapReasonBadge";

type TransactionHistoryProps = {
  transactions: Transaction[];
  onDelete: (id: string) => void;
  onClearAll: () => void;
};

const CAP_TONE: Record<string, string> = {
  full_60: "bg-emerald-50 text-emerald-700",
  daily_cap: "bg-orange-50 text-orange-700",
  monthly_cap: "bg-orange-50 text-orange-700",
  campaign_cap: "bg-red-50 text-red-700",
};

export default function TransactionHistory({
  transactions,
  onDelete,
  onClearAll,
}: TransactionHistoryProps) {
  const sorted = [...transactions].sort(
    (a, b) =>
      new Date(b.purchaseDateTime).getTime() -
      new Date(a.purchaseDateTime).getTime()
  );

  return (
    <section className="card" aria-label="ประวัติรายการซื้อ">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-slate-800">
          ประวัติการซื้อ{" "}
          <span className="text-sm font-normal text-slate-500">
            ({transactions.length} รายการ)
          </span>
        </h2>
        {transactions.length > 0 && (
          <button
            type="button"
            className="btn-danger"
            onClick={() => {
              if (
                window.confirm(
                  "ต้องการล้างประวัติทั้งหมดใช่หรือไม่? การกระทำนี้ไม่สามารถย้อนกลับได้"
                )
              ) {
                onClearAll();
              }
            }}
          >
            ล้างประวัติทั้งหมด
          </button>
        )}
      </div>

      {sorted.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-10 text-center text-slate-500">
          ยังไม่มีรายการที่บันทึก
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-500">
                  <th className="px-3 py-2 font-medium">วันที่/เวลา</th>
                  <th className="px-3 py-2 font-medium">ช่องทาง</th>
                  <th className="px-3 py-2 font-medium">รายการ/ร้าน</th>
                  <th className="px-3 py-2 text-right font-medium">ยอดซื้อ</th>
                  <th className="px-3 py-2 text-right font-medium">รัฐช่วยจ่าย</th>
                  <th className="px-3 py-2 text-right font-medium">คุณจ่ายเอง</th>
                  <th className="px-3 py-2 font-medium">เหตุผลที่จำกัด</th>
                  <th className="px-3 py-2 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((tx) => (
                  <tr
                    key={tx.id}
                    className="border-b border-slate-100 align-top hover:bg-slate-50"
                  >
                    <td className="px-3 py-3 text-slate-600">
                      {formatThaiDateTime(tx.purchaseDateTime)}
                      {tx.operatingHoursWarning ? (
                        <div className="mt-1 text-xs font-medium text-red-600">
                          {tx.operatingHoursWarning}
                        </div>
                      ) : null}
                    </td>
                    <td className="px-3 py-3 text-slate-700">
                      <div>{CHANNEL_LABELS[tx.channel]}</div>
                      {tx.deliveryPlatform ? (
                        <div className="text-xs text-slate-500">
                          {tx.deliveryPlatform}
                        </div>
                      ) : null}
                      {tx.category ? (
                        <div className="text-xs text-slate-500">
                          {CATEGORY_LABELS[tx.category]}
                        </div>
                      ) : null}
                    </td>
                    <td className="px-3 py-3 text-slate-700">
                      <div className="font-medium text-slate-800">
                        {tx.itemName || "—"}
                      </div>
                      {tx.shopName ? (
                        <div className="text-xs text-slate-500">
                          {tx.shopName}
                        </div>
                      ) : null}
                      {tx.notes ? (
                        <div className="mt-0.5 text-xs italic text-slate-400">
                          {tx.notes}
                        </div>
                      ) : null}
                    </td>
                    <td className="px-3 py-3 text-right font-medium tabular-nums text-slate-800">
                      {formatBaht(tx.purchaseAmount)}
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums text-emerald-700">
                      {formatBaht(tx.actualGovernmentSubsidy)}
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums text-orange-700">
                      {formatBaht(tx.userPayment)}
                    </td>
                    <td className="px-3 py-3">
                      <CapReasonBadge reason={tx.capReason} />
                    </td>
                    <td className="px-3 py-3 text-right">
                      <button
                        type="button"
                        className="btn-danger px-2.5 py-1.5 text-xs"
                        onClick={() => {
                          if (
                            window.confirm(
                              "ต้องการลบรายการนี้ใช่หรือไม่?"
                            )
                          ) {
                            onDelete(tx.id);
                          }
                        }}
                        aria-label={`ลบรายการ ${tx.itemName || formatThaiDateTime(tx.purchaseDateTime)}`}
                      >
                        ลบรายการ
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="space-y-3 lg:hidden">
            {sorted.map((tx) => (
              <div
                key={tx.id}
                className="rounded-xl border border-slate-200 bg-white p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs text-slate-500">
                      {formatThaiDateTime(tx.purchaseDateTime)}
                    </div>
                    <div className="mt-0.5 font-medium text-slate-800">
                      {tx.itemName || "ไม่ระบุชื่อรายการ"}
                    </div>
                  </div>
                  <span className="badge bg-slate-100 text-slate-600">
                    {CHANNEL_LABELS[tx.channel]}
                  </span>
                </div>

                <div className="mt-2 text-xs text-slate-500">
                  {tx.shopName ? <span>ร้าน: {tx.shopName} · </span> : null}
                  {tx.category ? (
                    <span>{CATEGORY_LABELS[tx.category]}</span>
                  ) : null}
                  {tx.deliveryPlatform ? (
                    <span> · {tx.deliveryPlatform}</span>
                  ) : null}
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-lg bg-slate-50 p-2">
                    <div className="text-[11px] text-slate-500">ยอดซื้อ</div>
                    <div className="text-sm font-semibold tabular-nums text-slate-800">
                      {formatBaht(tx.purchaseAmount)}
                    </div>
                  </div>
                  <div className="rounded-lg bg-emerald-50 p-2">
                    <div className="text-[11px] text-slate-500">รัฐช่วยจ่าย</div>
                    <div className="text-sm font-semibold tabular-nums text-emerald-700">
                      {formatBaht(tx.actualGovernmentSubsidy)}
                    </div>
                  </div>
                  <div className="rounded-lg bg-orange-50 p-2">
                    <div className="text-[11px] text-slate-500">คุณจ่ายเอง</div>
                    <div className="text-sm font-semibold tabular-nums text-orange-700">
                      {formatBaht(tx.userPayment)}
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2">
                  <span
                    className={`badge ${CAP_TONE[tx.capReason]}`}
                    title={CAP_REASON_LABELS[tx.capReason]}
                  >
                    {CAP_REASON_LABELS[tx.capReason]}
                  </span>
                  <button
                    type="button"
                    className="btn-danger px-2.5 py-1.5 text-xs"
                    onClick={() => {
                      if (window.confirm("ต้องการลบรายการนี้ใช่หรือไม่?")) {
                        onDelete(tx.id);
                      }
                    }}
                  >
                    ลบรายการ
                  </button>
                </div>
                {tx.operatingHoursWarning ? (
                  <div className="mt-2 text-xs font-medium text-red-600">
                    {tx.operatingHoursWarning}
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
