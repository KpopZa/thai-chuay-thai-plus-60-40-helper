"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CAMPAIGN_INFO_TEXT,
  CATEGORY_LABELS,
  CATEGORY_VALUES,
  CHANNEL_LABELS,
  DELIVERY_PLATFORMS,
  DELIVERY_OUT_OF_HOURS_WARNING,
  STORE_OUT_OF_HOURS_WARNING,
} from "@/lib/constants";
import {
  calculateSubsidy,
  getMaxPurchaseEligible,
  getOperatingHoursWarning,
  getQuotaState,
} from "@/lib/calc";
import { formatBaht } from "@/lib/format";
import { generateId } from "@/lib/storage";
import type {
  CalcResult,
  DeliveryPlatform,
  MaxPurchaseEligible,
  PurchaseCategory,
  PurchaseChannel,
  QuotaState,
  Transaction,
} from "@/lib/types";
import CapReasonBadge from "./CapReasonBadge";

type PurchaseFormProps = {
  transactions: Transaction[];
  onSave: (tx: Transaction) => void;

  // Controlled calc inputs (source of truth lives in the page)
  amount: string;
  onAmountChange: (v: string) => void;
  purchaseDateTime: string;
  onPurchaseDateTimeChange: (v: string) => void;
  channel: PurchaseChannel;
  onChannelChange: (v: PurchaseChannel) => void;
};

