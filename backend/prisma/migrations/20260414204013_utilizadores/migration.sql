-- CreateTable
CREATE TABLE "Membro" (
    "id" SERIAL NOT NULL,
    "id_utilizador" INTEGER NOT NULL,
    "comunidadeId" INTEGER NOT NULL,
    "tipo" TEXT NOT NULL,
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Membro_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Membro" ADD CONSTRAINT "Membro_id_utilizador_fkey" FOREIGN KEY ("id_utilizador") REFERENCES "Utilizador"("id") ON DELETE CASCADE ON UPDATE CASCADE;
