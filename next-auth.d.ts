import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: "USER" | "REVIEWER" | "EDITOR" | "ADMIN";
      contributorScore: number;
      bannedAt?: string | null;
    } & DefaultSession["user"];
  }

  interface User {
    role: "USER" | "REVIEWER" | "EDITOR" | "ADMIN";
    contributorScore: number;
    bannedAt?: Date | null;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: "USER" | "REVIEWER" | "EDITOR" | "ADMIN";
    contributorScore: number;
    bannedAt?: string | null;
  }
}
