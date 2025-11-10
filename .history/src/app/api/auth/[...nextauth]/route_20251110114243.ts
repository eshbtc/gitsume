import NextAuth, { type NextAuthOptions } from 'next-auth'
import { PrismaAdapter } from '@next-auth/prisma-adapter'
import { PrismaClient } from '@prisma/client'
import GitHubProvider from 'next-auth/providers/github'

const prisma = new PrismaClient()

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
      authorization: {
        params: {
          scope: 'read:user repo read:org'
        }
      }
    })
  ],
  callbacks: {
    async session({ session, token, user }) {
      if (session.user && user) {
        session.user.id = user.id
      }
      // Add access token and GitHub ID to session
      if (token) {
        session.accessToken = token.accessToken as string
        session.githubId = token.githubId as string
      }
      return session
    },
    async jwt({ token, account, profile }) {
      if (account && profile && 'id' in profile) {
        token.accessToken = account.access_token
        token.githubId = profile.id
      }
      return token
    }
  },
  pages: {
    signIn: '/auth/signin',
  },
}

const handler = NextAuth(authOptions)

export { handler as GET, handler as POST }
