-- AlterTable
ALTER TABLE "Publicacao" ADD COLUMN     "subComunidadeId" INTEGER;

-- AddForeignKey
ALTER TABLE "Publicacao" ADD CONSTRAINT "Publicacao_subComunidadeId_fkey" FOREIGN KEY ("subComunidadeId") REFERENCES "SubComunidade"("id") ON DELETE CASCADE ON UPDATE CASCADE;
