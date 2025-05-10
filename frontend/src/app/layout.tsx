import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Link from "next/link";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Weather & Property Insights",
  description: "Explore properties with weather data insights",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        {/* nav bar */}
        <nav className="bg-white shadow-lg">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex justify-between h-16">
              {/* left side of navbar --> logo and name */}
              <div className="flex">
                <div className="flex-shrink-0 flex items-center">
                  <Link href="/" className="text-xl font-bold text-gray-800">
                    Atmospheric Acres
                  </Link>
                </div>
                {/* main nav links */}
                <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
                  <Link href="/" className="inline-flex items-center px-1 pt-1 text-gray-900">
                    Home
                  </Link>
                  <Link href="/search" className="inline-flex items-center px-1 pt-1 text-gray-500 hover:text-gray-900">
                    Search
                  </Link>
                  <Link href="/listings" className="inline-flex items-center px-1 pt-1 text-gray-500 hover:text-gray-900">
                    Listings
                  </Link>
                  <Link href="/weather-impact" className="inline-flex items-center px-1 pt-1 text-gray-500 hover:text-gray-900">
                    Weather Impact
                  </Link>
                  <Link href="/regional-trends" className="inline-flex items-center px-1 pt-1 text-gray-500 hover:text-gray-900">
                    Regional Trends
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </nav>
        {/* main content area w/ responsive padding */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>
      </body>
    </html>
  );
}
