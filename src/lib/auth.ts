import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { esAdminGlobal } from "@/lib/adminGlobal";
import { prisma } from "@/lib/prismaClient";
import type { RolUsuario } from "@/types/Usuario";

/**
 * Login con Google (Auth.js v5), estrategia JWT: la sesion es una cookie firmada
 * con AUTH_SECRET y se verifica sin ir a la base, asi `src/proxy.ts` la puede
 * chequear en cada request. El adapter de Prisma solo persiste `User`/`Account`
 * (vincula la cuenta de Google con la fila de `users`).
 *
 * No hay alta libre: solo entra un email que ya existe en `users` y esta activo.
 * El primer administrador lo crea `prisma/seed.mjs` (variable ADMIN_EMAIL); los
 * profesores los da de alta el administrador en la pantalla Usuarios (respaldo:
 * `npm run usuarios -- agregar <email>`). El callback `signIn` corta el
 * flujo antes de que el adapter cree un `User` para cualquier cuenta de Google.
 *
 * El rol viaja en el JWT y se revalida contra `users` cada REVALIDAR_USUARIO_MS:
 * desactivar o quitar un usuario corta su sesion abierta en ese plazo.
 *
 * `allowDangerousEmailAccountLinking`: sin esto Auth.js rechaza el primer login
 * (`OAuthAccountNotLinked`) de un `User` precargado que todavia no tiene
 * `Account`. Es seguro porque Google verifica el email y `signIn` exige que exista.
 */
const REVALIDAR_USUARIO_MS = 5 * 60_000;
const usuariosVerificados = new Map<string, { rol: RolUsuario; en: number }>();

/**
 * Rol del usuario si sigue existiendo y activo; si no, `null`. Cache en memoria
 * por instancia: el callback `jwt` corre en cada request y no puede ir a la base cada vez.
 */
async function rolHabilitado(userId: string): Promise<RolUsuario | null> {
  const verificado = usuariosVerificados.get(userId);
  if (verificado && Date.now() - verificado.en < REVALIDAR_USUARIO_MS) return verificado.rol;
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { rol: true, activo: true },
  });
  if (!user?.activo) {
    usuariosVerificados.delete(userId);
    return null;
  }
  usuariosVerificados.set(userId, { rol: user.rol, en: Date.now() });
  return user.rol;
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  providers: [Google({ allowDangerousEmailAccountLinking: true })],
  pages: { signIn: "/login", error: "/login" },
  callbacks: {
    async signIn({ user }) {
      if (!user.email) return false;
      const email = user.email.toLowerCase();
      const existing = await prisma.user.findUnique({
        where: { email },
        select: { activo: true },
      });
      if (existing?.activo) return true;
      if (existing) {
        console.warn(`[auth] Login rechazado: el usuario "${email}" esta desactivado.`);
        return `/login?error=Inactivo&email=${encodeURIComponent(email)}`;
      }
      console.warn(`[auth] Login rechazado: el mail "${email}" no existe en users.`);
      // Devolver una URL (en vez de `false`) hace que Auth.js redirija ahi:
      // asi el login puede mostrar con que email se intento entrar.
      return `/login?error=AccessDenied&email=${encodeURIComponent(email)}`;
    },
    async jwt({ token, user }) {
      if (user?.id) token.sub = user.id;
      // Sin esto, desactivar un usuario no cortaria su sesion: el JWT vale 30 dias.
      // Devolver `null` borra la sesion.
      const rol = token.sub ? await rolHabilitado(token.sub) : null;
      if (!rol) return null;
      // El administrador global (ADMIN_EMAIL) es administrador aunque en la base figure otro rol.
      token.adminGlobal = esAdminGlobal(token.email);
      token.rol = token.adminGlobal ? "ADMINISTRADOR" : rol;
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.sub) session.user.id = token.sub;
      if (session.user) {
        session.user.rol = token.rol ?? "PROFESOR";
        session.user.isAdmin = token.rol === "ADMINISTRADOR";
        session.user.adminGlobal = !!token.adminGlobal;
      }
      return session;
    },
  },
});
