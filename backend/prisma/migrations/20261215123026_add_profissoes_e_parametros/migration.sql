CREATE TABLE "profissoes" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "usaFatorR" BOOLEAN NOT NULL DEFAULT false,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "profissoes_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "parametros_tributarios" (
    "id" TEXT NOT NULL,
    "ano" INTEGER NOT NULL,
    "faixasIrpf" JSONB NOT NULL,
    "aliquotasPj" JSONB NOT NULL,
    "parametrosPf" JSONB NOT NULL,
    "parametrosPj" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "parametros_tributarios_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "profissoes_slug_key" ON "profissoes"("slug");
CREATE UNIQUE INDEX "parametros_tributarios_ano_key" ON "parametros_tributarios"("ano");