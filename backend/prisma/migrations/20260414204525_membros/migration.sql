/*
  Warnings:

  - You are about to drop the column `comunidadeId` on the `Membro` table. All the data in the column will be lost.
  - Added the required column `id_comunidade` to the `Membro` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Membro" DROP COLUMN "comunidadeId",
ADD COLUMN     "id_comunidade" INTEGER NOT NULL;
