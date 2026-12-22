import { Bagel_Fat_One, Instrument_Sans } from "next/font/google";
import FlightScrollbar from "@/components/FlightScrollbar";
import Help from "@/components/Help";
import Loader from "@/components/Loader";
import { prefsScript } from "@/lib/prefs";
import "./globals.css";

const bagel = Bagel_Fat_One({ variable: "--font-bagel", weight: "400", subsets: ["latin"] });
const instrument = Instrument_Sans({ variable: "--font-instrument", subsets: ["latin"] });

export const metadata = {
  title: { default: "Berangkat: to-do list bertenaga jetpack", template: "%s | Berangkat" },
  authors: [{ name: "William Alexia Christian" }],
  description: "Catat tugasmu. Setiap satu selesai, si berang terbang makin dekat ke bulan.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="id"
      data-theme="light"
      suppressHydrationWarning
      className={`${bagel.variable} ${instrument.variable} antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: prefsScript }} />
      </head>
      <body className="font-sans">
        <Loader />
        {children}
        <FlightScrollbar />
        <Help />
      </body>
    </html>
  );
}
