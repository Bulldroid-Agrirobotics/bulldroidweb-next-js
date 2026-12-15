import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "../src/styles/index.css";
import RouteRedirect from "../RouteRedirect";
import { Route } from "lucide-react";
const geistSans = Inter({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = JetBrains_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});


export const metadata: Metadata = {
  metadataBase: new URL("https://bulldroid.in"),

  title: "Bulldroid | AI, Robotics & Automation",
  description:
    "Bulldroid develops AI, robotics, automation, IoT, and software solutions.",

  openGraph: {
    title: "Bulldroid | AI, Robotics & Automation",
    description:
      "Bulldroid develops AI, robotics, automation, IoT, and software solutions.",
    url: "https://bulldroid.in",
    siteName: "Bulldroid",
    images: [
      {
        url: "/images/logo.png",
        width: 1200,
        height: 630,
        alt: "Bulldroid",
      },
    ],
    locale: "en_US",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} h-full scroll-smooth antialiased`}
    >
      <body className="min-h-full flex flex-col"><RouteRedirect />{children}</body>
    </html>
  );
}