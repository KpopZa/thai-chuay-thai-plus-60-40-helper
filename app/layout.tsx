import type { Metadata, Viewport } from "next";
import { Noto_Sans_Thai } from "next/font/google";
import "./globals.css";

const noto = Noto_Sans_Thai({
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ผู้ช่วย “ไทยช่วยไทย พลัส 60/40”",
  description:
    "คำนวณยอดที่รัฐช่วยจ่าย ยอดที่คุณต้องจ่าย และโควต้าคงเหลือแบบง่าย ๆ (แอปนำเสนอเท่านั้น ไม่ใช่แอปทางการ)",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#2563eb",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="th" className={noto.variable}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
