// lib/auth.ts
// Central NextAuth configuration shared by:
// 1. app/api/auth/[...nextauth]/route.ts (login/logout endpoints)
// 2. app/api/graphql/route.ts (getServerSession reads the logged-in user!)

import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";

export const authOptions: NextAuthOptions = {
  // Store sessions in an encrypted HttpOnly JWT cookie (stateless, fast, XSS-safe)
  session: {
    strategy: "jwt",
  },
  // Custom login page URL (we'll build app/login/page.tsx in Step 3!)
  pages: {
    signIn: "/login",
  },
  providers: [
    CredentialsProvider({
      name: "Staff Login",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      // TODO (Task 1): Implement `authorize(credentials)`!
      // Steps:
      // 1. If `!credentials?.email || !credentials?.password`, return `null`.
      // 2. Find the user in PostgreSQL: `await prisma.staffUser.findUnique({ where: { email: credentials.email } })`
      // 3. If `!user || user.password !== credentials.password`, return `null`.
      // 4. Otherwise return: `{ id: user.id, email: user.email,  }`
      async authorize(credentials) {
        if(!credentials?.email || !credentials?.password) return null;
        const user = await prisma.staffUser.findUnique({
          where: {email: credentials.email}
        })
        if(!user || user.password !== credentials.password) return null;
        return {
          id: user.id,
          email: user.email,
          name: user.name, 
          role: user.role, 
          editPrivileges: user.editPrivileges
        }
      },
    }),
  ],
  callbacks: {
    // Runs whenever a JWT is created (on sign-in) or updated
    async jwt({ token, user }) {
      // TODO (Task 2a): When `user` is present (first sign-in), copy
      // `user.id`, `user.role`, and `user.editPrivileges` onto `token`!
      if(user) {
        token.id = user.id;
        token.role = user.role;
        token.editPrivileges = user.editPrivileges
      }
      return token;
    },
    // Runs whenever useSession() or getServerSession() is called
    async session({ session, token }) {
      // TODO (Task 2b): Copy `token.id`, `token.role`, and `token.editPrivileges`
      // onto `session.user` (check `if (session.user)` first)!
      if(session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.editPrivileges = token.editPrivileges;
      }
      return session;
    },
  },
};
