CREATE TYPE "ModeloCardapio" AS ENUM ('CLASSICO', 'BISTRO', 'GALERIA');
CREATE TABLE "cardapios" (
  "codigo" UUID PRIMARY KEY,
  "modelo" "ModeloCardapio" NOT NULL,
  "estabelecimentoId" INTEGER NOT NULL REFERENCES "estabelecimentos"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX "cardapios_estabelecimentoId_modelo_key" ON "cardapios"("estabelecimentoId", "modelo");
