import { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, EB_Garamond, Montserrat, Crimson_Text } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import { PWARegister } from "@/components/shared/PWARegister";
import { BarraInferior } from "@/components/shared/BarraInferior";
import { ToastHost } from "@/components/shared/ToastHost";
import { InstallAppBanner } from "@/components/shared/InstallAppBanner";
import Header from "@/components/shared/Header";
import Footer from "@/components/shared/Footer";
import { JsonLd } from "@/components/shared/JsonLd";
import { siteConfig, absoluteUrl } from "@/config/site";
import { AuthProvider } from "@/components/shared/AuthProvider";


const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const ebGaramond = EB_Garamond({
  variable: "--font-eb-garamond",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
});

// Fonte do leitor (Bíblia, Catecismo, novenas): antes vinha de um @import bloqueante do CSS.
const crimsonText = Crimson_Text({
  variable: "--font-crimson",
  subsets: ["latin"],
  weight: ["400", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} — Liturgia Diária, Bíblia, Santos e Orações`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: [...siteConfig.keywords],
  authors: [{ name: siteConfig.name, url: siteConfig.url }],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  applicationName: siteConfig.name,
  category: "religion",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    url: siteConfig.url,
    siteName: siteConfig.name,
    title: `${siteConfig.name} — Liturgia Diária, Bíblia, Santos e Orações`,
    description: siteConfig.description,
    images: [
      {
        url: absoluteUrl("/opengraph-image"),
        width: 1200,
        height: 630,
        alt: siteConfig.name,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} — Liturgia Diária, Bíblia, Santos e Orações`,
    description: siteConfig.description,
    images: [absoluteUrl("/opengraph-image")],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: siteConfig.name,
  },
  icons: {
    icon: [
      { url: "/images/favicon-16.png", sizes: "16x16", type: "image/png" },
      { url: "/images/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/images/favicon-48.png", sizes: "48x48", type: "image/png" },
    ],
    apple: "/images/icon-180.png",
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: siteConfig.name,
  alternateName: "Meu Canto Catolico",
  url: siteConfig.url,
  logo: absoluteUrl("/images/icon-512.png"),
  description: siteConfig.description,
  sameAs: [],
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: siteConfig.name,
  alternateName: "Meu Canto Catolico",
  url: siteConfig.url,
  inLanguage: "pt-BR",
  description: siteConfig.description,
  potentialAction: {
    "@type": "SearchAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: `${siteConfig.url}/santos?busca={search_term_string}`,
    },
    "query-input": "required name=search_term_string",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#c9a84c" },
    { media: "(prefers-color-scheme: dark)", color: "#171412" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

// O layout não lê cookies/sessão (o SessionProvider busca a sessão no cliente), então
// as páginas podem ser estáticas com ISR. Este teto vale para todas as páginas, porque
// o Next usa o menor revalidate entre layout e página: quem muda mais rápido que isso
// (ex.: a home) define o próprio. O teto mantém atualizado o ano do rodapé.
export const revalidate = 604800;

const SCRIPT_TEMA_ESCURO = `(function(){try{var t=localStorage.getItem("tema");if(t==="escuro"||(t!=="claro"&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    // suppressHydrationWarning: /tema-liturgico.js define data-liturgical-color antes da hidratação.
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        {/* Síncrono de propósito: aplica a cor do dia antes da pintura, sem piscar o tema padrão. */}
        {/* eslint-disable-next-line @next/next/no-sync-scripts */}
        <script src="/tema-liturgico.js" />
        {/* Tema claro/escuro: também antes da pintura. Sem escolha salva, segue o sistema. */}
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_TEMA_ESCURO }} />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} ${ebGaramond.variable} ${montserrat.variable} ${crimsonText.variable} antialiased bg-background text-foreground min-h-screen flex flex-col pb-[var(--barra-inferior)]`}>
        <a
          href="#conteudo"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-lg focus:bg-strong focus:px-4 focus:py-2 focus:font-semibold focus:text-on-strong"
        >
          Pular para o conteúdo
        </a>
        <div className="liturgical-bg" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <JsonLd data={organizationJsonLd} />
        <JsonLd data={websiteJsonLd} />
        <AuthProvider>
          <Header />
          <main id="conteudo" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </main>
          <Footer />
          <BarraInferior />
        </AuthProvider>
        <ToastHost />
        <PWARegister />
        <InstallAppBanner />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}