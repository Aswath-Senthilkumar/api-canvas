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
  icons: {
    icon: [
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [{ url: "/icon-192.png", sizes: "192x192", type: "image/png" }],
    other: [
      { rel: "icon", url: "/icon-192.png" },
      { rel: "icon", url: "/icon-256.png" },
      { rel: "icon", url: "/icon-48.png" },
      { rel: "icon", url: "/icon-96.png" },
      { rel: "icon", url: "/icon-144.png" },
    ],
  },
  manifest: "/manifest.json",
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
