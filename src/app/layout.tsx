import type { Metadata, Viewport } from "next";
import { Onest } from "next/font/google";
import "./globals.css";
import IconMotion from "@/components/IconMotion";
import { siteContent } from "@/content/siteContent";

const onest = Onest({
  subsets: ["latin", "latin-ext", "cyrillic"],
  variable: "--font-onest",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${siteContent.brand.name}: tree passports for Tashkent`,
    template: `%s · ${siteContent.brand.name}`,
  },
  description: siteContent.brand.description,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f3f6ef",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={onest.variable}>
      <body className="flex min-h-screen flex-col antialiased">
        <IconMotion>{children}</IconMotion>
      </body>
    </html>
  );
}
