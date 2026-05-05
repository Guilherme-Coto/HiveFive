/*
  Warnings:

  - A unique constraint covering the columns `[id_utilizador,id_comunidade,tipo]` on the table `Membro` will be added. If there are existing duplicate values, this will fail.

*/
-- DropForeignKey
ALTER TABLE "Comentario" DROP CONSTRAINT "Comentario_publicacaoId_fkey";

-- DropForeignKey
ALTER TABLE "Comentario" DROP CONSTRAINT "Comentario_utilizadorId_fkey";

-- DropForeignKey
ALTER TABLE "Comunidade" DROP CONSTRAINT "Comunidade_topicoId_fkey";

-- DropForeignKey
ALTER TABLE "Evento" DROP CONSTRAINT "Evento_comunidadeId_fkey";

-- DropForeignKey
ALTER TABLE "Like" DROP CONSTRAINT "Like_publicacaoId_fkey";

-- DropForeignKey
ALTER TABLE "Like" DROP CONSTRAINT "Like_utilizadorId_fkey";

-- DropForeignKey
ALTER TABLE "Publicacao" DROP CONSTRAINT "Publicacao_comunidadeId_fkey";

-- DropForeignKey
ALTER TABLE "Publicacao" DROP CONSTRAINT "Publicacao_utilizadorId_fkey";

-- DropForeignKey
ALTER TABLE "Salvo" DROP CONSTRAINT "Salvo_publicacaoId_fkey";

-- DropForeignKey
ALTER TABLE "Salvo" DROP CONSTRAINT "Salvo_utilizadorId_fkey";

-- DropForeignKey
ALTER TABLE "SubComunidade" DROP CONSTRAINT "SubComunidade_comunidadePaiId_fkey";

-- CreateIndex
CREATE UNIQUE INDEX "Membro_id_utilizador_id_comunidade_tipo_key" ON "Membro"("id_utilizador", "id_comunidade", "tipo");

-- AddForeignKey
ALTER TABLE "Comunidade" ADD CONSTRAINT "Comunidade_topicoId_fkey" FOREIGN KEY ("topicoId") REFERENCES "Topico"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SubComunidade" ADD CONSTRAINT "SubComunidade_comunidadePaiId_fkey" FOREIGN KEY ("comunidadePaiId") REFERENCES "Comunidade"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Evento" ADD CONSTRAINT "Evento_comunidadeId_fkey" FOREIGN KEY ("comunidadeId") REFERENCES "SubComunidade"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Publicacao" ADD CONSTRAINT "Publicacao_utilizadorId_fkey" FOREIGN KEY ("utilizadorId") REFERENCES "Utilizador"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Publicacao" ADD CONSTRAINT "Publicacao_comunidadeId_fkey" FOREIGN KEY ("comunidadeId") REFERENCES "Comunidade"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Comentario" ADD CONSTRAINT "Comentario_publicacaoId_fkey" FOREIGN KEY ("publicacaoId") REFERENCES "Publicacao"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Comentario" ADD CONSTRAINT "Comentario_utilizadorId_fkey" FOREIGN KEY ("utilizadorId") REFERENCES "Utilizador"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Like" ADD CONSTRAINT "Like_utilizadorId_fkey" FOREIGN KEY ("utilizadorId") REFERENCES "Utilizador"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Like" ADD CONSTRAINT "Like_publicacaoId_fkey" FOREIGN KEY ("publicacaoId") REFERENCES "Publicacao"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Salvo" ADD CONSTRAINT "Salvo_utilizadorId_fkey" FOREIGN KEY ("utilizadorId") REFERENCES "Utilizador"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Salvo" ADD CONSTRAINT "Salvo_publicacaoId_fkey" FOREIGN KEY ("publicacaoId") REFERENCES "Publicacao"("id") ON DELETE CASCADE ON UPDATE CASCADE;
