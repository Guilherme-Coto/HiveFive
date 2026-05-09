/*
  Warnings:

  - Added the required column `descricao` to the `SubComunidade` table without a default value. This is not possible if the table is not empty.
  - Added the required column `nome` to the `SubComunidade` table without a default value. This is not possible if the table is not empty.
  - Added the required column `regras` to the `SubComunidade` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "SubComunidade" ADD COLUMN     "data_criacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "descricao" TEXT NOT NULL,
ADD COLUMN     "nome" TEXT NOT NULL,
ADD COLUMN     "regras" TEXT NOT NULL;
