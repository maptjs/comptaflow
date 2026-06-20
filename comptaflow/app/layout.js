import "./globals.css";
import AppInit from "@/components/AppInit";

export const metadata = {
  title: "ComptaFlow — Document OS",
  description: "Plateforme de gestion documentaire pour cabinets comptables marocains"
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=Archivo:wght@500;600;700;800&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <AppInit />
        {children}
      </body>
    </html>
  );
}
