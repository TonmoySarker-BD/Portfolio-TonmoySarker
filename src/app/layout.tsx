import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";
import { getSetting } from "@/actions/settings";
import { ThemeProvider } from "@/components/theme-provider";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

export async function generateMetadata(): Promise<Metadata> {
  const faviconResult = await getSetting("faviconUrl");
  const faviconUrl = faviconResult.success && faviconResult.data ? faviconResult.data : null;

  return {
    title: {
      template: "%s | Tonmoy Sarker",
      default: "Tonmoy Sarker | Software Programmer",
    },
    description:
      "Portfolio of Tonmoy Sarker, Software Programmer at Cansoft Technology based in Bogura, Bangladesh.",
    openGraph: {
      type: "website",
      locale: "en_US",
      url: "https://tonmoysarker.com",
      siteName: "Tonmoy Sarker",
      title: "Tonmoy Sarker | Software Programmer",
      description:
        "Portfolio of Tonmoy Sarker, Software Programmer at Cansoft Technology based in Bogura, Bangladesh.",
    },
    twitter: {
      card: "summary_large_image",
      title: "Tonmoy Sarker | Software Programmer",
      description:
        "Portfolio of Tonmoy Sarker, Software Programmer at Cansoft Technology.",
      creator: "@tonmoysarkerbd",
    },
    icons: {
      // Use the DB-stored URL if set, otherwise fall back to the logo in /public
      icon: faviconUrl ?? "/TonmoySarkerlogo.png",
      apple: faviconUrl ?? "/TonmoySarkerlogo.png",
    },
  };
}

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Tonmoy Sarker",
  jobTitle: "Software Programmer",
  worksFor: {
    "@type": "Organization",
    name: "Cansoft Technology",
  },
  url: "https://tonmoysarker.com",
  sameAs: [
    "https://github.com/TonmoySarker-BD",
    "https://linkedin.com/in/tonmoysarkerbd",
    "https://twitter.com/tonmoysarkerbd",
    "https://facebook.com/tonmoysarkerbd",
  ],
  address: {
    "@type": "PostalAddress",
    addressLocality: "Bogura",
    addressRegion: "Rajshahi",
    addressCountry: "Bangladesh",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Fetch directly in the layout so the <link> tag is always in the HTML,
  // bypassing any metadata caching. Falls back to the logo in /public.
  const faviconResult = await getSetting("faviconUrl");
  const faviconHref =
    faviconResult.success && faviconResult.data
      ? faviconResult.data
      : "/TonmoySarkerlogo.png";

  const themeInitScript = `
    (function() {
      try {
        var stored = localStorage.getItem('theme');
        var theme = (stored === 'light' || stored === 'dark' || stored === 'system') ? stored : 'system';
        var isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
        document.documentElement.classList.toggle('dark', isDark);
        document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
      } catch (e) {}
    })();
  `;

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        {/* Dynamic favicon — injected directly so it always reflects the DB value */}
        <link rel="icon" href={faviconHref} />
        <link rel="apple-touch-icon" href={faviconHref} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
        />
      </head>
      <body className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased bg-background text-foreground dark:bg-[#06070b] dark:text-slate-100`}>
        <ThemeProvider defaultTheme="system">
          {children}
          <Toaster position="top-right" />
        </ThemeProvider>
      </body>
    </html>
  );
}
