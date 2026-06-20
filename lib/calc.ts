import {
  CAMPAIGN_SUBSIDY_CAP,
  DAILY_SUBSIDY_CAP,
  DELIVERY_CLOSE_HOUR,
  DELIVERY_OPEN_HOUR,
  DELIVERY_OUT_OF_HOURS_WARNING,
  MONTHLY_SUBSIDY_CAP,
  STORE_CLOSE_HOUR,
  STORE_OPEN_HOUR,
  STORE_OUT_OF_HOURS_WARNING,
  SUBSIDY_RATE,
} from "./constants";
import type {
  CalcResult,
  CapReason,
  MaxPurchaseEligible,
  PurchaseChannel,
  QuotaState,
  Transaction,
} from "./types";

export function round2(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function isSameLocalDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function isSameLocalMonth(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()
  );
}

export function getQuotaState(
  transactions: Transaction[],
  contextDate: Date
): QuotaState {
  let subsidyUsedToday = 0;
  let subsidyUsedThisMonth = 0;
  let subsidyUsedThisCampaign = 0;

  for (const tx of transactions) {
    const txDate = new Date(tx.purchaseDateTime);
    subsidyUsedThisCampaign += tx.actualGovernmentSubsidy;
    if (isSameLocalMonth(txDate, contextDate)) {
      subsidyUsedThisMonth += tx.actualGovernmentSubsidy;
      if (isSameLocalDay(txDate, contextDate)) {
        subsidyUsedToday += tx.actualGovernmentSubsidy;
      }
    }
  }

  subsidyUsedToday = round2(subsidyUsedToday);
  subsidyUsedThisMonth = round2(subsidyUsedThisMonth);
  subsidyUsedThisCampaign = round2(subsidyUsedThisCampaign);

  return {
    subsidyUsedToday,
    subsidyUsedThisMonth,
    subsidyUsedThisCampaign,
    remainingDailySubsidy: round2(
      Math.max(0, DAILY_SUBSIDY_CAP - subsidyUsedToday)
    ),
    remainingMonthlySubsidy: round2(
      Math.max(0, MONTHLY_SUBSIDY_CAP - subsidyUsedThisMonth)
    ),
    remainingCampaignSubsidy: round2(
      Math.max(0, CAMPAIGN_SUBSIDY_CAP - subsidyUsedThisCampaign)
    ),
  };
}

export function calculateSubsidy(
  purchaseAmount: number,
  quota: QuotaState
): CalcResult {
  const baseGovernmentSubsidy = round2(
    Math.max(0, purchaseAmount) * SUBSIDY_RATE
  );

  const capValue = Math.min(
    quota.remainingDailySubsidy,
    quota.remainingMonthlySubsidy,
    quota.remainingCampaignSubsidy
  );

  let actualGovernmentSubsidy: number;
  let capReason: CapReason;

  if (baseGovernmentSubsidy <= capValue) {
    actualGovernmentSubsidy = baseGovernmentSubsidy;
    capReason = "full_60";
  } else {
    actualGovernmentSubsidy = round2(capValue);
    // priority: campaign > monthly > daily when tied
    if (quota.remainingCampaignSubsidy <= capValue + 1e-9) {
      capReason = "campaign_cap";
    } else if (quota.remainingMonthlySubsidy <= capValue + 1e-9) {
      capReason = "monthly_cap";
    } else {
      capReason = "daily_cap";
    }
  }

  const userPayment = round2(
    Math.max(0, purchaseAmount) - actualGovernmentSubsidy
  );

  return {
    baseGovernmentSubsidy,
    actualGovernmentSubsidy,
    userPayment,
    capReason,
  };
}

export function getMaxPurchaseEligible(quota: QuotaState): MaxPurchaseEligible {
  const minRemaining = Math.min(
    quota.remainingDailySubsidy,
    quota.remainingMonthlySubsidy,
    quota.remainingCampaignSubsidy
  );
  if (minRemaining <= 0) {
    return { amount: 0, usable: false };
  }
  return { amount: round2(minRemaining / SUBSIDY_RATE), usable: true };
}

export function getOperatingHoursWarning(
  channel: PurchaseChannel,
  purchaseDate: Date
): string | undefined {
  const hour = purchaseDate.getHours();
  if (channel === "store") {
    if (hour < STORE_OPEN_HOUR || hour >= STORE_CLOSE_HOUR) {
      return STORE_OUT_OF_HOURS_WARNING;
    }
  } else {
    if (hour < DELIVERY_OPEN_HOUR || hour >= DELIVERY_CLOSE_HOUR) {
      return DELIVERY_OUT_OF_HOURS_WARNING;
    }
  }
  return undefined;
}

export function getSmartAdvisor(
  quota: QuotaState,
  now: Date
): { targetDaily: number; remainingDays: number; canCatchUp: boolean } {
  const currentDay = now.getDate();
  const totalDaysInMonth = new Date(
    now.getFullYear(),
    now.getMonth() + 1,
    0
  ).getDate();
  const remainingDays = Math.max(1, totalDaysInMonth - currentDay + 1);
  const targetDaily = round2(quota.remainingMonthlySubsidy / remainingDays);
  const canCatchUp = targetDaily <= DAILY_SUBSIDY_CAP;
  return { targetDaily, remainingDays, canCatchUp };
}
