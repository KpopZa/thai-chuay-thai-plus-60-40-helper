const THAI_MONTHS_SHORT = [
  "ม.ค.",
  "ก.พ.",
  "มี.ค.",
  "เม.ย.",
  "พ.ค.",
  "มิ.ย.",
  "ก.ค.",
  "ส.ค.",
  "ก.ย.",
  "ต.ค.",
  "พ.ย.",
  "ธ.ค.",
];

export function formatBaht(amount: number): string {
  if (!Number.isFinite(amount)) {
    return "฿0.00";
  }
  return `฿${amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatNumber(amount: number): string {
  if (!Number.isFinite(amount)) {
    return "0";
  }
  return amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatThaiDateTime(input: string | Date): string {
  let date: Date;
  if (input instanceof Date) {
    date = input;
  } else {
    date = new Date(input);
  }
  if (Number.isNaN(date.getTime())) {
    return "—";
  }
  const day = date.getDate();
  const monthIndex = date.getMonth();
  const buddhistYear = date.getFullYear() + 543;
  const hours = date.getHours().toString().padStart(2, "0");
  const minutes = date.getMinutes().toString().padStart(2, "0");
  return `${day} ${THAI_MONTHS_SHORT[monthIndex]} ${buddhistYear}, ${hours}:${minutes}`;
}

export function formatThaiDate(input: string | Date): string {
  let date: Date;
  if (input instanceof Date) {
    date = input;
  } else {
    date = new Date(input);
  }
  if (Number.isNaN(date.getTime())) {
    return "—";
  }
  const day = date.getDate();
  const monthIndex = date.getMonth();
  const buddhistYear = date.getFullYear() + 543;
  return `${day} ${THAI_MONTHS_SHORT[monthIndex]} ${buddhistYear}`;
}

export function toLocalDatetimeValue(date: Date): string {
  const pad = (n: number) => n.toString().padStart(2, "0");
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}
