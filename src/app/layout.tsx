import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "./globals.css";
import { AuthProvider } from "@/contexts/AuthContext";

export const metadata: Metadata = {
  title: "Smart Expense Tracker - Manage Your Finances",
  description: "A modern expense tracker application with intelligent insights and analytics",
  keywords: ["expense tracker", "finance", "budget", "analytics", "Next.js", "TypeScript"],
  authors: [{ name: "Smart Expense Tracker" }],
  icons: {
    icon: "/icon.svg",
  },
  openGraph: {
    title: "Smart Expense Tracker",
    description: "Manage your finances with intelligent insights",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Smart Expense Tracker",
    description: "Manage your finances with intelligent insights",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`antialiased bg-background text-foreground`}
      >
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
