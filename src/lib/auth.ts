import NextAuth from 'next-auth';
import GitHub from 'next-auth/providers/github';
import Credentials from 'next-auth/providers/credentials';
import { DrizzleAdapter } from '@auth/drizzle-adapter';
import { db } from '@/db';
import { users, accounts, verificationTokens as verificationTokens } from '@/db/schema';
import { eq } from 'drizzle-orm';

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: DrizzleAdapter(db, {
    usersTable: users,
    accountsTable: accounts,
    verificationTokensTable: verificationTokens,
  }),
  session: { strategy: 'jwt' },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  providers: [
    GitHub({
      clientId: process.env.AUTH_GITHUB_ID,
      clientSecret: process.env.AUTH_GITHUB_SECRET,
      allowDangerousEmailAccountLinking: true,
    }),
    Credentials({
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const devEmail = process.env.DEV_ADMIN_EMAIL?.trim();
        const devPassword = process.env.DEV_ADMIN_PASSWORD;

        if (!devEmail || !devPassword) {
          return null;
        }

        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const inputEmail = (credentials.email as string).trim();
        const inputPassword = credentials.password as string;

        if (inputEmail !== devEmail || inputPassword !== devPassword) {
          return null;
        }

        return {
          id: 'dev-admin',
          name: 'Tonmoy Sarker',
          email: devEmail,
          role: 'admin',
        };
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === 'github') {
        if (!user.email) return '/login?error=RegistrationClosed';

        const existingUser = await db.query.users.findFirst({
          where: eq(users.email, user.email),
        });

        if (!existingUser) return '/login?error=RegistrationClosed';
      }

      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        (token as Record<string, unknown>).role = (user as unknown as Record<string, unknown>).role;
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
        (session.user as unknown as Record<string, unknown>).role = (token as Record<string, unknown>).role;
      }
      return session;
    },
  },
});
