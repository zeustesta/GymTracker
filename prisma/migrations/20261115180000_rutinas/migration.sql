-- Rutinas de entrenamiento: Rutina -> Semanas -> Dias -> Ejercicios (agrupados por bloque).
-- Borrar una rutina borra su contenido (cascade). Un ejercicio del catalogo usado en
-- alguna rutina no se puede borrar (FK sin cascade): se desactiva.

-- CreateTable
CREATE TABLE "rutinas" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "alumno_id" INTEGER NOT NULL,
    "objetivo" TEXT,
    "fecha_inicio" DATE NOT NULL,
    "created_on" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_on" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "rutinas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rutina_semanas" (
    "id" SERIAL NOT NULL,
    "rutina_id" INTEGER NOT NULL,
    "numero" INTEGER NOT NULL,

    CONSTRAINT "rutina_semanas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rutina_dias" (
    "id" SERIAL NOT NULL,
    "semana_id" INTEGER NOT NULL,
    "dia" TEXT NOT NULL,
    "notas" TEXT,

    CONSTRAINT "rutina_dias_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rutina_ejercicios" (
    "id" SERIAL NOT NULL,
    "dia_id" INTEGER NOT NULL,
    "bloque" TEXT NOT NULL,
    "orden" INTEGER NOT NULL,
    "ejercicio_id" INTEGER NOT NULL,
    "series" INTEGER,
    "repeticiones" TEXT NOT NULL,
    "carga" TEXT NOT NULL,
    "notas" TEXT,
    "video_url" TEXT,
    "unido_al_anterior" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "rutina_ejercicios_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "rutinas_alumno_id_idx" ON "rutinas"("alumno_id");

-- CreateIndex
CREATE UNIQUE INDEX "rutina_semanas_rutina_id_numero_key" ON "rutina_semanas"("rutina_id", "numero");

-- CreateIndex
CREATE UNIQUE INDEX "rutina_dias_semana_id_dia_key" ON "rutina_dias"("semana_id", "dia");

-- CreateIndex
CREATE INDEX "rutina_ejercicios_ejercicio_id_idx" ON "rutina_ejercicios"("ejercicio_id");

-- CreateIndex
CREATE UNIQUE INDEX "rutina_ejercicios_dia_id_bloque_orden_key" ON "rutina_ejercicios"("dia_id", "bloque", "orden");

-- AddForeignKey
ALTER TABLE "rutinas" ADD CONSTRAINT "rutinas_alumno_id_fkey" FOREIGN KEY ("alumno_id") REFERENCES "alumnos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rutina_semanas" ADD CONSTRAINT "rutina_semanas_rutina_id_fkey" FOREIGN KEY ("rutina_id") REFERENCES "rutinas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rutina_dias" ADD CONSTRAINT "rutina_dias_semana_id_fkey" FOREIGN KEY ("semana_id") REFERENCES "rutina_semanas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rutina_ejercicios" ADD CONSTRAINT "rutina_ejercicios_dia_id_fkey" FOREIGN KEY ("dia_id") REFERENCES "rutina_dias"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rutina_ejercicios" ADD CONSTRAINT "rutina_ejercicios_ejercicio_id_fkey" FOREIGN KEY ("ejercicio_id") REFERENCES "ejercicios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

