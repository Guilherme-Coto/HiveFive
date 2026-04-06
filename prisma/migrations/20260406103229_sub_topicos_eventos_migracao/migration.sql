/*
  Warnings:

  - Added the required column `topicoId` to the `Comunidade` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Comunidade" ADD COLUMN     "topicoId" INTEGER NOT NULL;

-- CreateTable
CREATE TABLE "SubComunidade" (
    "id" SERIAL NOT NULL,
    "comunidadePaiId" INTEGER NOT NULL,

    CONSTRAINT "SubComunidade_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Topico" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,

    CONSTRAINT "Topico_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Evento" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "duracao" INTEGER NOT NULL,
    "comunidadeId" INTEGER NOT NULL,
    "data_inicio" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Evento_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Comunidade" ADD CONSTRAINT "Comunidade_topicoId_fkey" FOREIGN KEY ("topicoId") REFERENCES "Topico"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SubComunidade" ADD CONSTRAINT "SubComunidade_comunidadePaiId_fkey" FOREIGN KEY ("comunidadePaiId") REFERENCES "Comunidade"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Evento" ADD CONSTRAINT "Evento_comunidadeId_fkey" FOREIGN KEY ("comunidadeId") REFERENCES "Comunidade"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
