import { AuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import UserLogin from "@/libs/userLogIn";

export const authOptions: AuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email", placeholder: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, req) {
        if (!credentials) return null;
        try {
          const response = await UserLogin(credentials.email, credentials.password);
          // Backend returns { success: true, token, user }
          if (response?.success && response?.token) {
            // If user data exists in response, use it. Otherwise, just return an object with email
            const userData = response.user || { email: credentials.email };
            return {
              ...userData,
              token: response.token
            };
          }
          console.error('Invalid login response:', response);
          return null;
        } catch (error) {
          console.error('Login error:', error);
          return null;
        }
      }
    }),
  ],
  session: { strategy: "jwt" },
  callbacks: {
    async jwt({ token, user }: any) {
      if (user) {
        token.id = (user as any).id || token.sub;
        token.name = (user as any).name || '';
        token.email = (user as any).email || token.email;
        token.role = (user as any).role || 'user';
        if ((user as any).token) token.accessToken = (user as any).token;
      }
      return token;
    },
    async session({ session, token }: any) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.name = (token.name as string) || '';
        session.user.email = token.email as string;
        session.user.role = (token.role as string) || 'user';
        session.user.token = token.accessToken as string;
      }
      return session;
    },
  },

  pages: {
    signIn: "/login", // บอก NextAuth ว่าถ้าจะ Login ให้มาที่หน้านี้
  },
};