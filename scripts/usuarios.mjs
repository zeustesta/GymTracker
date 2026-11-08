// Gestion de usuarios habilitados para loguearse (tabla `users`).
// El login con Google solo deja entrar emails que existan aca y esten activos (ver src/lib/auth.ts).
// Respaldo de consola: lo normal es gestionarlos desde la pantalla Usuarios (rol Administrador).
//
//   npm run usuarios -- listar
//   npm run usuarios -- agregar profesor@gmail.com "Nombre Apellido" [--admin]
//   npm run usuarios -- desactivar profesor@gmail.com
//   npm run usuarios -- activar profesor@gmail.com
//
// Usa DIRECT_URL (o DATABASE_URL) de .env.local, o de las variables de entorno.
// Desactivar corta una sesion abierta en 5 minutos como maximo.
import { neon } from "@neondatabase/serverless";
import { config } from "dotenv";

config({ path: ".env.local", quiet: true });

const url = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
if (!url) {
  console.error("Falta DIRECT_URL / DATABASE_URL (en .env.local o en el entorno).");
  process.exit(1);
}
const sql = neon(url);

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizarEmail(value) {
  const email = String(value ?? "").trim().toLowerCase();
  if (!EMAIL.test(email)) {
    console.error(`Email inválido: "${value ?? ""}"`);
    process.exit(1);
  }
  return email;
}

async function listar() {
  const rows = await sql`
    SELECT u.email, u.name, u.rol, u.activo, u.created_on,
           EXISTS (SELECT 1 FROM accounts a WHERE a.user_id = u.id) AS google_vinculado
    FROM users u
    ORDER BY u.created_on
  `;
  console.table(
    rows.map((r) => ({
      email: r.email,
      nombre: r.name ?? "",
      rol: r.rol,
      activo: r.activo ? "sí" : "no",
      alta: new Date(r.created_on).toISOString().slice(0, 10),
      "ya entró con Google": r.google_vinculado ? "sí" : "no",
    })),
  );
}

async function agregar(emailArg, ...resto) {
  const email = normalizarEmail(emailArg);
  const admin = resto.includes("--admin");
  const nombre = resto.find((a) => a !== "--admin")?.trim() || null;
  const rol = admin ? "ADMINISTRADOR" : "PROFESOR";
  const rows = await sql`
    INSERT INTO users (email, name, rol)
    VALUES (${email}, ${nombre}, ${rol}::rol_usuario)
    ON CONFLICT (email) DO NOTHING
    RETURNING id
  `;
  console.log(rows.length ? `Usuario ${email} habilitado (${rol}).` : `El usuario ${email} ya existía.`);
}

async function cambiarActivo(emailArg, activo) {
  const email = normalizarEmail(emailArg);
  const rows = await sql`UPDATE users SET activo = ${activo}, updated_on = now() WHERE email = ${email} RETURNING id`;
  if (!rows.length) console.log(`El usuario ${email} no existe.`);
  else console.log(activo ? `Usuario ${email} activado.` : `Usuario ${email} desactivado (su sesión se corta en 5 minutos como máximo).`);
}

const [comando, ...args] = process.argv.slice(2);
const acciones = {
  listar,
  agregar,
  desactivar: (email) => cambiarActivo(email, false),
  activar: (email) => cambiarActivo(email, true),
};
if (!acciones[comando]) {
  console.error('Uso: npm run usuarios -- listar | agregar <email> ["Nombre"] [--admin] | desactivar <email> | activar <email>');
  process.exit(1);
}
acciones[comando](...args).catch((err) => {
  console.error(err);
  process.exit(1);
});
