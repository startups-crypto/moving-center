import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NESTA — משווים הובלה בקלות",
  description: "משווים הצעות הובלה בישראל ובוחרים בביטחון.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return <html lang="he" dir="rtl"><body>{children}</body></html>;
}
