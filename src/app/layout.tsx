import type { Metadata } from "next";
import type { ReactNode } from "react";

import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";

import Navbar from "@/components/layout/navbar";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Eventora",
  description:
    "Discover events, book tickets, and manage unforgettable experiences.",
};

type RootLayoutProps = {
  children: ReactNode;
};

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-screen flex-col bg-gradient-to-br from-violet-50 via-white to-pink-50">
        {/* Global Navigation */}
        <Suspense fallback={<NavbarSkeleton />}>
          <Navbar />
        </Suspense>

        {/* Main Application Content */}
        <div className="flex-1">{children}</div>
      </body>
    </html>
  );
}

const NavbarSkeleton = () => {
  return (
    <header className="border-b border-gray-200 bg-white">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <span className="text-2xl font-bold text-gray-900">Eventora</span>

        <span role="status" className="text-sm text-gray-500">
          Loading navigation...
        </span>
      </nav>
    </header>
  );
};
