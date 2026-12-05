// types/next-auth.d.ts
// TypeScript "module augmentation":
// By default, NextAuth's Session.user only has `name`, `email`, and `image`.
// This tells TypeScript that our session ALSO includes `id`, `role`, and `editPrivileges`.

import "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
  interface User {
    id: string;
    role: string;
    editPrivileges: string[];
  }

  interface Session {
    user: {
      id: string;
      email: string;
      name: string;
      role: string;
      editPrivileges: string[];
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: string;
    editPrivileges: string[];
  }
}
