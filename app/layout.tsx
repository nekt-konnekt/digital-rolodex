import type { Metadata } from "next";
import "./globals.css";
import "./workspace.css";
export const metadata: Metadata = { title: "Introdex — Good connections deserve to be remembered.", description: "Capture business cards, organise professional connections and share your digital identity. Your people, remembered." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><head><link rel="preconnect" href="https://fonts.googleapis.com"/><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin=""/><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&display=swap"/></head><body>{children}</body></html>; }
