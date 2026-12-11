-- CreateTable
CREATE TABLE "atestado_anexos" (
    "id" TEXT NOT NULL,
    "atestadoId" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "tamanho" INTEGER NOT NULL,
    "dados" BYTEA NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "atestado_anexos_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "atestado_anexos_atestadoId_idx" ON "atestado_anexos"("atestadoId");

-- AddForeignKey
ALTER TABLE "atestado_anexos" ADD CONSTRAINT "atestado_anexos_atestadoId_fkey" FOREIGN KEY ("atestadoId") REFERENCES "atestados"("id") ON DELETE CASCADE ON UPDATE CASCADE;
