// middleware.ts
// Runs on the Edge BEFORE a page renders!
// NextAuth's `withAuth` checks the HttpOnly JWT cookie automatically:
// - If valid -> lets the request through to the page
// - If missing/expired -> redirects immediately to /login
//
// Notice we do NOT match `/api/graphql` here:
// APIs should return an error (GraphQLError), never an HTML redirect to /login!

export { default } from "next-auth/middleware";

export const config = {
  matcher: ["/", "/homes/:path*"],
};
