import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});


export const metadata: Metadata = {
  title: "BGremover - AI Background Removal SaaS",
  description: "Instantly remove backgrounds from images with professional precision using advanced AI. High-definition transparent PNG downloads.",
  keywords: ["AI", "background removal", "remove bg", "transparent image", "SaaS", "design tool"],
  authors: [{ name: "BGremover Team" }],
};

import { ThemeProvider } from "@/components/dashboard/ThemeProvider";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html
        lang="en"
        className={`${inter.variable} font-sans h-full antialiased`}
        suppressHydrationWarning
      >
        <body className="min-h-full flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-50 selection:bg-indigo-500 selection:text-white">
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            enableSystem
            disableTransitionOnChange
          >
            {children}
            <Toaster position="top-right" closeButton theme="dark" richColors />
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}


