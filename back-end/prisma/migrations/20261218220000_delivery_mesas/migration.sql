ALTER TABLE "estabelecimentos"
  ADD COLUMN "deliveryAtivo" BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN "mesas" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];

ALTER TABLE "pedidos"
  ALTER COLUMN "endereco" DROP NOT NULL,
  ADD COLUMN "mesa" TEXT,
  ADD CONSTRAINT "pedido_destino" CHECK (num_nonnulls("mesa", "endereco") = 1);
