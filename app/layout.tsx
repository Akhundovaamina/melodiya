import type { Metadata, Viewport } from "next";
import "@fontsource/bodoni-moda/latin-400.css";
import "@fontsource/bodoni-moda/latin-ext-400.css";
import "@fontsource/bodoni-moda/latin-400-italic.css";
import "@fontsource/bodoni-moda/latin-ext-400-italic.css";
import "@fontsource/bodoni-moda/latin-500.css";
import "@fontsource/bodoni-moda/latin-ext-500.css";
/* Bodoni Moda-da kiril yoxdur — RU üçün kiril hərfləri Playfair Display-dən gəlir */
import "@fontsource/playfair-display/cyrillic-400.css";
import "@fontsource/playfair-display/cyrillic-400-italic.css";
import "@fontsource/hanken-grotesk/latin-400.css";
import "@fontsource/hanken-grotesk/latin-ext-400.css";
import "@fontsource/manrope/cyrillic-400.css";
import "@fontsource/hanken-grotesk/latin-600.css";
import "@fontsource/hanken-grotesk/latin-ext-600.css";
import "@fontsource/manrope/cyrillic-600.css";
import "@fontsource/hanken-grotesk/latin-700.css";
import "@fontsource/hanken-grotesk/latin-ext-700.css";
import "@fontsource/manrope/cyrillic-700.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "@fontsource/ibm-plex-mono/latin-ext-400.css";
import "@fontsource/ibm-plex-mono/cyrillic-400.css";
import "@fontsource/ibm-plex-mono/latin-700.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Melodiya — İlk not səndən",
  description: "Bakıda musiqi məktəbi. 7 yaşdan (gitara, tar və kamança üçün 9 yaşdan) hər kəs üçün piano, gitara, tar, kamança, skripka, nağara və vokal. Pulsuz sınaq dərsi.",
  icons: { icon: "/favicon.svg" },
};

export const viewport: Viewport = { themeColor: "#121212", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="az">
      <body>{children}</body>
    </html>
  );
}
