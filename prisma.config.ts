import { config } from 'dotenv';
import { defineConfig } from "prisma/config";

config({ path: '.env.local' });

export default defineConfig({
  schema: 'prisma/schema.prisma',
  datasource: {
    url: process.env.DIRECT_URL ?? process.env.DATABASE_URL
  },
  migrations: {
    // Crea el administrador inicial (ADMIN_EMAIL). Corre con `npm run db:seed` y en cada build.
    seed: 'node prisma/seed.mjs',
  },
});
