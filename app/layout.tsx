import type { Metadata } from "next";
import { Inter, Anton } from "next/font/google";
import "./globals.css";
import ClientLayout from "@/components/ClientLayout";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const anton = Anton({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-anton",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Erling Haaland | The Norwegian Nightmare",
  description: "An interactive tribute to Erling Haaland — Manchester City & Norway striker, record-breaker, and one of football's funniest personalities.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${anton.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-brand-bg text-brand-text">
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}
