import type { Metadata } from "next";
import "./globals.css"; // THIS IS THE MAGIC LINE THAT PLUGS IN OUR STYLES

export const metadata: Metadata = {
  title: "Oracle | AI Trading",
  description: "Your AI Trading Co-Pilot",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-[#050505] text-white antialiased">
        {children}
      </body>
    </html>
  );
}