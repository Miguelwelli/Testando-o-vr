import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: {
    default: "Nexus PS4 — Jogos, temas e homebrews em um só lugar",
    template: "%s | Nexus PS4",
  },
  description:
    "Catálogo organizado de jogos, temas e homebrews para PlayStation 4. Encontre projetos, acompanhe novidades e gerencie seus links em um painel próprio.",
  keywords: ["PS4", "PlayStation 4", "homebrew", "temas PS4", "jogos PS4", "catálogo"],
  openGraph: {
    title: "Nexus PS4 — Seu universo PS4 em um só lugar",
    description: "Jogos, temas e homebrews organizados por categoria, com painel próprio e descoberta automática.",
    locale: "pt_BR",
    type: "website",
    images: [{ url: "/images/hero-ps4.jpg", width: 1536, height: 1024, alt: "Nexus PS4" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Nexus PS4",
    description: "Jogos, temas e homebrews em um só lugar.",
    images: ["/images/hero-ps4.jpg"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#070912",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
