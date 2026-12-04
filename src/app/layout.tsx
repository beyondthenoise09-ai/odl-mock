import type { Metadata } from "next";
import { Inter, Noto_Sans_Oriya } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/components/LanguageProvider";
import { AuthProvider } from "@/components/AuthProvider";
import { AppShell } from "@/components/AppShell";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const oriya = Noto_Sans_Oriya({
  subsets: ["oriya"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-oriya",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ODL MOCK — Your Board Exam. Before the Board Exam.",
  description:
    "ODL MOCK by ODISHA LEARNERS: Bilingual (Odia + English) syllabus, books, chapter-wise MCQ practice, sample papers, PYQ bank, and mock tests for Odisha board students.",
  openGraph: {
    title: "ODL MOCK — ODISHA LEARNERS",
    description: "Your Board Exam. Before the Board Exam.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${oriya.variable}`}>
      <body className="font-sans antialiased bg-background text-ink">
        <LanguageProvider>
          <AuthProvider>
            <AppShell>{children}</AppShell>
          </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
