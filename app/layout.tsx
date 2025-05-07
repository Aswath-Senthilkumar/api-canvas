import type React from "react";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { FirebaseProvider } from "@/lib/firebase/firebase-provider";
import { Header } from "@/components/header";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "API Canvas - Public API Explorer",
  description:
    "Explore and discover public APIs with a clean, searchable interface",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <FirebaseProvider>
            <div className="min-h-screen bg-background">
              <Header />
              {children}
              <footer className="border-t py-6">
                <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
                  <p>
                    API Canvas - Public API Explorer | Built with Next.js,
                    GraphQL, and Apollo Client
                  </p>
                </div>
              </footer>
            </div>
          </FirebaseProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
