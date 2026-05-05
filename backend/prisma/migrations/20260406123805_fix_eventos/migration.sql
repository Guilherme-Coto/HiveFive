-- DropForeignKey
ALTER TABLE "Evento" DROP CONSTRAINT "Evento_comunidadeId_fkey";

-- AddForeignKey
ALTER TABLE "Evento" ADD CONSTRAINT "Evento_comunidadeId_fkey" FOREIGN KEY ("comunidadeId") REFERENCES "SubComunidade"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
