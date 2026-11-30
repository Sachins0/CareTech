// lib/apollo-client.ts
// Creates the Apollo Client instance used in the browser.
// It has two core pieces:
// 1. HttpLink: tells Apollo WHERE to send GraphQL requests (/api/graphql)
// 2. InMemoryCache: stores query results locally by type + id (e.g. CareHome:cmx1...)
//    so navigating back to a page is instant without hitting the server again.

import { ApolloClient, HttpLink, InMemoryCache } from "@apollo/client";

export const apolloClient = new ApolloClient({
  link: new HttpLink({
    uri: "/api/graphql",
  }),
  cache: new InMemoryCache(),
});
