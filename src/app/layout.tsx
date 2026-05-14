import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "LifeOS · Sube de nivel en la vida real",
  description:
    "LifeOS convierte tus hábitos, estudios, entrenamiento y objetivos en un sistema RPG inteligente. Gana XP, sube de nivel y mejora tu vida real.",
  metadataBase: new URL("https://lifeos.app"),
  openGraph: {
    title: "LifeOS · Sube de nivel en la vida real",
    description: "El sistema operativo gamificado para tu vida.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0B0F17",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={inter.variable}>
      <body className="min-h-screen bg-bg font-sans text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
