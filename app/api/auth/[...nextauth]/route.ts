// app/api/auth/[...nextauth]/route.ts
// Catch-all Next.js App Router endpoint that handles:
// - POST /api/auth/callback/credentials (login)
// - POST /api/auth/signout             (logout)
// - GET  /api/auth/session             (get current session)

import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth";

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
