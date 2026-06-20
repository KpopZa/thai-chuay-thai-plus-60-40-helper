export type PurchaseChannel = "store" | "delivery";

export type PurchaseCategory =
  | "food"
  | "drinks"
  | "general_goods"
  | "public_transport"
  | "other";

export type DeliveryPlatform =
  | "ShopeeFood"
  | "LINE MAN"
  | "GrabFood"
  | "Robinhood"
  | "Other";

export type CapReason = "full_60" | "daily_cap" | "monthly_cap" | "campaign_cap";

export type Transaction = {
  id: string;
  createdAt: string;
  purchaseDateTime: string;
  purchaseAmount: number;
  channel: PurchaseChannel;
  deliveryPlatform?: DeliveryPlatform;
  itemName?: string;
  shopName?: string;
  category?: PurchaseCategory;
  notes?: string;

  baseGovernmentSubsidy: number;
  actualGovernmentSubsidy: number;
  userPayment: number;
  capReason: CapReason;

  operatingHoursWarning?: string;
};

export type CalcResult = {
  baseGovernmentSubsidy: number;
  actualGovernmentSubsidy: number;
  userPayment: number;
  capReason: CapReason;
};

export type QuotaState = {
  subsidyUsedToday: number;
  subsidyUsedThisMonth: number;
  subsidyUsedThisCampaign: number;
  remainingDailySubsidy: number;
  remainingMonthlySubsidy: number;
  remainingCampaignSubsidy: number;
};

export type MaxPurchaseEligible = {
  amount: number;
  usable: boolean;
};