export default function PurchaseForm({
  transactions,
  onSave,
  amount,
  onAmountChange,
  purchaseDateTime,
  onPurchaseDateTimeChange,
  channel,
  onChannelChange,
}: PurchaseFormProps) {
  const [deliveryPlatform, setDeliveryPlatform] = useState<
    DeliveryPlatform | ""
  >("");
  const [itemName, setItemName] = useState("");
  const [shopName, setShopName] = useState("");
  const [category, setCategory] = useState<PurchaseCategory | "">("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const parsedAmount = useMemo(() => {
    if (amount.trim() === "") return null;
    const n = Number(amount);
    if (!Number.isFinite(n)) return null;
    return n;
  }, [amount]);

  const contextDate = useMemo(() => {
    if (purchaseDateTime) {
      const d = new Date(purchaseDateTime);
      if (!Number.isNaN(d.getTime())) return d;
    }
    return new Date();
  }, [purchaseDateTime]);

  const quota: QuotaState = useMemo(
    () => getQuotaState(transactions, contextDate),
    [transactions, contextDate]
  );

  const calc: CalcResult = useMemo(() => {
    if (parsedAmount === null || parsedAmount <= 0) {
      return {
        baseGovernmentSubsidy: 0,
        actualGovernmentSubsidy: 0,
        userPayment: 0,
        capReason: "full_60",
      };
    }
    return calculateSubsidy(parsedAmount, quota);
  }, [parsedAmount, quota]);

  const maxEligible: MaxPurchaseEligible = useMemo(
    () => getMaxPurchaseEligible(quota),
    [quota]
  );

  const operatingHoursWarning = useMemo(
    () => getOperatingHoursWarning(channel, contextDate),
    [channel, contextDate]
  );

  const amountInvalid = parsedAmount === null || parsedAmount <= 0;
  const showNeutral = amount.trim() === "" || amountInvalid;

  const resetOptionalFields = () => {
    setDeliveryPlatform("");
    setItemName("");
    setShopName("");
    setCategory("");
    setNotes("");
    setErrors({});
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (parsedAmount === null || parsedAmount <= 0) {
      nextErrors.amount = "กรุณากรอกยอดซื้อให้ถูกต้อง";
    }
    if (!purchaseDateTime) {
      nextErrors.purchaseDateTime = "กรุณาเลือกวันที่และเวลา";
    }
    if (!channel) {
      nextErrors.channel = "กรุณาเลือกช่องทางการซื้อ";
    }
    if (channel === "delivery" && !deliveryPlatform) {
      nextErrors.deliveryPlatform = "กรุณาเลือกแพลตฟอร์มเดลิเวอรี";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    // Same formula as the live preview.
    const saveCalc =
      parsedAmount !== null && parsedAmount > 0
        ? calculateSubsidy(parsedAmount, quota)
        : calc;

    const tx: Transaction = {
      id: generateId(),
      createdAt: new Date().toISOString(),
      purchaseDateTime: contextDate.toISOString(),
      purchaseAmount: parsedAmount ?? 0,
      channel,
      deliveryPlatform:
        channel === "delivery" && deliveryPlatform
          ? (deliveryPlatform as DeliveryPlatform)
          : undefined,
      itemName: itemName.trim() || undefined,
      shopName: shopName.trim() || undefined,
      category: (category as PurchaseCategory) || undefined,
      notes: notes.trim() || undefined,
      baseGovernmentSubsidy: saveCalc.baseGovernmentSubsidy,
      actualGovernmentSubsidy: saveCalc.actualGovernmentSubsidy,
      userPayment: saveCalc.userPayment,
      capReason: saveCalc.capReason,
      operatingHoursWarning,
    };

    onSave(tx);
    resetOptionalFields();
  };

  return (
    <section
      className="card space-y-5"
      aria-label="ฟอร์มบันทึกการซื้อพร้อมการประมาณการชำระแบบเรียลไทม์"
    >
      <div>
        <h2 className="text-lg font-semibold text-slate-800">
          บันทึกรายการซื้อ
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          คำนวณอัตโนมัติจากยอดซื้อและโควต้าคงเหลือปัจจุบัน ·{" "}
          ยอดนี้เป็นการประเมินก่อนบันทึกรายการจริง
        </p>
      </div>

      {/* Live Payment Estimate */}
      <div aria-live="polite" aria-atomic="true" className="space-y-3">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div>
            <label htmlFor="amount" className="field-label">
              ยอดซื้อทั้งหมด (บาท)
            </label>
            <input
              id="amount"
              name="amount"
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => {
                onAmountChange(e.target.value);
                if (errors.amount) {
                  setErrors((prev) => ({ ...prev, amount: "" }));
                }
              }}
              className="text-input text-lg font-semibold"
              autoComplete="off"
            />
            {errors.amount ? (
              <p className="mt-1 text-xs text-red-600">{errors.amount}</p>
            ) : null}
          </div>

          <div>
            <span className="field-label">รัฐช่วยจ่าย</span>
            <div
              className="flex h-[46px] items-center rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 text-lg font-bold tabular-nums text-emerald-700"
              data-testid="live-gov"
              role="status"
            >
              {showNeutral ? "฿0.00" : formatBaht(calc.actualGovernmentSubsidy)}
            </div>
          </div>

          <div>
            <span className="field-label">คุณจ่ายเอง</span>
            <div
              className="flex h-[46px] items-center rounded-xl border border-orange-300 bg-orange-50 px-3.5 text-lg font-bold tabular-nums text-orange-700"
              data-testid="live-user"
              role="status"
            >
              {showNeutral ? "฿0.00" : formatBaht(calc.userPayment)}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium text-slate-600">
            เหตุผลที่ถูกจำกัดสิทธิ:
          </span>
          {showNeutral ? (
            <span className="badge border border-slate-200 bg-slate-100 text-slate-500">
              กรอกยอดซื้อเพื่อดูผล
            </span>
          ) : (
            <CapReasonBadge reason={calc.capReason} />
          )}
        </div>

        <div className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm text-slate-600">
          ซื้อครั้งต่อไปได้ไม่เกิน{" "}
          <strong className="text-brand-700">
            {maxEligible.usable ? formatBaht(maxEligible.amount) : "฿0.00"}
          </strong>{" "}
          เพื่อรับส่วนลดเต็ม 60% (คำนวณจากสิทธิคงเหลือวัน/เดือน/โครงการ ณ วันที่เลือก)
        </div>

        {operatingHoursWarning ? (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700">
            ⚠ {operatingHoursWarning}
          </div>
        ) : null}
      </div>

      <hr className="border-slate-200" />

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <span id="channel-label" className="field-label">
              ช่องทางการซื้อ
            </span>
            <div
              role="radiogroup"
              aria-labelledby="channel-label"
              className="grid grid-cols-2 gap-2"
            >
              {(Object.keys(CHANNEL_LABELS) as PurchaseChannel[]).map((ch) => (
                <button
                  key={ch}
                  type="button"
                  role="radio"
                  aria-checked={channel === ch}
                  onClick={() => {
                    onChannelChange(ch);
                    if (errors.channel) {
                      setErrors((prev) => ({ ...prev, channel: "" }));
                    }
                  }}
                  className={`rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${
                    channel === ch
                      ? "border-brand-500 bg-brand-50 text-brand-700 ring-2 ring-brand-200"
                      : "border-slate-300 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {CHANNEL_LABELS[ch]}
                </button>
              ))}
            </div>
            {errors.channel ? (
              <p className="mt-1 text-xs text-red-600">{errors.channel}</p>
            ) : (
              <p className="mt-1 text-xs text-slate-500">
                {channel === "store"
                  ? `เวลาใช้สิทธิหน้าร้าน 06:00–23:00 · ${STORE_OUT_OF_HOURS_WARNING.replace(" (06:00–23:00)", "")} จะแสดงเตือนแต่ยังบันทึกได้`
                  : `เวลาใช้สิทธิเดลิเวอรี 06:00–21:00 · ${DELIVERY_OUT_OF_HOURS_WARNING.replace(" (06:00–21:00)", "")} จะแสดงเตือนแต่ยังบันทึกได้`}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="purchaseDateTime" className="field-label">
              วันที่และเวลาที่ซื้อ
            </label>
            <input
              id="purchaseDateTime"
              name="purchaseDateTime"
              type="datetime-local"
              value={purchaseDateTime}
              onChange={(e) => {
                onPurchaseDateTimeChange(e.target.value);
                if (errors.purchaseDateTime) {
                  setErrors((prev) => ({ ...prev, purchaseDateTime: "" }));
                }
              }}
              className="text-input"
            />
            {errors.purchaseDateTime ? (
              <p className="mt-1 text-xs text-red-600">
                {errors.purchaseDateTime}
              </p>
            ) : null}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="itemName" className="field-label">
              ชื่อรายการ <span className="text-slate-400">(ไม่บังคับ)</span>
            </label>
            <input
              id="itemName"
              name="itemName"
              type="text"
              placeholder="เช่น กาแฟ, ข้าวมื้อเที่ยง, ของชำ"
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              className="text-input"
              autoComplete="off"
            />
          </div>
          <div>
            <label htmlFor="shopName" className="field-label">
              ชื่อร้านค้า <span className="text-slate-400">(ไม่บังคับ)</span>
            </label>
            <input
              id="shopName"
              name="shopName"
              type="text"
              placeholder="เช่น ร้านอาหารใกล้บ้าน"
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
              className="text-input"
              autoComplete="off"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="category" className="field-label">
              หมวดหมู่ <span className="text-slate-400">(ไม่บังคับ)</span>
            </label>
            <select
              id="category"
              name="category"
              value={category}
              onChange={(e) =>
                setCategory(e.target.value as PurchaseCategory | "")
              }
              className="text-input"
            >
              <option value="">— เลือกหมวดหมู่ —</option>
              {CATEGORY_VALUES.map((c) => (
                <option key={c} value={c}>
                  {CATEGORY_LABELS[c]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="deliveryPlatform" className="field-label">
              แพลตฟอร์มเดลิเวอรี{" "}
              {channel === "delivery" ? (
                <span className="text-red-500">*</span>
              ) : (
                <span className="text-slate-400">(เฉพาะเดลิเวอรี)</span>
              )}
            </label>
            <select
              id="deliveryPlatform"
              name="deliveryPlatform"
              value={deliveryPlatform}
              onChange={(e) => {
                setDeliveryPlatform(e.target.value as DeliveryPlatform | "");
                if (errors.deliveryPlatform) {
                  setErrors((prev) => ({ ...prev, deliveryPlatform: "" }));
                }
              }}
              disabled={channel !== "delivery"}
              className="text-input disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
            >
              <option value="">— เลือกแพลตฟอร์ม —</option>
              {DELIVERY_PLATFORMS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
            {errors.deliveryPlatform ? (
              <p className="mt-1 text-xs text-red-600">
                {errors.deliveryPlatform}
              </p>
            ) : null}
          </div>
        </div>

        <div>
          <label htmlFor="notes" className="field-label">
            หมายเหตุ <span className="text-slate-400">(ไม่บังคับ)</span>
          </label>
          <textarea
            id="notes"
            name="notes"
            rows={2}
            placeholder="บันทึกสั้น ๆ เกี่ยวกับรายการนี้"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="text-input resize-none"
          />
        </div>

        <div className="flex flex-wrap gap-3">
          <button type="submit" className="btn-primary">
            บันทึกรายการ
          </button>
        </div>

        <p className="text-xs text-slate-400">{CAMPAIGN_INFO_TEXT}</p>
      </form>
    </section>
  );
}
