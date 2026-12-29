import type { Metadata, Viewport } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { ThemeApplier } from "@/components/layout/ThemeApplier";

const schibsted = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-schibsted" });

export const metadata: Metadata = {
  title: "socialNET",
  description: "See what people are saying about a brand, spot trouble early and decide what to do next.",
};

export const viewport: Viewport = { themeColor: "#eef2f3" };

// Sets a saved dark theme before the first paint, so the page never flashes white.
const savedTheme = `try{if(JSON.parse(localStorage.getItem("socialnet-ui-prefs")).state.theme==="dark")document.documentElement.dataset.theme="dark"}catch{}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" className={schibsted.variable} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: savedTheme }} />
        <Providers>
          <ThemeApplier />
          {children}
        </Providers>
      </body>
    </html>
  );
}
