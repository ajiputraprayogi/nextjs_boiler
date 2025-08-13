import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const user = await prisma.users.findUnique({
          where: { email: credentials.email },
          include: {
            user_roles: {
              include: {
                roles: {
                  include: {
                    role_has_permissions: {
                      include: {
                        permissions: true,
                      },
                    },
                  },
                },
              },
            },
          },
        });

        if (!user) return null;

        const isValid = await bcrypt.compare(credentials.password, user.password);
        if (!isValid) return null;

        // Kumpulkan permissions unik dari semua role user
        const permissionsSet = new Set<string>();
        user.user_roles.forEach((userRole) => {
          userRole.roles.role_has_permissions.forEach((rolePerm) => {
            permissionsSet.add(rolePerm.permissions.name);
          });
        });

        // Return objek user untuk disimpan di JWT
        return {
          id: user.id,
          nama: user.nama,
          email: user.email,
          roles: user.user_roles.map((ur) => ur.roles.name),
          permissions: Array.from(permissionsSet),
        };
      },
    }),
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.nama = user.nama;
        token.email = user.email;
        token.roles = user.roles;
        token.permissions = user.permissions;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user = {
          id: token.id,
          nama: token.nama,
          email: token.email,
          roles: token.roles,
          permissions: token.permissions,
        };
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
