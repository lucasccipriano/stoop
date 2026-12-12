import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import "./globals.css";
import BottomNav from "@/components/BottomNav";
import { AuthProvider } from "@/context/AuthContext";
import { FavoritesProvider } from "@/context/FavoritesContext";
import { LanguageProvider } from "@/context/LanguageContext";

/**
 * Font resolved from the Figma UI file (QsaunIDhEukS4Ac8ru8dp6): DM Sans,
 * not Inter as the Design System brief said (see DECISIONS.md).
 */
const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "Stoop. — Good finds, near you.",
    template: "%s | Stoop.",
  },
  description:
    "Stoop is the second-hand furniture marketplace in Lisbon. Sell, find or give away furniture by chatting with Boxie.",
  metadataBase: new URL("http://localhost:3002"),
  openGraph: {
    siteName: "Stoop.",
    type: "website",
    locale: "en_GB",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${dmSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-page text-ink">
        <LanguageProvider>
          <AuthProvider>
            <FavoritesProvider>
              <a
                href="#conteudo"
                className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-ink focus:px-4 focus:py-2 focus:text-white"
              >
                Skip to content
              </a>
              <main id="conteudo" className="flex-1 pb-28">
                {children}
              </main>
              <BottomNav />
            </FavoritesProvider>
          </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
