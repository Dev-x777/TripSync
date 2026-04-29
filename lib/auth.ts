import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { getServerSession } from "next-auth";

import { authSecret } from "@/lib/auth-constants";
import { hasConfiguredDatabase } from "@/lib/database-config";
import { authenticateDemoUser, getDemoUserById } from "@/lib/demo-store";
import dbConnect from "@/lib/mongoose";
import User from "@/models/User";

const hasDatabaseConfig = hasConfiguredDatabase();

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  secret: authSecret,
  providers: [
    CredentialsProvider({
      name: "Email & Password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials.password) {
          return null;
        }

        if (!hasDatabaseConfig) {
          return authenticateDemoUser(credentials.email, credentials.password);
        }

        await dbConnect();
        
        const user = await User.findOne({
          email: credentials.email.toLowerCase(),
        }).lean();

        if (!user || (user as any).bannedAt) {
          return null;
        }

        const isValid = await bcrypt.compare(credentials.password, user.passwordHash);

        if (!isValid) {
          return null;
        }

        return {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          role: user.role,
          contributorScore: user.contributorScore,
          bannedAt: (user as any).bannedAt,
        } as any;
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role;
        token.contributorScore = (user as any).contributorScore;
        token.bannedAt = (user as any).bannedAt ? new Date((user as any).bannedAt).toISOString() : null;
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as any;
        session.user.contributorScore = token.contributorScore as number;
        session.user.bannedAt = token.bannedAt as string | null;
      }

      return session;
    },
  },
};

export async function getCurrentSession() {
  return getServerSession(authOptions);
}

export async function getCurrentUser() {
  const session = await getCurrentSession();

  if (!session?.user?.id) {
    return null;
  }

  if (!hasDatabaseConfig) {
    return getDemoUserById(session.user.id);
  }

  await dbConnect();
  return User.findById(session.user.id).lean();
}
