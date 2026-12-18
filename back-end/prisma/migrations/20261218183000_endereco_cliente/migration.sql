CREATE TABLE "enderecos_clientes" (
    "usuarioId" INTEGER PRIMARY KEY REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "cidade" VARCHAR(100) NOT NULL,
    "bairro" VARCHAR(100) NOT NULL,
    "rua" VARCHAR(160) NOT NULL,
    "numero" VARCHAR(20) NOT NULL
);
