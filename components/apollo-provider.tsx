// components/apollo-provider.tsx
// Why is this a separate file with "use client"?
// React Context (which ApolloProvider uses internally) only works in Client Components.
// Keeping this wrapper separate lets app/layout.tsx stay a Server Component
// (so `export const metadata` keeps working!).
"use client";

import { ApolloProvider } from "@apollo/client/react";
import { apolloClient } from "@/lib/apollo-client";

export function ApolloWrapper({ children }: { children: React.ReactNode }) {
  return <ApolloProvider client={apolloClient}>{children}</ApolloProvider>;
}
