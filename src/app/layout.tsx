import type { Metadata } from "next";
import "./globals.css";
import BottomNav from "@/components/BottomNav";
import { AuthProvider } from "@/context/AuthContext";
import { FavoritesProvider } from "@/context/FavoritesContext";
import { LanguageProvider } from "@/context/LanguageContext";

/**
 * Typeface: SF Pro via the system stack (DS 3.0, Apple HIG) — see
 * --font-sans in globals.css. SF Pro is not licensed for web
 * embedding; the stack renders real SF on Apple devices.
 */
export const metadata: Metadata = {
  title: {
    default: "Stoop. — Good finds, near you.",
    template: "%s | Stoop.",
  },
  description:
    "Stoop is the second-hand furniture marketplace in Lisbon. Sell, find or give away furniture by chatting with Boxie.",
  metadataBase: new URL("https://stoop-sand.vercel.app"),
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
    <html lang="en" className="h-full antialiased">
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
              <main id="conteudo" className="flex-1 pb-[104px]">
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
