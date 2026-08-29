import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: {
    template: "%s | Tonmoy Sarker",
    default: "Tonmoy Sarker | Software Programmer",
  },
  description: "Portfolio of Tonmoy Sarker, Software Programmer at Cansoft Technology based in Bogura, Bangladesh.",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://tonmoysarker.com",
    siteName: "Tonmoy Sarker",
    title: "Tonmoy Sarker | Software Programmer",
    description: "Portfolio of Tonmoy Sarker, Software Programmer at Cansoft Technology based in Bogura, Bangladesh.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Tonmoy Sarker | Software Programmer",
    description: "Portfolio of Tonmoy Sarker, Software Programmer at Cansoft Technology.",
    creator: "@tonmoysarkerbd",
  },
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
};

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  "name": "Tonmoy Sarker",
  "jobTitle": "Software Programmer",
  "worksFor": {
    "@type": "Organization",
    "name": "Cansoft Technology"
  },
  "url": "https://tonmoysarker.com",
  "sameAs": [
    "https://github.com/TonmoySarker-BD",
    "https://linkedin.com/in/tonmoysarkerbd",
    "https://twitter.com/tonmoysarkerbd",
    "https://facebook.com/tonmoysarkerbd"
  ],
  "address": {
    "@type": "PostalAddress",
    "addressLocality": "Bogura",
    "addressRegion": "Rajshahi",
    "addressCountry": "Bangladesh"
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
        />
      </head>
      <body className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased`}>
        {children}
        <Toaster position="top-right" />
      </body>
    </html>
  );
}
