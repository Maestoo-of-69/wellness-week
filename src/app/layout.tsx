import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin", "cyrillic"], display: "swap", variable: "--font-inter" });

export const metadata: Metadata = {
  // The title depends on the language, so Dashboard renders it.
  description: "Choose daily healthy habits, mark them for seven days and see your weekly progress.",
  openGraph: {
    title: "AVEGA Wellness Week: healthy habit tracker",
    description: "Choose daily healthy habits, mark them for seven days and see your weekly progress.",
    type: "website",
  },
};

// Runs before the first paint, so the saved theme and language never flash.
const bootScript = `try{var d=document.documentElement,s=localStorage,t=s.getItem("wellness-week-theme");
d.dataset.theme=t==="dark"||t==="light"?t:matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";
if(s.getItem("wellness-week-lang")==="ru")d.lang="ru";
if(s.getItem("wellness-week-lang"))d.dataset.restore=""}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} motion-safe:scroll-smooth`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
