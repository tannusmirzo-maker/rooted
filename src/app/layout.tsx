import type { Metadata } from "next";
import { Lato, Playfair_Display } from "next/font/google";
import "./globals.css";
import IconMotion from "@/components/IconMotion";
import { siteContent } from "@/content/siteContent";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-playfair",
  display: "swap",
});

const lato = Lato({
  subsets: ["latin"],
  weight: ["400", "700", "900"],
  variable: "--font-lato",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${siteContent.brand.name} — Tree Passport System`,
    template: `%s · ${siteContent.brand.name}`,
  },
  description: siteContent.brand.oneLineMission,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${playfair.variable} ${lato.variable}`}>
      <body className="antialiased bg-cream text-ink min-h-screen flex flex-col">
        <IconMotion>{children}</IconMotion>
      </body>
    </html>
  );
}
