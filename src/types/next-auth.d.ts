// src/types/next-auth.d.ts
import NextAuth, { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: "USER" | "ACCOUNTANT" | "ADMIN" | "CARETAKER";
    } & DefaultSession["user"];
  }

  interface User {
    role: "USER" | "ACCOUNTANT" | "ADMIN" | "CARETAKER";
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: "USER" | "ACCOUNTANT" | "ADMIN" | "CARETAKER";
  }
}
