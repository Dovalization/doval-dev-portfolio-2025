import type React from "react";
import type { Metadata } from "next";
import { Open_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const openSans = Open_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-open-sans",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jetbrains-mono",
});

export const metadata: Metadata = {
  title: "doval.dev - Senior Full-Stack Product Engineer",
  description:
    "Senior full-stack product engineer with a master's in design. Interfaces that make complex systems understandable and easy to use.",
  generator: "Next.js",
  metadataBase: new URL("https://doval.dev"),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${openSans.variable} ${jetbrainsMono.variable} antialiased`}
      data-scroll-behavior="smooth"
    >
      {/* Fixed CSS class spacing - added spaces between classes */}
      <body className="bg-dark-primary text-light-primary min-h-screen font-sans">
        {children}
      </body>
    </html>
  );
}
