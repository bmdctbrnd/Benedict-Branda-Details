import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Benedict Ian D. Branda | Software Development Engineer in Test",
  description:
    "SDET portfolio featuring experience in web and API automation, Playwright, Selenium WebDriver, CI/CD, and AI-assisted quality assurance.",
  icons: {
    icon: "/favicon.svg",
  },
  openGraph: {
    title: "Software Development Engineer in Test | SDET Portfolio",
    description:
      "Experience in web and API automation, CI/CD quality workflows, and AI-assisted QA.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
