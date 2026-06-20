import type {
  CapReason,
  DeliveryPlatform,
  PurchaseCategory,
  PurchaseChannel,
} from "./types";

export const SUBSIDY_RATE = 0.6;
export const USER_PAY_RATE = 0.4;

export const DAILY_SUBSIDY_CAP = 200;
export const MONTHLY_SUBSIDY_CAP = 1000;
export const CAMPAIGN_SUBSIDY_CAP = 4000;

export const STORE_OPEN_HOUR = 6;
export const STORE_CLOSE_HOUR = 23;
export const DELIVERY_OPEN_HOUR = 6;
export const DELIVERY_CLOSE_HOUR = 21;

export const STORAGE_KEY = "thai_chuay_thai_plus_transactions_v1";

export const CAMPAIGN_INFO_TEXT =
  "โครงการ 1 มิ.ย. – 30 ก.ย. 2569 (เดลิเวอรีเริ่ม 15 มิ.ย. 2569) แสดงเพื่อความเข้าใจเท่านั้น แอปไม่ตรวจสอบช่วงวันที่";

export const DISCLAIMER_TEXT =
  "แอปนี้เป็นเครื่องมือคำนวณและบันทึกข้อมูลในเครื่องสำหรับการนำเสนอเท่านั้น ไม่ใช่แอปทางการของรัฐบาล ไม่ได้เชื่อมต่อกับแอปเป๋าตัง แอปถุงเงิน G-Wallet แพลตฟอร์มเดลิเวอรี หรือระบบของรัฐ ไม่สามารถตรวจสอบสิทธิ ร้านค้าที่เข้าร่วม ช่องทางการสั่งซื้อที่รองรับ หรือทำธุรกรรมจริงได้ ข้อมูลรายการซื้อจะถูกบันทึกไว้เฉพาะในเบราว์เซอร์นี้เท่านั้น";

export const LOCAL_STORAGE_NOTE =
  "ข้อมูลรายการซื้อจะถูกบันทึกไว้เฉพาะในเบราว์เซอร์นี้เท่านั้น";

export const CHANNEL_LABELS: Record<PurchaseChannel, string> = {
  store: "หน้าร้าน",
  delivery: "เดลิเวอรี",
};

export const CATEGORY_LABELS: Record<PurchaseCategory, string> = {
  food: "อาหาร",
  drinks: "เครื่องดื่ม",
  general_goods: "สินค้าทั่วไป",
  public_transport: "ขนส่งสาธารณะ",
  other: "อื่น ๆ",
};

export const DELIVERY_PLATFORMS: DeliveryPlatform[] = [
  "ShopeeFood",
  "LINE MAN",
  "GrabFood",
  "Robinhood",
  "Other",
];

export const CATEGORY_VALUES: PurchaseCategory[] = [
  "food",
  "drinks",
  "general_goods",
  "public_transport",
  "other",
];

export const CAP_REASON_LABELS: Record<CapReason, string> = {
  full_60: "ได้รับส่วนลดเต็ม 60%",
  daily_cap: "ถูกจำกัดด้วยสิทธิรายวัน",
  monthly_cap: "ถูกจำกัดด้วยสิทธิรายเดือน",
  campaign_cap: "ถูกจำกัดด้วยสิทธิตลอดโครงการ",
};

export const STORE_OUT_OF_HOURS_WARNING =
  "นอกเวลาทำการหน้าร้าน (06:00–23:00)";
export const DELIVERY_OUT_OF_HOURS_WARNING =
  "เดลิเวอรีปิดรับสิทธิ์แล้ว (06:00–21:00)";
