import './globals.css'; // or import '../styles/globals.css';
import 'leaflet/dist/leaflet.css';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html>
      <head>
        <title>Krishi sakhi</title>
      </head>
      <body>{children}</body>
    </html>
  );
}
