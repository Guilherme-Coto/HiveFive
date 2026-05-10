-- AlterTable
ALTER TABLE "Comunidade" ADD COLUMN     "estado" TEXT NOT NULL DEFAULT 'espera';

-- AlterTable
ALTER TABLE "SubComunidade" ADD COLUMN     "estado" TEXT NOT NULL DEFAULT 'espera';
