import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Solar Night Map",
  description: "3D solar panel map proof of concept",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="min-h-full" suppressHydrationWarning>
      <body
        className="min-h-full bg-[#05070d] text-slate-100 antialiased"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
