import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KBS 스타일 주간 날씨",
  description: "기상청 단기예보 기반 방송 스타일 주간 날씨 + MP4 내보내기",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body className="font-broadcast antialiased">{children}</body>
    </html>
  );
}
