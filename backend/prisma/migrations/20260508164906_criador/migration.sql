-- AlterTable
ALTER TABLE "Criador" ADD COLUMN     "id_subcomunidade" INTEGER;

-- AlterTable
ALTER TABLE "Moderador" ADD COLUMN     "id_subcomunidade" INTEGER,
ALTER COLUMN "id_comunidade" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "Moderador" ADD CONSTRAINT "Moderador_id_subcomunidade_fkey" FOREIGN KEY ("id_subcomunidade") REFERENCES "SubComunidade"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Criador" ADD CONSTRAINT "Criador_id_subcomunidade_fkey" FOREIGN KEY ("id_subcomunidade") REFERENCES "SubComunidade"("id") ON DELETE CASCADE ON UPDATE CASCADE;
