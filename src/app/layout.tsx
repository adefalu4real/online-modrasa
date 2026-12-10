
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://online-modrasa.vercel.app"),

  title: "Noorul Ilm Online Madrasah",

  description:
    "Personalised online Islamic education in Quran Studies, Arabic Language, and Islamic Studies.",

  openGraph: {
    title: "Noorul Ilm Online Madrasah",
    description:
      "Learn the Quran, Arabic Language, and Islamic Studies online with Noorul Ilm Online Madrasah.",
    url: "https://online-modrasa.vercel.app",
    siteName: "Noorul Ilm Online Madrasah",
    images: [
      {
        url: "/images/og-image.png",
        width: 1200,
        height: 630,
        alt: "Noorul Ilm Online Madrasah",
      },
    ],
    locale: "en_US",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "Noorul Ilm Online Madrasah",
    description:
      "Personalised online Islamic education in Quran Studies, Arabic Language, and Islamic Studies.",
    images: ["/images/og-image.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
