import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VibeAI — Clone Your Vibe",
  description: "Transform any video with AI-powered face & style transfer. Upload your video, pick a reference, and watch the magic happen.",
  keywords: ["AI video", "face swap", "style transfer", "video clone", "AI clone"],
  openGraph: {
    title: "VibeAI — Clone Your Vibe",
    description: "Transform any video with AI-powered face & style transfer.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-white text-[#171717]">
        {children}
      </body>
    </html>
  );
}
