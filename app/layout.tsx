import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SUBLEVEL 404",
  description: "An unanswered signal from below the service level.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
