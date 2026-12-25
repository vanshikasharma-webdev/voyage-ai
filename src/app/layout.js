
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

export const metadata = {
  title: {
    default: "VOYAGE AI | Discover More. Travel Further.",
    template: "%s | VOYAGE AI",
  },
  description:
    "Plan extraordinary journeys with VOYAGE AI. Discover destinations, explore experiences and create personalized AI-powered travel itineraries.",
  applicationName: "VOYAGE AI",
  keywords: [
    "AI Travel Planner",
    "Travel Itinerary",
    "Smart Travel Planning",
    "Travel Destinations",
    "AI Trip Generator",
  ],
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${dmSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
