import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Introdex — Good connections deserve to be remembered.", description: "Capture business cards, organise professional connections and share your digital identity. Your people, remembered." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
