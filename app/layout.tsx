import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Rolodex — Your people, remembered.", description: "A thoughtful home for every professional connection. Capture, organise and grow your network." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
