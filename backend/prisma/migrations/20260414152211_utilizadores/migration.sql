-- AlterTable
ALTER TABLE "Utilizador" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ALTER COLUMN "password" DROP NOT NULL;

-- CreateTable
CREATE TABLE "Moderador" (
    "id" SERIAL NOT NULL,
    "id_utilizador" INTEGER NOT NULL,
    "id_comunidade" INTEGER NOT NULL,

    CONSTRAINT "Moderador_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Criador" (
    "id" SERIAL NOT NULL,
    "id_utilizador" INTEGER NOT NULL,
    "id_comunidade" INTEGER,

    CONSTRAINT "Criador_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Sessao" (
    "id" SERIAL NOT NULL,
    "id_utilizador" INTEGER NOT NULL,

    CONSTRAINT "Sessao_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Moderador" ADD CONSTRAINT "Moderador_id_utilizador_fkey" FOREIGN KEY ("id_utilizador") REFERENCES "Utilizador"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Moderador" ADD CONSTRAINT "Moderador_id_comunidade_fkey" FOREIGN KEY ("id_comunidade") REFERENCES "Comunidade"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Criador" ADD CONSTRAINT "Criador_id_utilizador_fkey" FOREIGN KEY ("id_utilizador") REFERENCES "Utilizador"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Criador" ADD CONSTRAINT "Criador_id_comunidade_fkey" FOREIGN KEY ("id_comunidade") REFERENCES "Comunidade"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Sessao" ADD CONSTRAINT "Sessao_id_utilizador_fkey" FOREIGN KEY ("id_utilizador") REFERENCES "Utilizador"("id") ON DELETE CASCADE ON UPDATE CASCADE;
