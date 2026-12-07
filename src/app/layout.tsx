import type { Metadata, Viewport } from "next";
import { Geist, Playfair_Display } from "next/font/google";
import { WeddingProvider } from "@/components/WeddingProvider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Wedding Budget Calculator",
  description: "Plan and track your Delhi wedding budget",
};

export const viewport: Viewport = {
  themeColor: "#7a1f2b",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${geistSans.variable} ${playfair.variable} h-full antialiased`}>
      <body className="min-h-full bg-cream font-sans text-ink">
        <WeddingProvider>
          <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-cream">{children}</div>
        </WeddingProvider>
      </body>
    </html>
  );
}
