// Seed idempotente (corre en cada deploy via `prisma db seed`, ver package.json).
//
// - Administrador inicial: el login esta restringido a emails que ya existan en
//   `users` (ver src/lib/auth.ts), asi que el seed da de alta al administrador
//   (variable ADMIN_EMAIL) para que pueda entrar la primera vez. Los profesores
//   los da de alta el administrador desde la pantalla Usuarios.
// - Ejercicios: carga prisma/data/ejercicios.json solo si la tabla esta vacia, para
//   no volver a crear en cada deploy los ejercicios que el usuario borro. Los datos
//   salen de free-exercise-db (https://github.com/yuhonas/free-exercise-db, dominio
//   publico), traducidos al español; `origen` es el id del ejercicio en esa base.
import { neon } from "@neondatabase/serverless";
import { config } from "dotenv";
import { readFileSync } from "node:fs";

config({ path: ".env.local", quiet: true });

async function seedAdministrador(sql) {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!adminEmail) {
    console.log("Seed: ADMIN_EMAIL no esta definida, no se crea el administrador inicial.");
    return;
  }

  const inserted = await sql`
    INSERT INTO users (email, name, rol)
    VALUES (${adminEmail}, 'Administrador', 'ADMINISTRADOR')
    ON CONFLICT (email) DO NOTHING
    RETURNING id
  `;
  console.log(
    inserted.length > 0
      ? `Seed: administrador ${adminEmail} creado.`
      : `Seed: administrador ${adminEmail} ya existia.`,
  );
}

async function seedEjercicios(sql) {
  const [{ cantidad }] = await sql`SELECT count(*)::int AS cantidad FROM ejercicios`;
  if (cantidad > 0) {
    console.log(`Seed: ya hay ${cantidad} ejercicios, no se cargan los iniciales.`);
    return;
  }

  const ejercicios = JSON.parse(readFileSync(new URL("./data/ejercicios.json", import.meta.url), "utf8"));

  // Una sola sentencia: cada columna viaja como un array y `unnest` arma las filas.
  await sql`
    INSERT INTO ejercicios (nombre, grupo_muscular, equipamiento, descripcion)
    SELECT * FROM unnest(
      ${ejercicios.map((e) => e.nombre)}::text[],
      ${ejercicios.map((e) => e.grupoMuscular)}::text[],
      ${ejercicios.map((e) => e.equipamiento)}::text[],
      ${ejercicios.map((e) => e.descripcion ?? null)}::text[]
    )
    ON CONFLICT (nombre) DO NOTHING
  `;
  console.log(`Seed: ${ejercicios.length} ejercicios cargados.`);
}

async function main() {
  const url = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
  if (!url) throw new Error("DIRECT_URL / DATABASE_URL no esta definida (ver .env.local)");

  const sql = neon(url);
  await seedAdministrador(sql);
  await seedEjercicios(sql);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
