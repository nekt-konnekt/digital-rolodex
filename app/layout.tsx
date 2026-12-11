import type { Metadata } from "next";
import "./globals.css";
import "./workspace.css";
export const metadata: Metadata = {
  metadataBase: new URL("https://introdexhq.vercel.app"),
  title: "Introdex — Good connections deserve to be remembered.",
  description: "Scan business cards, note where you met, and get reminded to follow up. Free, works in your phone browser, nothing to install.",
  applicationName: "Introdex",
  openGraph: {
    title: "Introdex — Good connections deserve to be remembered.",
    description: "Scan business cards, note where you met, and get reminded to follow up. Free, works in your phone browser, nothing to install.",
    url: "https://introdexhq.vercel.app/",
    siteName: "Introdex",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Introdex — Good connections deserve to be remembered.",
    description: "Scan business cards, note where you met, and get reminded to follow up. Free, works in your phone browser, nothing to install.",
  },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><head><link rel="preconnect" href="https://fonts.googleapis.com"/><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin=""/><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&display=swap"/></head><body>{children}</body></html>; }
