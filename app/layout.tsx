import type { Metadata } from "next";
import { ApolloWrapper } from "@/components/apollo-provider";
import "./globals.css";

// We export metadata from layout — Next.js reads this and puts it in <head>
// This is how you set the browser tab title and SEO description
export const metadata: Metadata = {
  title: "LiefCare",
  description: "Less Hassle. More Care.",
};

// RootLayout wraps EVERY page in the app.
// {children} is whatever page.tsx (or any other page) returns.
// This is a SERVER component — ApolloWrapper handles the client boundary.
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <ApolloWrapper>{children}</ApolloWrapper>
      </body>
    </html>
  );
}
