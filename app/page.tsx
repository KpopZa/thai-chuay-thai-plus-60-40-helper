"use client";

import { useEffect, useMemo, useState } from "react";
import PurchaseForm from "@/components/PurchaseForm";
import QuotaDashboard from "@/components/QuotaDashboard";
import SmartAdvisor from "@/components/SmartAdvisor";
import TransactionHistory from "@/components/TransactionHistory";
import {
  CAMPAIGN_INFO_TEXT,
  DISCLAIMER_TEXT,
  LOCAL_STORAGE_NOTE,
} from "@/lib/constants";
import {
  calculateSubsidy,
  getMaxPurchaseEligible,
  getQuotaState,
  getSmartAdvisor,
} from "@/lib/calc";
import { toLocalDatetimeValue } from "@/lib/format";
import {
  clearTransactions,
  loadTransactions,
  saveTransactions,
} from "@/lib/storage";
import type {
  CalcResult,
  PurchaseChannel,
  QuotaState,
  Transaction,
} from "@/lib/types";

const EMPTY_CALC: CalcResult = {
  baseGovernmentSubsidy: 0,
  actualGovernmentSubsidy: 0,
  userPayment: 0,
  capReason: "full_60",
};

const EMPTY_QUOTA: QuotaState = {
  subsidyUsedToday: 0,
  subsidyUsedThisMonth: 0,
  subsidyUsedThisCampaign: 0,
  remainingDailySubsidy: 200,
  remainingMonthlySubsidy: 1000,
  remainingCampaignSubsidy: 4000,
};

export default function Home() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [now, setNow] = useState<Date | null>(null);

  const [amount, setAmount] = useState("");
  const [purchaseDateTime, setPurchaseDateTime] = useState("");
  const [channel, setChannel] = useState<PurchaseChannel>("store");

  useEffect(() => {
    setTransactions(loadTransactions());
    setNow(new Date());
    setPurchaseDateTime(toLocalDatetimeValue(new Date()));
  }, []);

  const contextDate = useMemo(() => {
    if (purchaseDateTime) {
      const d = new Date(purchaseDateTime);
      if (!Number.isNaN(d.getTime())) return d;
    }
    return now ?? new Date();
  }, [purchaseDateTime, now]);

  const parsedAmount = useMemo(() => {
    if (amount.trim() === "") return null;
    const n = Number(amount);
    if (!Number.isFinite(n)) return null;
    return n;
  }, [amount]);

  // Live estimate (uses the selected purchase date/time)
  const previewQuota = useMemo(
    () => getQuotaState(transactions, contextDate),
    [transactions, contextDate]
  );
  const liveCalc = useMemo<CalcResult>(() => {
    if (parsedAmount === null || parsedAmount <= 0) return EMPTY_CALC;
    return calculateSubsidy(parsedAmount, previewQuota);
  }, [parsedAmount, previewQuota]);

  // Dashboard state (uses real "now")
  const nowQuota = useMemo<QuotaState>(
    () => (now ? getQuotaState(transactions, now) : EMPTY_QUOTA),
    [transactions, now]
  );
  const maxEligible = useMemo(
    () => getMaxPurchaseEligible(nowQuota),
    [nowQuota]
  );
  const advisor = useMemo(
    () =>
      now
        ? getSmartAdvisor(nowQuota, now)
        : { targetDaily: 0, remainingDays: 0, canCatchUp: true },
    [nowQuota, now]
  );

  const handleSave = (tx: Transaction) => {
    setTransactions((prev) => {
      const next = [tx, ...prev];
      saveTransactions(next);
      return next;
    });
    setAmount("");
    if (now) setPurchaseDateTime(toLocalDatetimeValue(now));
  };

  const handleDelete = (id: string) => {
    setTransactions((prev) => {
      const next = prev.filter((t) => t.id !== id);
      saveTransactions(next);
      return next;
    });
  };

  const handleClearAll = () => {
    clearTransactions();
    setTransactions([]);
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-lg font-bold text-white">
              ๖๐
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
                ผู้ช่วย “ไทยช่วยไทย พลัส 60/40”
              </h1>
              <p className="text-sm text-slate-500">
                คำนวณยอดจ่าย เช็กโควต้า และวางแผนใช้สิทธิแบบง่าย ๆ
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Disclaimer strip */}
      <div className="border-b border-amber-200 bg-amber-50">
        <div className="mx-auto max-w-6xl px-4 py-3 sm:px-6">
          <p className="text-xs leading-5 text-amber-800">
            <strong>หมายเหตุ:</strong> {DISCLAIMER_TEXT}
          </p>
          <p className="mt-1 text-xs font-medium text-amber-700">
            💾 {LOCAL_STORAGE_NOTE} · {CAMPAIGN_INFO_TEXT}
          </p>
        </div>
      </div>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
        <QuotaDashboard
          quota={nowQuota}
          liveCalc={liveCalc}
          maxEligible={maxEligible}
        />

        <SmartAdvisor
          targetDaily={advisor.targetDaily}
          remainingDays={advisor.remainingDays}
          canCatchUp={advisor.canCatchUp}
          quota={nowQuota}
        />

        <PurchaseForm
          transactions={transactions}
          onSave={handleSave}
          amount={amount}
          onAmountChange={setAmount}
          purchaseDateTime={purchaseDateTime}
          onPurchaseDateTimeChange={setPurchaseDateTime}
          channel={channel}
          onChannelChange={setChannel}
        />

        <TransactionHistory
          transactions={transactions}
          onDelete={handleDelete}
          onClearAll={handleClearAll}
        />
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
          <p className="text-xs leading-5 text-slate-500">{DISCLAIMER_TEXT}</p>
          <p className="mt-2 text-xs text-slate-400">
            ตัวช่วยคำนวณสำหรับการนำเสนอ · ไม่ใช่แอปทางการของรัฐบาล ·{" "}
            Thai 60/40 Co-Pay Tracker
          </p>
        </div>
      </footer>
    </div>
  );
}
