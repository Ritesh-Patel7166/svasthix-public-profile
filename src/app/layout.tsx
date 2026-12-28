import type { Metadata } from "next";
import {
  Plus_Jakarta_Sans,
  Inter,
  Lora,
  Source_Serif_4,
  DM_Sans,
  Outfit,
  Archivo,
  Bitter,
} from "next/font/google";
import "./globals.css";
import "../styles/hospital-portal.scss";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const lora = Lora({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-lora",
  display: "swap",
});

const sourceSerif4 = Source_Serif_4({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-source-serif-4",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-outfit",
  display: "swap",
});

const archivo = Archivo({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-archivo",
  display: "swap",
});

const bitter = Bitter({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-bitter",
  display: "swap",
});

const fontClasses = [
  plusJakartaSans.variable,
  inter.variable,
  lora.variable,
  sourceSerif4.variable,
  dmSans.variable,
  outfit.variable,
  archivo.variable,
  bitter.variable,
].join(" ");

export const metadata: Metadata = {
  title: "Doctors & Appointments | Svasthix",
  description:
    "View doctors, check live availability, and book your appointment online with instant token confirmation.",
  icons: {
    icon: "https://assets.svasthix.com/assets/Svasthix_logo_1.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={fontClasses}>
      <body>{children}</body>
    </html>
  );
}
